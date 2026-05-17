from django.contrib import admin
from .models import ThriftListing, ChatMessage, Wishlist

@admin.register(ThriftListing)
class ThriftListingAdmin(admin.ModelAdmin):
    list_display  = ('title', 'seller', 'asking_price', 'condition', 'status', 'views_count', 'created_at')
    list_filter   = ('status', 'condition')
    search_fields = ('title', 'seller__username')
    filter_horizontal = ('tags',)

@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display  = ('listing', 'sender', 'is_read', 'sent_at')
    list_filter   = ('is_read',)

@admin.register(Wishlist)
class WishlistAdmin(admin.ModelAdmin):
    list_display  = ('user', 'listing', 'saved_at')
