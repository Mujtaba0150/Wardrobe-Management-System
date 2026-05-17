from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView, LoginView, LogoutView,
    MeView, AvatarUploadView,
    StyleProfileView, AccessibilityView, DashboardStatsView, DeleteAccountView,
)

urlpatterns = [
    path('register/',      RegisterView.as_view(),      name='register'),
    path('login/',         LoginView.as_view(),          name='login'),
    path('logout/',        LogoutView.as_view(),         name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(),   name='token_refresh'),
    path('me/',            MeView.as_view(),             name='me'),
    path('me/avatar/',     AvatarUploadView.as_view(),   name='avatar'),
    path('me/style/',      StyleProfileView.as_view(),   name='style_profile'),
    path('me/accessibility/', AccessibilityView.as_view(), name='accessibility'),
    path('delete-account/', DeleteAccountView.as_view(),  name='delete_account'),
    path('dashboard/',     DashboardStatsView.as_view(), name='dashboard'),
]
