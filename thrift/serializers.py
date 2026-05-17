from rest_framework import serializers
from accounts.serializers import UserSerializer
from wardrobe.serializers import TagSerializer
from .models import ThriftListing, ChatMessage, Wishlist


class ThriftListingSerializer(serializers.ModelSerializer):
    seller       = UserSerializer(read_only=True)
    tags         = TagSerializer(many=True, read_only=True)
    tag_ids      = serializers.PrimaryKeyRelatedField(
        many=True, write_only=True,
        queryset=__import__('wardrobe.models', fromlist=['Tag']).Tag.objects.all(),
        source='tags', required=False
    )
    photo_url    = serializers.SerializerMethodField()
    is_donation  = serializers.BooleanField(read_only=True)
    condition_display = serializers.CharField(source='get_condition_display', read_only=True)
    status_display    = serializers.CharField(source='get_status_display', read_only=True)
    is_wishlisted= serializers.SerializerMethodField()

    class Meta:
        model  = ThriftListing
        fields = (
            'id', 'seller', 'clothing_item', 'title', 'description',
            'asking_price', 'condition', 'condition_display',
            'status', 'status_display', 'tags', 'tag_ids',
            'photo', 'photo_url', 'views_count', 'is_donation',
            'is_wishlisted', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'seller', 'views_count', 'created_at', 'updated_at')

    def get_photo_url(self, obj):
        request = self.context.get('request')
        if obj.photo and request:
            return request.build_absolute_uri(obj.photo.url)
        if obj.clothing_item and obj.clothing_item.photo and request:
            return request.build_absolute_uri(obj.clothing_item.photo.url)
        return None

    def get_is_wishlisted(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Wishlist.objects.filter(user=request.user, listing=obj).exists()
        return False

    def create(self, validated_data):
        tags = validated_data.pop('tags', [])
        listing = ThriftListing.objects.create(**validated_data)
        listing.tags.set(tags)
        # If created from a wardrobe item, auto-copy tags
        if listing.clothing_item:
            listing.tags.add(*listing.clothing_item.tags.all())
        return listing


class ThriftListingListSerializer(serializers.ModelSerializer):
    """Lighter version for browse list."""
    seller_handle = serializers.CharField(source='seller.handle', read_only=True)
    photo_url     = serializers.SerializerMethodField()
    condition_display = serializers.CharField(source='get_condition_display', read_only=True)

    class Meta:
        model  = ThriftListing
        fields = ('id', 'title', 'asking_price', 'condition_display',
                  'photo_url', 'seller_handle', 'status', 'views_count', 'created_at')

    def get_photo_url(self, obj):
        request = self.context.get('request')
        if obj.photo and request:
            return request.build_absolute_uri(obj.photo.url)
        if obj.clothing_item and obj.clothing_item.photo and request:
            return request.build_absolute_uri(obj.clothing_item.photo.url)
        return None


class ChatMessageSerializer(serializers.ModelSerializer):
    sender_username = serializers.CharField(source='sender.username', read_only=True)

    class Meta:
        model  = ChatMessage
        fields = ('id', 'sender', 'sender_username', 'body', 'sent_at', 'is_read')
        read_only_fields = ('id', 'sender', 'sent_at')
