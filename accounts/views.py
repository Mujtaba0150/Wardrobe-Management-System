from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User, StyleProfile, AccessibilitySettings
from .serializers import (
    RegisterSerializer, UserSerializer,
    StyleProfileSerializer, AccessibilitySerializer,
    CustomTokenObtainPairSerializer,
)


class RegisterView(generics.CreateAPIView):
    queryset         = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user':    UserSerializer(user, context={'request': request}).data,
            'refresh': str(refresh),
            'access':  str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)


class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class LogoutView(APIView):
    def post(self, request):
        try:
            refresh_token = request.data['refresh']
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'detail': 'Logged out successfully.'}, status=status.HTTP_200_OK)
        except Exception:
            return Response({'detail': 'Invalid token.'}, status=status.HTTP_400_BAD_REQUEST)


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)


class AvatarUploadView(APIView):
    def post(self, request):
        user = request.user
        if 'avatar' not in request.FILES:
            return Response({'detail': 'No image provided.'}, status=status.HTTP_400_BAD_REQUEST)
        user.avatar = request.FILES['avatar']
        user.save()
        return Response(UserSerializer(user, context={'request': request}).data)


class StyleProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = StyleProfileSerializer

    def get_object(self):
        profile, _ = StyleProfile.objects.get_or_create(user=self.request.user)
        return profile

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)


class AccessibilityView(generics.RetrieveUpdateAPIView):
    serializer_class = AccessibilitySerializer

    def get_object(self):
        settings_obj, _ = AccessibilitySettings.objects.get_or_create(user=self.request.user)
        return settings_obj

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)


class DashboardStatsView(APIView):
    """Aggregate stats shown on the home screen."""
    def get(self, request):
        user = request.user
        from wardrobe.models import ClothingItem
        from outfits.models import SavedOutfit
        from thrift.models import ThriftListing

        items     = ClothingItem.objects.filter(user=user)
        total     = items.count()
        unworn    = items.filter(times_worn__lt=2).count()
        listed    = ThriftListing.objects.filter(seller=user, status='active').count()
        outfits   = SavedOutfit.objects.filter(user=user).count()

        cpw_values = [i.cost_per_wear for i in items if i.cost_per_wear is not None]
        avg_cpw    = round(sum(cpw_values) / len(cpw_values), 2) if cpw_values else 0

        return Response({
            'total_items': total,
            'unworn_items': unworn,
            'avg_cost_per_wear': avg_cpw,
            'saved_outfits': outfits,
            'active_listings': listed,
        })


class DeleteAccountView(APIView):
    """Permanently delete the user account and all associated data."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        user.delete()
        return Response({'detail': 'Account deleted successfully.'}, status=status.HTTP_204_NO_CONTENT)
