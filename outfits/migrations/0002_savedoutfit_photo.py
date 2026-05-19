from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('outfits', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='savedoutfit',
            name='photo',
            field=models.ImageField(blank=True, null=True, upload_to='outfits/'),
        ),
    ]
