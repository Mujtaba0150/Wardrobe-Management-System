from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, StyleProfile, AccessibilitySettings

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display  = ('username', 'email', 'handle', 'is_active', 'date_joined')
    search_fields = ('username', 'email', 'handle')
    fieldsets     = UserAdmin.fieldsets + (
        ('AuraWear', {'fields': ('handle', 'bio', 'avatar', 'location')}),
    )

@admin.register(StyleProfile)
class StyleProfileAdmin(admin.ModelAdmin):
    list_display  = ('user', 'preferred_fit', 'quiz_completed', 'updated_at')

@admin.register(AccessibilitySettings)
class AccessibilityAdmin(admin.ModelAdmin):
    list_display  = ('user', 'high_contrast', 'large_text', 'screen_reader')
