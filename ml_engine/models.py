from django.db import models
from django.conf import settings


class MLPrediction(models.Model):
    """Stores ML auto-tag predictions for clothing photos."""
    clothing_item = models.OneToOneField(
        'wardrobe.ClothingItem', on_delete=models.CASCADE, related_name='ml_prediction'
    )
    predictions   = models.JSONField(default=list)  # [{label, confidence, category}]
    model_version = models.CharField(max_length=30, default='heuristic-v1')
    created_at    = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"ML prediction for {self.clothing_item.name}"
