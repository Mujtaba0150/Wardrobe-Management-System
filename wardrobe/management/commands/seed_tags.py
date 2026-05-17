"""
python manage.py seed_tags
Seeds the Tag table with the full AuraWear taxonomy.
"""
from django.core.management.base import BaseCommand
from wardrobe.models import Tag

TAGS = [
    # Style
    ('Western',     'style',    '#E8F4EE'),
    ('Eastern',     'style',    '#FBEAF0'),
    ('Fusion',      'style',    '#FAF0E8'),
    ('Streetwear',  'style',    '#F1EFE8'),
    ('Formal',      'style',    '#E6F1FB'),
    ('Casual',      'style',    '#EAF3DE'),
    ('Ethnic',      'style',    '#FAEEDA'),
    # Fit
    ('Loose',       'fit',      '#E8F4EE'),
    ('Relaxed',     'fit',      '#FAF0E8'),
    ('Fitted',      'fit',      '#FBEAF0'),
    # Color
    ('Blue',        'color',    '#DBEAFE'),
    ('Black',       'color',    '#F3F4F6'),
    ('White',       'color',    '#F9FAFB'),
    ('Beige',       'color',    '#FAF0E8'),
    ('Green',       'color',    '#DCFCE7'),
    ('Red',         'color',    '#FEE2E2'),
    ('Brown',       'color',    '#FEF3C7'),
    ('Navy',        'color',    '#DBEAFE'),
    ('Grey',        'color',    '#F3F4F6'),
    ('Floral',      'color',    '#FBEAF0'),
    # Material
    ('Cotton',      'material', '#F1EFE8'),
    ('Linen',       'material', '#FAF0E8'),
    ('Silk',        'material', '#FBEAF0'),
    ('Denim',       'material', '#DBEAFE'),
    ('Wool',        'material', '#FEF3C7'),
    ('Synthetic',   'material', '#F3F4F6'),
    ('Chiffon',     'material', '#FBEAF0'),
    ('Velvet',      'material', '#F3E8FF'),
    # Occasion
    ('Office',      'occasion', '#E6F1FB'),
    ('Party',       'occasion', '#F3E8FF'),
    ('Gym',         'occasion', '#DCFCE7'),
    ('Outdoor',     'occasion', '#EAF3DE'),
    ('Wedding',     'occasion', '#FBEAF0'),
    # Season
    ('Summer',      'season',   '#FEF3C7'),
    ('Winter',      'season',   '#DBEAFE'),
    ('Monsoon',     'season',   '#E6F1FB'),
    # Clothing type
    ('Shirt',       'custom',   '#E8F4EE'),
    ('Kurta',       'custom',   '#FBEAF0'),
    ('Shalwar',     'custom',   '#FAF0E8'),
    ('Trousers',    'custom',   '#F1EFE8'),
    ('Jeans',       'custom',   '#DBEAFE'),
    ('Blazer',      'custom',   '#F1EFE8'),
    ('Dupatta',     'custom',   '#FBEAF0'),
    ('Outerwear',   'custom',   '#F1EFE8'),
]


class Command(BaseCommand):
    help = 'Seeds the database with the default AuraWear tag taxonomy'

    def handle(self, *args, **options):
        created, skipped = 0, 0
        for name, category, color in TAGS:
            _, was_created = Tag.objects.get_or_create(
                name=name,
                defaults={'category': category, 'color_hex': color}
            )
            if was_created:
                created += 1
            else:
                skipped += 1
        self.stdout.write(self.style.SUCCESS(
            f'Done. Created {created} tags, skipped {skipped} existing.'
        ))
