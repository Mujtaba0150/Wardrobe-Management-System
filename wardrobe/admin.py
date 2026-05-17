from django.contrib import admin
from .models import ClothingItem, Tag, WornLog

@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display  = ('name', 'category', 'color_hex')
    list_filter   = ('category',)
    search_fields = ('name',)

@admin.register(ClothingItem)
class ClothingItemAdmin(admin.ModelAdmin):
    list_display  = ('name', 'user', 'status', 'times_worn', 'purchase_price', 'is_favourite', 'created_at')
    list_filter   = ('status', 'is_favourite')
    search_fields = ('name', 'user__username', 'notes')
    filter_horizontal = ('tags',)

@admin.register(WornLog)
class WornLogAdmin(admin.ModelAdmin):
    list_display  = ('item', 'worn_on', 'outfit_id')
    list_filter   = ('worn_on',)
