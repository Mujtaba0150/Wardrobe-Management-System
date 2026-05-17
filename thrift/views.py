from rest_framework import generics, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.db.models import Q
from .models import ThriftListing, ChatMessage, Wishlist
from .serializers import (
    ThriftListingSerializer, ThriftListingListSerializer,
    ChatMessageSerializer,
)


class ThriftListingListCreateView(generics.ListCreateAPIView):
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields   = ['title', 'description', 'tags__name']
    ordering_fields = ['asking_price', 'created_at', 'views_count']
    ordering        = ['-created_at']

    def get_queryset(self):
        qs = ThriftListing.objects.filter(status='active').select_related('seller').prefetch_related('tags')

        # Category filter
        category = self.request.query_params.get('category')
        if category:
            qs = qs.filter(tags__name__iexact=category)

        # Price range
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        if min_price:
            qs = qs.filter(asking_price__gte=min_price)
        if max_price:
            qs = qs.filter(asking_price__lte=max_price)

        # Donations only
        if self.request.query_params.get('donations_only') == 'true':
            qs = qs.filter(asking_price=0)

        return qs.distinct()

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return ThriftListingListSerializer
        return ThriftListingSerializer

    def perform_create(self, serializer):
        serializer.save(seller=self.request.user)


class ThriftListingDetailView(generics.RetrieveUpdateDestroyAPIView):
    parser_classes  = [MultiPartParser, FormParser, JSONParser]
    serializer_class = ThriftListingSerializer

    def get_queryset(self):
        return ThriftListing.objects.all().select_related('seller').prefetch_related('tags')

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        # Increment view count
        if instance.seller != request.user:
            instance.views_count += 1
            instance.save(update_fields=['views_count'])
        return Response(self.get_serializer(instance).data)

    def update(self, request, *args, **kwargs):
        # Only seller can update
        instance = self.get_object()
        if instance.seller != request.user:
            return Response({'detail': 'Forbidden.'}, status=status.HTTP_403_FORBIDDEN)
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.seller != request.user:
            return Response({'detail': 'Forbidden.'}, status=status.HTTP_403_FORBIDDEN)
        # Soft-delete: mark as 'removed' rather than deleting from DB
        instance.status = 'removed'
        instance.save(update_fields=['status'])
        return Response(status=status.HTTP_204_NO_CONTENT)


class MyListingsView(generics.ListAPIView):
    serializer_class = ThriftListingListSerializer

    def get_queryset(self):
        status_filter = self.request.query_params.get('status', 'active')
        return ThriftListing.objects.filter(seller=self.request.user, status=status_filter)


class MarkSoldView(APIView):
    def post(self, request, pk):
        try:
            listing = ThriftListing.objects.get(pk=pk, seller=request.user)
        except ThriftListing.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        listing.status = 'sold'
        listing.save()
        # Remove from wardrobe if linked
        if listing.clothing_item:
            listing.clothing_item.delete()
        return Response({'detail': 'Marked as sold.'})


class ChatView(generics.ListCreateAPIView):
    serializer_class = ChatMessageSerializer

    def get_queryset(self):
        listing_id = self.kwargs['pk']
        listing    = ThriftListing.objects.get(pk=listing_id)
        user       = self.request.user
        # Only seller or any potential buyer can view messages
        if listing.seller == user:
            return ChatMessage.objects.filter(listing=listing)
        return ChatMessage.objects.filter(listing=listing, sender=user)

    def perform_create(self, serializer):
        listing = ThriftListing.objects.get(pk=self.kwargs['pk'])
        serializer.save(sender=self.request.user, listing=listing)
        # Mark previous messages as read if seller is replying
        if listing.seller == self.request.user:
            ChatMessage.objects.filter(listing=listing, is_read=False).exclude(
                sender=self.request.user).update(is_read=True)


class WishlistView(APIView):
    def get(self, request):
        wishlist = Wishlist.objects.filter(user=request.user).select_related('listing')
        listings = [w.listing for w in wishlist]
        serializer = ThriftListingListSerializer(listings, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        listing_id = request.data.get('listing_id')
        try:
            listing = ThriftListing.objects.get(pk=listing_id, status='active')
        except ThriftListing.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        obj, created = Wishlist.objects.get_or_create(user=request.user, listing=listing)
        if not created:
            obj.delete()
            return Response({'wishlisted': False})
        return Response({'wishlisted': True}, status=status.HTTP_201_CREATED)
