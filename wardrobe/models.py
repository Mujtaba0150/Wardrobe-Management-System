from django.db import models
from django.conf import settings


class Tag(models.Model):
    """Master tag list — reusable across items."""
    CATEGORY_CHOICES = [
        ('style',    'Style'),       # Western, Eastern, Fusion…
        ('fit',      'Fit'),         # Loose, Relaxed, Fitted
        ('color',    'Color'),       # Blue, Black, Beige…
        ('material', 'Material'),    # Cotton, Linen, Silk…
        ('occasion', 'Occasion'),    # Formal, Casual, Party…
        ('season',   'Season'),      # Summer, Winter…
        ('custom',   'Custom'),      # User-defined tags
    ]
    name     = models.CharField(max_length=50, unique=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='custom')
    color_hex= models.CharField(max_length=7, blank=True, default='')  # for UI pill color

    def __str__(self):
        return f"{self.category}: {self.name}"

    class Meta:
        ordering = ['category', 'name']


class ClothingItem(models.Model):
    """Core model — one item in a user's wardrobe."""
    STATUS_CHOICES = [
        ('clean',      'Clean'),
        ('dirty',      'Dirty'),
        ('wash',       'In Wash'),
        ('dry_cleaner','At Dry Cleaner'),
        ('away',       'Away / Traveling'),
        ('unavailable','Unavailable'),
    ]

    user         = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='clothing_items')
    name         = models.CharField(max_length=120)
    photo        = models.ImageField(upload_to='wardrobe/', blank=True, null=True)
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    times_worn   = models.PositiveIntegerField(default=0)
    status       = models.CharField(max_length=20, choices=STATUS_CHOICES, default='clean')
    notes        = models.TextField(blank=True)
    tags         = models.ManyToManyField(Tag, blank=True, related_name='items')
    is_favourite = models.BooleanField(default=False)
    last_worn    = models.DateField(null=True, blank=True)
    created_at   = models.DateTimeField(auto_now_add=True)
    updated_at   = models.DateTimeField(auto_now=True)

    # ML-generated fields
    ml_auto_tags      = models.JSONField(default=list)   # [{label, confidence}]
    ml_dominant_color = models.CharField(max_length=30, blank=True)
    ml_clothing_type  = models.CharField(max_length=50, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} — {self.name}"

    @property
    def cost_per_wear(self):
        if self.purchase_price and self.times_worn > 0:
            return round(float(self.purchase_price) / self.times_worn, 2)
        return None

    @property
    def photo_url(self):
        if self.photo:
            return self.photo.url
        return None


class WornLog(models.Model):
    """Tracks each time an item is marked as worn."""
    item      = models.ForeignKey(ClothingItem, on_delete=models.CASCADE, related_name='worn_logs')
    worn_on   = models.DateField(auto_now_add=True)
    outfit_id = models.PositiveIntegerField(null=True, blank=True)  # FK to outfit if worn as part of one

    class Meta:
        ordering = ['-worn_on']

    def __str__(self):
        return f"{self.item.name} worn on {self.worn_on}"
