from rest_framework import serializers
from wardrobe.serializers import ClothingItemListSerializer
from .models import SavedOutfit, OutfitSwipeSession


class SavedOutfitSerializer(serializers.ModelSerializer):
    items      = ClothingItemListSerializer(many=True, read_only=True)
    item_ids   = serializers.PrimaryKeyRelatedField(
        many=True, write_only=True,
        queryset=__import__('wardrobe.models', fromlist=['ClothingItem']).ClothingItem.objects.all(),
        source='items', required=False
    )
    photo      = serializers.ImageField(required=False, allow_null=True)
    photo_url  = serializers.SerializerMethodField()
    item_count = serializers.SerializerMethodField()

    class Meta:
        model  = SavedOutfit
        fields = ('id', 'name', 'photo', 'photo_url', 'items', 'item_ids', 'notes',
                  'worn_on', 'item_count', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')

    def get_photo_url(self, obj):
        request = self.context.get('request')
        if obj.photo:
            return request.build_absolute_uri(obj.photo.url) if request else obj.photo.url
        return None

    def get_item_count(self, obj):
        return obj.items.count()

    def create(self, validated_data):
        items = validated_data.pop('items', [])
        outfit = SavedOutfit.objects.create(**validated_data)
        outfit.items.set(items)
        return outfit

    def update(self, instance, validated_data):
        items = validated_data.pop('items', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if items is not None:
            instance.items.set(items)
        return instance


class SwipeSerializer(serializers.ModelSerializer):
    class Meta:
        model  = OutfitSwipeSession
        fields = ('id', 'item', 'decision', 'weather', 'session_date')
        read_only_fields = ('id', 'session_date')
