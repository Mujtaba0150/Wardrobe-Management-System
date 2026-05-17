import os
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from wardrobe.models import ClothingItem, Tag
from wardrobe.serializers import ClothingItemListSerializer
from .recommender import auto_tag_image, detect_duplicates_ml
from .models import MLPrediction


class AutoTagView(APIView):
    """
    POST /ml/auto-tag/
    Accepts a clothing photo and returns predicted tags with confidence scores.
    The frontend shows these as chip suggestions the user confirms/rejects.
    """
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        if 'photo' not in request.FILES:
            return Response({'detail': 'No photo provided.'}, status=status.HTTP_400_BAD_REQUEST)

        photo     = request.FILES['photo']
        item_id   = request.data.get('item_id')

        # Save temporarily to run inference
        import tempfile, shutil
        with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(photo.name)[1]) as tmp:
            shutil.copyfileobj(photo, tmp)
            tmp_path = tmp.name

        try:
            predictions = auto_tag_image(tmp_path)
        finally:
            os.unlink(tmp_path)

        # If item_id provided, persist predictions and auto-apply high-confidence tags
        if item_id:
            try:
                item = ClothingItem.objects.get(pk=item_id, user=request.user)
                item.ml_auto_tags = predictions
                item.save(update_fields=['ml_auto_tags'])
                # Auto-apply tags with confidence > 0.85
                for pred in predictions:
                    if pred['confidence'] >= 0.85:
                        tag, _ = Tag.objects.get_or_create(
                            name=pred['label'],
                            defaults={'category': pred.get('category', 'custom')}
                        )
                        item.tags.add(tag)
                MLPrediction.objects.update_or_create(
                    clothing_item=item,
                    defaults={'predictions': predictions}
                )
            except ClothingItem.DoesNotExist:
                pass

        return Response({'predictions': predictions})


class DuplicateDetectMLView(APIView):
    """
    GET /ml/duplicates/<item_id>/
    Uses Jaccard similarity on tags to find near-duplicate wardrobe items.
    """
    def get(self, request, pk):
        try:
            item = ClothingItem.objects.get(pk=pk, user=request.user)
        except ClothingItem.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        all_items = list(ClothingItem.objects.filter(user=request.user).prefetch_related('tags').exclude(pk=pk))
        results   = detect_duplicates_ml(item, all_items)

        return Response({
            'item_id':    pk,
            'duplicates': [
                {
                    'item':       ClothingItemListSerializer(r['item'], context={'request': request}).data,
                    'similarity': r['similarity'],
                }
                for r in results
            ]
        })


class StyleEvolutionView(APIView):
    """
    GET /ml/style-evolution/
    Analyses the user's wardrobe tag distribution to surface style trends.
    """
    def get(self, request):
        from collections import Counter
        from wardrobe.models import ClothingItem

        items = ClothingItem.objects.filter(user=request.user).prefetch_related('tags')
        if not items.exists():
            return Response({'detail': 'No wardrobe items found.'})

        all_tags     = []
        style_tags   = []
        color_tags   = []
        material_tags= []

        for item in items:
            for tag in item.tags.all():
                all_tags.append(tag.name)
                if tag.category == 'style':    style_tags.append(tag.name)
                if tag.category == 'color':    color_tags.append(tag.name)
                if tag.category == 'material': material_tags.append(tag.name)

        def top_n(lst, n=3):
            return Counter(lst).most_common(n)

        return Response({
            'top_styles':    top_n(style_tags),
            'top_colors':    top_n(color_tags),
            'top_materials': top_n(material_tags),
            'overall_tags':  top_n(all_tags, 5),
            'total_items':   items.count(),
        })
