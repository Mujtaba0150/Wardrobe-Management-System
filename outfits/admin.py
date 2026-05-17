from django.contrib import admin
from .models import SavedOutfit, OutfitSwipeSession

@admin.register(SavedOutfit)
class SavedOutfitAdmin(admin.ModelAdmin):
    list_display  = ('name', 'user', 'worn_on', 'created_at')
    search_fields = ('name', 'user__username')
    filter_horizontal = ('items',)

@admin.register(OutfitSwipeSession)
class SwipeAdmin(admin.ModelAdmin):
    list_display  = ('user', 'item', 'decision', 'session_date')
    list_filter   = ('decision', 'session_date')
