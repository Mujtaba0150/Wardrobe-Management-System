from django.db import models
from django.conf import settings
from wardrobe.models import ClothingItem, Tag


class ThriftListing(models.Model):
    """An item listed for resale or donation on the thrift marketplace."""
    CONDITION_CHOICES = [
        ('like_new',  'Like New'),
        ('excellent', 'Excellent'),
        ('good',      'Good'),
        ('fair',      'Fair'),
    ]
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('sold',   'Sold'),
        ('donated','Donated'),
        ('removed','Removed'),
    ]

    seller         = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='listings')
    clothing_item  = models.OneToOneField(ClothingItem, on_delete=models.SET_NULL, null=True, blank=True, related_name='listing')
    title          = models.CharField(max_length=120)
    description    = models.TextField(blank=True)
    asking_price   = models.DecimalField(max_digits=10, decimal_places=2, default=0)  # 0 = donate/dispose
    condition      = models.CharField(max_length=20, choices=CONDITION_CHOICES, default='good')
    status         = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    tags           = models.ManyToManyField(Tag, blank=True)
    photo          = models.ImageField(upload_to='thrift/', blank=True, null=True)
    views_count    = models.PositiveIntegerField(default=0)
    created_at     = models.DateTimeField(auto_now_add=True)
    updated_at     = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.seller.username} — {self.title} (Rs {self.asking_price})"

    @property
    def is_donation(self):
        return self.asking_price == 0


class ChatMessage(models.Model):
    """Simple in-app messaging between buyer and seller."""
    listing   = models.ForeignKey(ThriftListing, on_delete=models.CASCADE, related_name='messages')
    sender    = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_messages')
    body      = models.TextField()
    sent_at   = models.DateTimeField(auto_now_add=True)
    is_read   = models.BooleanField(default=False)

    class Meta:
        ordering = ['sent_at']

    def __str__(self):
        return f"{self.sender.username} → listing {self.listing_id}: {self.body[:40]}"


class Wishlist(models.Model):
    """Users can save thrift listings to their wishlist."""
    user      = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='wishlist')
    listing   = models.ForeignKey(ThriftListing, on_delete=models.CASCADE, related_name='wishlisted_by')
    saved_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'listing')

    def __str__(self):
        return f"{self.user.username} wishlisted {self.listing.title}"
