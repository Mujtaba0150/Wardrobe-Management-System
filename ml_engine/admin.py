from django.contrib import admin
from .models import MLPrediction

@admin.register(MLPrediction)
class MLPredictionAdmin(admin.ModelAdmin):
    list_display  = ('clothing_item', 'model_version', 'created_at')
    search_fields = ('clothing_item__name',)
