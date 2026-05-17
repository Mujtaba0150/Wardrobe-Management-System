"""
AuraWear ML Engine
------------------
Rule-based + collaborative heuristics for outfit recommendations.
Plug in TensorFlow.js / scikit-learn models here when ready.
"""
from __future__ import annotations
from typing import List


def score_items_for_weather(items: List, weather: str, temp: float) -> List:
    """
    Score wardrobe items for a given weather condition.
    Returns items sorted by suitability score (highest first).
    """
    weather_lower = weather.lower()

    def score(item) -> float:
        s = 0.0
        tag_names = [t.name.lower() for t in item.tags.all()]

        # Temperature suitability
        if temp >= 30:
            if 'cotton'  in tag_names: s += 3
            if 'linen'   in tag_names: s += 3
            if 'silk'    in tag_names: s += 2
            if 'wool'    in tag_names: s -= 2
            if 'winter'  in tag_names: s -= 3
        elif temp <= 15:
            if 'wool'    in tag_names: s += 3
            if 'winter'  in tag_names: s += 2
            if 'outerwear' in tag_names: s += 2
            if 'cotton'  in tag_names: s -= 1

        # Freshness (least worn gets priority)
        s += max(0, 10 - item.times_worn) * 0.5

        # Recency penalty — if worn recently, lower score
        if item.last_worn:
            from datetime import date
            days_ago = (date.today() - item.last_worn).days
            s += min(days_ago * 0.3, 5)

        return s

    scored = sorted(items, key=score, reverse=True)
    return scored[:10]


def detect_duplicates_ml(item, all_items: List) -> List[dict]:
    """
    Detects wardrobe duplicates using tag overlap ratio.
    Returns candidates with similarity score > 0.5.
    """
    item_tags = set(t.name.lower() for t in item.tags.all())
    results   = []

    for candidate in all_items:
        if candidate.id == item.id:
            continue
        cand_tags  = set(t.name.lower() for t in candidate.tags.all())
        if not item_tags or not cand_tags:
            continue
        intersection = item_tags & cand_tags
        union        = item_tags | cand_tags
        similarity   = len(intersection) / len(union)  # Jaccard similarity
        if similarity > 0.5:
            results.append({'item': candidate, 'similarity': round(similarity, 2)})

    results.sort(key=lambda x: x['similarity'], reverse=True)
    return results


def auto_tag_image(image_path: str) -> List[dict]:
    """
    Auto-tag a clothing image.
    Currently uses filename/path heuristics.
    Replace with TensorFlow.js Vision API call or a local CNN model.
    """
    # Placeholder — returns confidence-sorted tag suggestions
    default_tags = [
        {'label': 'Clothing',  'confidence': 0.99, 'category': 'type'},
        {'label': 'Cotton',    'confidence': 0.72, 'category': 'material'},
        {'label': 'Casual',    'confidence': 0.65, 'category': 'occasion'},
    ]
    path_lower = image_path.lower()
    extra = []
    if 'shirt'   in path_lower: extra.append({'label':'Shirt',  'confidence':0.94,'category':'type'})
    if 'kurta'   in path_lower: extra.append({'label':'Kurta',  'confidence':0.94,'category':'type'})
    if 'jeans'   in path_lower: extra.append({'label':'Jeans',  'confidence':0.94,'category':'type'})
    if 'blazer'  in path_lower: extra.append({'label':'Blazer', 'confidence':0.91,'category':'type'})
    if 'blue'    in path_lower: extra.append({'label':'Blue',   'confidence':0.88,'category':'color'})
    if 'black'   in path_lower: extra.append({'label':'Black',  'confidence':0.88,'category':'color'})
    if 'white'   in path_lower: extra.append({'label':'White',  'confidence':0.88,'category':'color'})
    return (extra + default_tags)[:8]
