"""
python manage.py seed_demo_data
Seeds realistic dummy data for all primary AuraWear screens.
"""

from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from accounts.models import AccessibilitySettings, StyleProfile
from ml_engine.models import MLPrediction
from outfits.models import OutfitSwipeSession, SavedOutfit, WeatherOutfitCache
from thrift.models import ChatMessage, ThriftListing, Wishlist
from wardrobe.models import ClothingItem, Tag, WornLog


class Command(BaseCommand):
    help = "Seed demo users, wardrobe, outfits, thrift marketplace, and ML data"

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Delete existing demo users and reseed from scratch",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if options["reset"]:
            self._reset_demo_users()

        users = self._seed_users()
        tags = self._seed_tags()

        demo_items = self._seed_clothing_items(users["demo"], tags)
        seller_items = self._seed_clothing_items(users["seller"], tags, seller_profile=True)

        self._seed_outfits(users["demo"], demo_items)
        self._seed_swipes(users["demo"], demo_items)
        self._seed_weather_cache(users["demo"], demo_items)
        self._seed_thrift(users, tags, demo_items, seller_items)
        self._seed_ml_predictions(demo_items)

        self.stdout.write(self.style.SUCCESS("Demo data seeded successfully."))
        self.stdout.write("Login credentials:")
        self.stdout.write("- username: demo   | password: DemoPass123!")
        self.stdout.write("- username: seller | password: DemoPass123!")

    def _reset_demo_users(self):
        User = get_user_model()
        deleted, _ = User.objects.filter(username__in=["demo", "seller"]).delete()
        self.stdout.write(f"Reset complete. Removed {deleted} related rows.")

    def _seed_users(self):
        User = get_user_model()

        demo, _ = User.objects.get_or_create(
            username="demo",
            defaults={
                "email": "demo@aurawear.local",
                "first_name": "Maya",
                "last_name": "Khan",
                "handle": "maya_styles",
                "location": "Lahore",
                "bio": "Testing the full AuraWear flow with wardrobe + thrift.",
            },
        )
        demo.email = "demo@aurawear.local"
        demo.first_name = "Maya"
        demo.last_name = "Khan"
        demo.handle = "maya_styles"
        demo.location = "Lahore"
        demo.bio = "Testing the full AuraWear flow with wardrobe + thrift."
        demo.set_password("DemoPass123!")
        demo.save()

        seller, _ = User.objects.get_or_create(
            username="seller",
            defaults={
                "email": "seller@aurawear.local",
                "first_name": "Adeel",
                "last_name": "Raza",
                "handle": "adeel_rewear",
                "location": "Karachi",
                "bio": "Curated pre-loved pieces and occasional donations.",
            },
        )
        seller.email = "seller@aurawear.local"
        seller.first_name = "Adeel"
        seller.last_name = "Raza"
        seller.handle = "adeel_rewear"
        seller.location = "Karachi"
        seller.bio = "Curated pre-loved pieces and occasional donations."
        seller.set_password("DemoPass123!")
        seller.save()

        StyleProfile.objects.update_or_create(
            user=demo,
            defaults={
                "aesthetics": ["minimal", "fusion"],
                "preferred_fit": "relaxed",
                "colour_personality": ["neutral", "warm"],
                "wardrobe_split": "mixed",
                "sustainability": "very",
                "quiz_completed": True,
            },
        )
        AccessibilitySettings.objects.update_or_create(
            user=demo,
            defaults={
                "high_contrast": False,
                "large_text": True,
                "screen_reader": False,
                "reduce_motion": False,
            },
        )

        StyleProfile.objects.update_or_create(
            user=seller,
            defaults={
                "aesthetics": ["streetwear", "formal"],
                "preferred_fit": "fitted",
                "colour_personality": ["cool", "all"],
                "wardrobe_split": "casual",
                "sustainability": "trying",
                "quiz_completed": True,
            },
        )
        AccessibilitySettings.objects.update_or_create(
            user=seller,
            defaults={
                "high_contrast": False,
                "large_text": False,
                "screen_reader": False,
                "reduce_motion": True,
            },
        )

        return {"demo": demo, "seller": seller}

    def _seed_tags(self):
        tag_data = [
            ("Minimal", "style", "#E8F4EE"),
            ("Fusion", "style", "#FAF0E8"),
            ("Streetwear", "style", "#F1EFE8"),
            ("Formal", "style", "#E6F1FB"),
            ("Casual", "style", "#EAF3DE"),
            ("Relaxed", "fit", "#FAF0E8"),
            ("Fitted", "fit", "#FBEAF0"),
            ("Blue", "color", "#DBEAFE"),
            ("Black", "color", "#F3F4F6"),
            ("White", "color", "#F9FAFB"),
            ("Beige", "color", "#FAF0E8"),
            ("Green", "color", "#DCFCE7"),
            ("Cotton", "material", "#F1EFE8"),
            ("Linen", "material", "#FAF0E8"),
            ("Wool", "material", "#FEF3C7"),
            ("Denim", "material", "#DBEAFE"),
            ("Breathable", "custom", "#E8F4EE"),
            ("Winter", "season", "#DBEAFE"),
            ("Summer", "season", "#FEF3C7"),
            ("Office", "occasion", "#E6F1FB"),
            ("Party", "occasion", "#F3E8FF"),
            ("Shirt", "custom", "#E8F4EE"),
            ("Top", "custom", "#E8F4EE"),
            ("Kurta", "custom", "#FBEAF0"),
            ("Blouse", "custom", "#FBEAF0"),
            ("Chinos", "custom", "#F1EFE8"),
            ("Trousers", "custom", "#F1EFE8"),
            ("Jeans", "custom", "#DBEAFE"),
            ("Shalwar", "custom", "#FAF0E8"),
            ("Skirt", "custom", "#FBEAF0"),
            ("Blazer", "custom", "#F1EFE8"),
            ("Jacket", "custom", "#F1EFE8"),
            ("Outerwear", "custom", "#F1EFE8"),
        ]

        tags = {}
        for name, category, color in tag_data:
            tag, _ = Tag.objects.get_or_create(
                name=name,
                defaults={"category": category, "color_hex": color},
            )
            if tag.category != category or tag.color_hex != color:
                tag.category = category
                tag.color_hex = color
                tag.save(update_fields=["category", "color_hex"])
            tags[name] = tag
        return tags

    def _seed_clothing_items(self, user, tags, seller_profile=False):
        today = timezone.now().date()
        item_specs = [
            {
                "name": "Ivory Linen Shirt",
                "purchase_price": Decimal("3200.00"),
                "times_worn": 8,
                "status": "clean",
                "notes": "Breathable staple for warm days.",
                "is_favourite": True,
                "last_worn": today - timedelta(days=2),
                "ml_color": "ivory",
                "ml_type": "shirt",
                "tags": ["Minimal", "Relaxed", "White", "Linen", "Summer", "Shirt", "Breathable"],
            },
            {
                "name": "Navy Office Trousers",
                "purchase_price": Decimal("4100.00"),
                "times_worn": 4,
                "status": "clean",
                "notes": "Pairs with shirts and blazers.",
                "is_favourite": False,
                "last_worn": today - timedelta(days=5),
                "ml_color": "navy",
                "ml_type": "trousers",
                "tags": ["Formal", "Fitted", "Blue", "Cotton", "Office", "Trousers"],
            },
            {
                "name": "Black Denim Jacket",
                "purchase_price": Decimal("5900.00"),
                "times_worn": 3,
                "status": "clean",
                "notes": "Light outerwear for evening looks.",
                "is_favourite": True,
                "last_worn": today - timedelta(days=8),
                "ml_color": "black",
                "ml_type": "jacket",
                "tags": ["Streetwear", "Black", "Denim", "Outerwear", "Jacket"],
            },
            {
                "name": "Olive Cotton Kurta",
                "purchase_price": Decimal("2800.00"),
                "times_worn": 2,
                "status": "clean",
                "notes": "Comfortable for daywear.",
                "is_favourite": False,
                "last_worn": today - timedelta(days=12),
                "ml_color": "olive",
                "ml_type": "kurta",
                "tags": ["Fusion", "Relaxed", "Green", "Cotton", "Kurta"],
            },
            {
                "name": "Classic Blue Jeans",
                "purchase_price": Decimal("3600.00"),
                "times_worn": 6,
                "status": "dirty",
                "notes": "Needs a wash after weekend use.",
                "is_favourite": False,
                "last_worn": today - timedelta(days=1),
                "ml_color": "blue",
                "ml_type": "jeans",
                "tags": ["Casual", "Blue", "Denim", "Jeans"],
            },
            {
                "name": "Charcoal Wool Blazer",
                "purchase_price": Decimal("8500.00"),
                "times_worn": 1,
                "status": "clean",
                "notes": "Reserved for formal events.",
                "is_favourite": True,
                "last_worn": today - timedelta(days=20),
                "ml_color": "charcoal",
                "ml_type": "blazer",
                "tags": ["Formal", "Black", "Wool", "Winter", "Blazer", "Office"],
            },
        ]

        if seller_profile:
            item_specs = [
                {
                    "name": "Beige Overshirt",
                    "purchase_price": Decimal("3400.00"),
                    "times_worn": 5,
                    "status": "clean",
                    "notes": "Great layering piece.",
                    "is_favourite": False,
                    "last_worn": today - timedelta(days=3),
                    "ml_color": "beige",
                    "ml_type": "shirt",
                    "tags": ["Casual", "Beige", "Cotton", "Shirt"],
                },
                {
                    "name": "Green Cargo Pants",
                    "purchase_price": Decimal("3800.00"),
                    "times_worn": 4,
                    "status": "clean",
                    "notes": "Streetwear silhouette.",
                    "is_favourite": False,
                    "last_worn": today - timedelta(days=4),
                    "ml_color": "green",
                    "ml_type": "chinos",
                    "tags": ["Streetwear", "Green", "Cotton", "Chinos"],
                },
                {
                    "name": "White Cotton Top",
                    "purchase_price": Decimal("2200.00"),
                    "times_worn": 7,
                    "status": "clean",
                    "notes": "Easy to style with any bottom.",
                    "is_favourite": True,
                    "last_worn": today - timedelta(days=2),
                    "ml_color": "white",
                    "ml_type": "top",
                    "tags": ["Minimal", "White", "Cotton", "Top", "Summer"],
                },
            ]

        created_items = {}
        for spec in item_specs:
            item, _ = ClothingItem.objects.get_or_create(
                user=user,
                name=spec["name"],
                defaults={
                    "purchase_price": spec["purchase_price"],
                    "times_worn": spec["times_worn"],
                    "status": spec["status"],
                    "notes": spec["notes"],
                    "is_favourite": spec["is_favourite"],
                    "last_worn": spec["last_worn"],
                    "ml_dominant_color": spec["ml_color"],
                    "ml_clothing_type": spec["ml_type"],
                    "ml_auto_tags": [
                        {"label": spec["tags"][0], "confidence": 0.91, "category": "style"},
                        {"label": spec["tags"][2], "confidence": 0.88, "category": "color"},
                        {"label": spec["tags"][3], "confidence": 0.86, "category": "material"},
                    ],
                },
            )

            item.purchase_price = spec["purchase_price"]
            item.times_worn = spec["times_worn"]
            item.status = spec["status"]
            item.notes = spec["notes"]
            item.is_favourite = spec["is_favourite"]
            item.last_worn = spec["last_worn"]
            item.ml_dominant_color = spec["ml_color"]
            item.ml_clothing_type = spec["ml_type"]
            item.ml_auto_tags = [
                {"label": spec["tags"][0], "confidence": 0.91, "category": "style"},
                {"label": spec["tags"][2], "confidence": 0.88, "category": "color"},
                {"label": spec["tags"][3], "confidence": 0.86, "category": "material"},
            ]
            item.save()

            item.tags.set([tags[name] for name in spec["tags"]])
            created_items[spec["name"]] = item

            for i in range(min(spec["times_worn"], 3)):
                WornLog.objects.get_or_create(
                    item=item,
                    worn_on=today - timedelta(days=(i + 1) * 7),
                )

        return created_items

    def _seed_outfits(self, user, items):
        outfits = [
            {
                "name": "Office Neutrals",
                "notes": "Minimal weekday look.",
                "worn_on": timezone.now().date() - timedelta(days=6),
                "item_names": ["Ivory Linen Shirt", "Navy Office Trousers", "Charcoal Wool Blazer"],
            },
            {
                "name": "Weekend Street Mix",
                "notes": "Relaxed and functional for city errands.",
                "worn_on": timezone.now().date() - timedelta(days=2),
                "item_names": ["Olive Cotton Kurta", "Classic Blue Jeans", "Black Denim Jacket"],
            },
        ]

        for spec in outfits:
            outfit, _ = SavedOutfit.objects.get_or_create(
                user=user,
                name=spec["name"],
                defaults={"notes": spec["notes"], "worn_on": spec["worn_on"]},
            )
            outfit.notes = spec["notes"]
            outfit.worn_on = spec["worn_on"]
            outfit.save(update_fields=["notes", "worn_on"])
            outfit.items.set([items[name] for name in spec["item_names"] if name in items])

    def _seed_swipes(self, user, items):
        swipe_specs = [
            ("Ivory Linen Shirt", "accept", "hot_humid"),
            ("Classic Blue Jeans", "maybe", "warm_evening"),
            ("Charcoal Wool Blazer", "reject", "hot_day"),
        ]

        for item_name, decision, weather in swipe_specs:
            item = items.get(item_name)
            if not item:
                continue
            OutfitSwipeSession.objects.get_or_create(
                user=user,
                item=item,
                decision=decision,
                weather=weather,
                session_date=timezone.now().date(),
            )

    def _seed_weather_cache(self, user, items):
        cache_values = {
            "hot_humid_32": [items["Ivory Linen Shirt"].id, items["Olive Cotton Kurta"].id],
            "mild_evening_24": [items["Navy Office Trousers"].id, items["Black Denim Jacket"].id],
        }
        for weather_key, item_ids in cache_values.items():
            WeatherOutfitCache.objects.update_or_create(
                user=user,
                weather_key=weather_key,
                defaults={"suggested_item_ids": item_ids},
            )

    def _seed_thrift(self, users, tags, demo_items, seller_items):
        listing_specs = [
            {
                "seller": users["seller"],
                "title": "Beige Overshirt - Excellent",
                "description": "Hardly worn, light cotton overshirt.",
                "asking_price": Decimal("2400.00"),
                "condition": "excellent",
                "status": "active",
                "views_count": 14,
                "item": seller_items.get("Beige Overshirt"),
                "tags": ["Casual", "Beige", "Shirt", "Cotton"],
            },
            {
                "seller": users["seller"],
                "title": "Green Cargo Pants",
                "description": "Streetwear fit, very good condition.",
                "asking_price": Decimal("2200.00"),
                "condition": "good",
                "status": "active",
                "views_count": 22,
                "item": seller_items.get("Green Cargo Pants"),
                "tags": ["Streetwear", "Green", "Chinos"],
            },
            {
                "seller": users["demo"],
                "title": "Classic Blue Jeans Donation",
                "description": "Free pickup, still wearable.",
                "asking_price": Decimal("0.00"),
                "condition": "fair",
                "status": "active",
                "views_count": 8,
                "item": demo_items.get("Classic Blue Jeans"),
                "tags": ["Casual", "Blue", "Jeans"],
            },
            {
                "seller": users["demo"],
                "title": "Navy Office Trousers",
                "description": "Sold listing kept for history.",
                "asking_price": Decimal("3000.00"),
                "condition": "excellent",
                "status": "sold",
                "views_count": 30,
                "item": None,
                "tags": ["Formal", "Blue", "Trousers"],
            },
        ]

        created = {}
        for spec in listing_specs:
            listing, _ = ThriftListing.objects.get_or_create(
                seller=spec["seller"],
                title=spec["title"],
                defaults={
                    "description": spec["description"],
                    "asking_price": spec["asking_price"],
                    "condition": spec["condition"],
                    "status": spec["status"],
                    "views_count": spec["views_count"],
                    "clothing_item": spec["item"],
                },
            )
            listing.description = spec["description"]
            listing.asking_price = spec["asking_price"]
            listing.condition = spec["condition"]
            listing.status = spec["status"]
            listing.views_count = spec["views_count"]
            if spec["item"] and listing.clothing_item_id in (None, spec["item"].id):
                listing.clothing_item = spec["item"]
            listing.save()
            listing.tags.set([tags[name] for name in spec["tags"]])
            created[spec["title"]] = listing

        target_listing = created.get("Green Cargo Pants")
        if target_listing:
            Wishlist.objects.get_or_create(user=users["demo"], listing=target_listing)

            if not ChatMessage.objects.filter(listing=target_listing).exists():
                ChatMessage.objects.create(
                    listing=target_listing,
                    sender=users["demo"],
                    body="Hi, is this still available and true to size?",
                )
                ChatMessage.objects.create(
                    listing=target_listing,
                    sender=users["seller"],
                    body="Yes, available. It is true to size with a relaxed fit.",
                    is_read=True,
                )

    def _seed_ml_predictions(self, items):
        for item_name in ["Ivory Linen Shirt", "Black Denim Jacket", "Charcoal Wool Blazer"]:
            item = items.get(item_name)
            if not item:
                continue
            MLPrediction.objects.update_or_create(
                clothing_item=item,
                defaults={
                    "predictions": item.ml_auto_tags,
                    "model_version": "heuristic-v1-demo",
                },
            )
