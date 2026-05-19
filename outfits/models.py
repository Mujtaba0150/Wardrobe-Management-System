from django.db import models
from django.conf import settings
from wardrobe.models import ClothingItem


class SavedOutfit(models.Model):
    """A named collection of clothing items saved as an outfit."""
    user       = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='saved_outfits')
    name       = models.CharField(max_length=100)
    photo      = models.ImageField(upload_to='outfits/', blank=True, null=True)
    items      = models.ManyToManyField(ClothingItem, blank=True, related_name='outfits')
    notes      = models.TextField(blank=True)
    worn_on    = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} — {self.name}"


class OutfitSwipeSession(models.Model):
    """
    Tracks a daily swipe session.
    Each swipe (accept/reject) is stored to train the ML recommendation model.
    """
    DECISION_CHOICES = [('accept', 'Accept'), ('reject', 'Reject'), ('maybe', 'Maybe')]

    user       = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='swipe_sessions')
    item       = models.ForeignKey(ClothingItem, on_delete=models.CASCADE, related_name='swipes')
    decision   = models.CharField(max_length=10, choices=DECISION_CHOICES)
    weather    = models.CharField(max_length=50, blank=True)   # e.g. "Hot & humid, 32°C"
    session_date = models.DateField(auto_now_add=True)

    class Meta:
        ordering = ['-session_date']

    def __str__(self):
        return f"{self.user.username} swiped {self.decision} on {self.item.name}"


class WeatherOutfitCache(models.Model):
    """Caches ML outfit suggestions for a given weather + user combination."""
    user        = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    weather_key = models.CharField(max_length=80)       # e.g. "hot_humid_32"
    suggested_item_ids = models.JSONField(default=list)
    generated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'weather_key')
