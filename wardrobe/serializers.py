from rest_framework import serializers
from .models import ClothingItem, Tag, WornLog


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Tag
        fields = ('id', 'name', 'category', 'color_hex')


class WornLogSerializer(serializers.ModelSerializer):
    class Meta:
        model  = WornLog
        fields = ('id', 'worn_on', 'outfit_id')


class ClothingItemSerializer(serializers.ModelSerializer):
    tags          = TagSerializer(many=True, read_only=True)
    tag_ids       = serializers.PrimaryKeyRelatedField(
        many=True, write_only=True, queryset=Tag.objects.all(), source='tags', required=False
    )
    cost_per_wear = serializers.SerializerMethodField()
    photo_url     = serializers.SerializerMethodField()
    status_display= serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model  = ClothingItem
        fields = (
            'id', 'name', 'photo', 'photo_url', 'purchase_price',
            'times_worn', 'status', 'status_display', 'notes',
            'tags', 'tag_ids', 'is_favourite', 'last_worn',
            'ml_auto_tags', 'ml_dominant_color', 'ml_clothing_type',
            'cost_per_wear', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'ml_auto_tags',
                            'ml_dominant_color', 'ml_clothing_type')

    def get_cost_per_wear(self, obj):
        return obj.cost_per_wear

    def get_photo_url(self, obj):
        request = self.context.get('request')
        if obj.photo and request:
            return request.build_absolute_uri(obj.photo.url)
        return None

    def create(self, validated_data):
        tags = validated_data.pop('tags', [])
        item = ClothingItem.objects.create(**validated_data)
        item.tags.set(tags)
        return item

    def update(self, instance, validated_data):
        tags = validated_data.pop('tags', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if tags is not None:
            instance.tags.set(tags)
        return instance


class ClothingItemListSerializer(serializers.ModelSerializer):
    """Lighter serializer for list views."""
    tags          = TagSerializer(many=True, read_only=True)
    cost_per_wear = serializers.SerializerMethodField()
    photo_url     = serializers.SerializerMethodField()

    class Meta:
        model  = ClothingItem
        fields = ('id', 'name', 'photo_url', 'status', 'tags',
                  'times_worn', 'cost_per_wear', 'is_favourite', 'last_worn')

    def get_cost_per_wear(self, obj):
        return obj.cost_per_wear

    def get_photo_url(self, obj):
        request = self.context.get('request')
        if obj.photo and request:
            return request.build_absolute_uri(obj.photo.url)
        return None
