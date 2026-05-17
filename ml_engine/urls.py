from django.urls import path
from .views import AutoTagView, DuplicateDetectMLView, StyleEvolutionView

urlpatterns = [
    path('auto-tag/',              AutoTagView.as_view(),          name='auto-tag'),
    path('duplicates/<int:pk>/',   DuplicateDetectMLView.as_view(),name='ml-duplicates'),
    path('style-evolution/',       StyleEvolutionView.as_view(),   name='style-evolution'),
]
