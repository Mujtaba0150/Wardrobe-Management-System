from django.urls import path
from .views import (
    SavedOutfitListCreateView, SavedOutfitDetailView,
    SwipeView, WeatherSuggestView, DailyPickView,
)

urlpatterns = [
    path('',             SavedOutfitListCreateView.as_view(), name='outfit-list'),
    path('<int:pk>/',    SavedOutfitDetailView.as_view(),     name='outfit-detail'),
    path('swipe/',       SwipeView.as_view(),                 name='swipe'),
    path('suggest/',     WeatherSuggestView.as_view(),        name='weather-suggest'),
    path('daily-pick/',  DailyPickView.as_view(),             name='daily-pick'),
]
