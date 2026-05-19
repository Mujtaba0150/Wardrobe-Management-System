from rest_framework import generics, status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework.views import APIView
from wardrobe.models import ClothingItem
from wardrobe.serializers import ClothingItemListSerializer
from .models import SavedOutfit, OutfitSwipeSession
from .serializers import SavedOutfitSerializer, SwipeSerializer


class SavedOutfitListCreateView(generics.ListCreateAPIView):
    serializer_class = SavedOutfitSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return SavedOutfit.objects.filter(user=self.request.user).prefetch_related('items__tags')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class SavedOutfitDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = SavedOutfitSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return SavedOutfit.objects.filter(user=self.request.user)

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)


class SwipeView(APIView):
    """POST /outfits/swipe/ — record a swipe decision."""
    def post(self, request):
        serializer = SwipeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class WeatherSuggestView(APIView):
    """
    GET /outfits/suggest/?weather=hot_humid&temp=32
    Returns wardrobe items suitable for the given weather,
    filtered by status=clean and sorted by least-recently worn.
    ML scoring is applied if ml_engine is available.
    """
    def get(self, request):
        weather   = request.query_params.get('weather', '')
        temp_str  = request.query_params.get('temp', '25')
        try:
            temp  = float(temp_str)
        except ValueError:
            temp  = 25.0

        items = ClothingItem.objects.filter(
            user=request.user,
            status='clean'
        ).prefetch_related('tags').order_by('last_worn', '-times_worn')

        # Basic weather filtering by material/style tags
        if temp >= 30:
            # Hot: prefer cotton, linen, light fabrics
            light_tags = ['Cotton', 'Linen', 'Breathable']
            filtered = items.filter(tags__name__in=light_tags).distinct()
            items = filtered if filtered.exists() else items
        elif temp <= 15:
            # Cold: prefer wool, outerwear
            warm_tags = ['Wool', 'Outerwear', 'Winter']
            filtered = items.filter(tags__name__in=warm_tags).distinct()
            items = filtered if filtered.exists() else items

        # Try ML scoring if available
        try:
            from ml_engine.recommender import score_items_for_weather
            scored = score_items_for_weather(list(items), weather, temp)
        except Exception:
            scored = list(items)[:10]

        serializer = ClothingItemListSerializer(scored, many=True, context={'request': request})
        return Response({
            'weather': weather,
            'temperature': temp,
            'suggestions': serializer.data,
        })


class DailyPickView(APIView):
    """
    GET /outfits/daily-pick/
    Returns today's AI-suggested outfit combination (2-3 items).
    """
    def get(self, request):
        user  = request.user
        items = ClothingItem.objects.filter(user=user, status='clean').prefetch_related('tags')

        # Simple heuristic: pick the least worn items that form a complete outfit
        tops    = items.filter(tags__name__in=['Shirt','Top','Kurta','Blouse']).order_by('times_worn').first()
        bottoms = items.filter(tags__name__in=['Chinos','Trousers','Jeans','Shalwar','Skirt']).order_by('times_worn').first()
        outerwear= items.filter(tags__name__in=['Blazer','Jacket','Outerwear']).order_by('times_worn').first()

        pick = [i for i in [tops, bottoms, outerwear] if i]
        if not pick:
            pick = list(items.order_by('times_worn')[:2])

        serializer = ClothingItemListSerializer(pick, many=True, context={'request': request})
        return Response({'daily_pick': serializer.data})
