import datetime
from rest_framework import generics, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.db.models import Q
from .models import ClothingItem, Tag, WornLog
from .serializers import (
    ClothingItemSerializer, ClothingItemListSerializer,
    TagSerializer, WornLogSerializer,
)


class TagListView(generics.ListCreateAPIView):
    queryset         = Tag.objects.all()
    serializer_class = TagSerializer
    filter_backends  = [filters.SearchFilter]
    search_fields    = ['name', 'category']


class TagDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset         = Tag.objects.all()
    serializer_class = TagSerializer


class ClothingItemListCreateView(generics.ListCreateAPIView):
    parser_classes  = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = ClothingItem.objects.filter(user=self.request.user).prefetch_related('tags')

        # Filter by tag names (comma-separated)
        tag_filter = self.request.query_params.get('tags')
        if tag_filter:
            tag_names = [t.strip() for t in tag_filter.split(',')]
            for name in tag_names:
                qs = qs.filter(tags__name__iexact=name)

        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)

        # Filter by favourite
        fav = self.request.query_params.get('favourite')
        if fav == 'true':
            qs = qs.filter(is_favourite=True)

        # Text search across name + notes
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(notes__icontains=search))

        return qs.distinct()

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return ClothingItemListSerializer
        return ClothingItemSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ClothingItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    parser_classes  = [MultiPartParser, FormParser, JSONParser]
    serializer_class = ClothingItemSerializer

    def get_queryset(self):
        return ClothingItem.objects.filter(user=self.request.user)

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)


class MarkWornView(APIView):
    """POST /wardrobe/<pk>/worn/ — increments wear count and logs it."""
    def post(self, request, pk):
        try:
            item = ClothingItem.objects.get(pk=pk, user=request.user)
        except ClothingItem.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        item.times_worn += 1
        item.last_worn   = datetime.date.today()
        item.status      = 'dirty'
        item.save()
        WornLog.objects.create(item=item)
        return Response(ClothingItemSerializer(item, context={'request': request}).data)


class ToggleFavouriteView(APIView):
    """POST /wardrobe/<pk>/favourite/ — toggles favourite flag."""
    def post(self, request, pk):
        try:
            item = ClothingItem.objects.get(pk=pk, user=request.user)
        except ClothingItem.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        item.is_favourite = not item.is_favourite
        item.save()
        return Response({'is_favourite': item.is_favourite})


class DuplicateDetectView(APIView):
    """
    GET /wardrobe/<pk>/duplicates/
    Returns items in the user's wardrobe that share ≥2 tags with the given item.
    (Simple tag-overlap approach; ML version is in ml_engine.)
    """
    def get(self, request, pk):
        try:
            item = ClothingItem.objects.get(pk=pk, user=request.user)
        except ClothingItem.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        tag_ids   = list(item.tags.values_list('id', flat=True))
        candidates= (ClothingItem.objects
                     .filter(user=request.user, tags__id__in=tag_ids)
                     .exclude(pk=pk)
                     .distinct())

        results = []
        for cand in candidates:
            overlap = cand.tags.filter(id__in=tag_ids).count()
            if overlap >= 2:
                results.append({
                    'item':          ClothingItemListSerializer(cand, context={'request': request}).data,
                    'shared_tags':   overlap,
                })
        results.sort(key=lambda x: x['shared_tags'], reverse=True)
        return Response(results)


class WornLogView(generics.ListAPIView):
    serializer_class = WornLogSerializer

    def get_queryset(self):
        item_id = self.kwargs['pk']
        return WornLog.objects.filter(item__id=item_id, item__user=self.request.user)


class WardrobeStatsView(APIView):
    """Aggregate wardrobe stats."""
    def get(self, request):
        items  = ClothingItem.objects.filter(user=request.user)
        total  = items.count()
        unworn = items.filter(times_worn=0).count()
        rarely = items.filter(times_worn__lt=2).count()
        dirty  = items.filter(status='dirty').count()

        cpw_vals = [i.cost_per_wear for i in items if i.cost_per_wear]
        avg_cpw  = round(sum(cpw_vals) / len(cpw_vals), 2) if cpw_vals else 0

        # Most worn
        most_worn = items.order_by('-times_worn').first()

        return Response({
            'total':       total,
            'never_worn':  unworn,
            'rarely_worn': rarely,
            'needs_wash':  dirty,
            'avg_cost_per_wear': avg_cpw,
            'most_worn':   ClothingItemListSerializer(most_worn, context={'request': request}).data if most_worn else None,
        })
