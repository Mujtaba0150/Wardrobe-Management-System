from django.urls import path
from .views import (
    TagListView, TagDetailView,
    ClothingItemListCreateView, ClothingItemDetailView,
    MarkWornView, ToggleFavouriteView,
    DuplicateDetectView, WornLogView, WardrobeStatsView,
)

urlpatterns = [
    # Tags
    path('tags/',         TagListView.as_view(),   name='tag-list'),
    path('tags/<int:pk>/',TagDetailView.as_view(),  name='tag-detail'),
    # Items
    path('items/',               ClothingItemListCreateView.as_view(), name='item-list'),
    path('items/<int:pk>/',      ClothingItemDetailView.as_view(),     name='item-detail'),
    path('items/<int:pk>/worn/', MarkWornView.as_view(),               name='mark-worn'),
    path('items/<int:pk>/favourite/', ToggleFavouriteView.as_view(),   name='toggle-fav'),
    path('items/<int:pk>/duplicates/', DuplicateDetectView.as_view(),  name='duplicates'),
    path('items/<int:pk>/worn-log/',   WornLogView.as_view(),          name='worn-log'),
    # Stats
    path('stats/', WardrobeStatsView.as_view(), name='wardrobe-stats'),
]
