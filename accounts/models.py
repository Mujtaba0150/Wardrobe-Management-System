from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Extended user model with AuraWear profile data."""
    bio         = models.TextField(blank=True)
    avatar      = models.ImageField(upload_to='avatars/', blank=True, null=True)
    handle      = models.CharField(max_length=40, unique=True, blank=True, null=True)
    location    = models.CharField(max_length=100, blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.username


class StyleProfile(models.Model):
    """Stores style quiz results for ML personalisation."""
    AESTHETIC_CHOICES = [
        ('minimal', 'Minimal'), ('maximalist', 'Maximalist'),
        ('streetwear', 'Streetwear'), ('ethnic', 'Ethnic'),
        ('fusion', 'Fusion'), ('formal', 'Formal'),
    ]
    FIT_CHOICES = [
        ('loose', 'Loose'), ('relaxed', 'Relaxed'), ('fitted', 'Fitted'),
    ]
    COLOUR_CHOICES = [
        ('cool', 'Cool tones'), ('warm', 'Warm tones'),
        ('neutral', 'Neutrals'), ('all', 'All'),
    ]
    WARDROBE_SPLIT_CHOICES = [
        ('casual', 'Mostly casual'), ('mixed', 'Mix of both'), ('formal', 'Mostly formal'),
    ]
    SUSTAINABILITY_CHOICES = [
        ('very', 'Very conscious'), ('trying', 'Trying to be'), ('not_yet', 'Not yet'),
    ]

    user              = models.OneToOneField(User, on_delete=models.CASCADE, related_name='style_profile')
    aesthetics        = models.JSONField(default=list)   # up to 2 from AESTHETIC_CHOICES
    preferred_fit     = models.CharField(max_length=20, choices=FIT_CHOICES, blank=True)
    colour_personality= models.JSONField(default=list)
    wardrobe_split    = models.CharField(max_length=20, choices=WARDROBE_SPLIT_CHOICES, blank=True)
    sustainability    = models.CharField(max_length=20, choices=SUSTAINABILITY_CHOICES, blank=True)
    quiz_completed    = models.BooleanField(default=False)
    updated_at        = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} — style profile"


class AccessibilitySettings(models.Model):
    """Per-user accessibility preferences."""
    user           = models.OneToOneField(User, on_delete=models.CASCADE, related_name='accessibility')
    high_contrast  = models.BooleanField(default=False)
    large_text     = models.BooleanField(default=True)
    screen_reader  = models.BooleanField(default=False)
    reduce_motion  = models.BooleanField(default=False)
    updated_at     = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} — accessibility"
