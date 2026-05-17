from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User, StyleProfile, AccessibilitySettings


class RegisterSerializer(serializers.ModelSerializer):
    password  = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model  = User
        fields = ('username', 'email', 'first_name', 'last_name', 'handle', 'password', 'password2')

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        # Auto-create linked records
        StyleProfile.objects.create(user=user)
        AccessibilitySettings.objects.create(user=user)
        return user


class UserSerializer(serializers.ModelSerializer):
    avatar_url = serializers.SerializerMethodField()

    class Meta:
        model  = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name',
                  'handle', 'bio', 'location', 'avatar_url', 'date_joined')
        read_only_fields = ('id', 'date_joined')

    def get_avatar_url(self, obj):
        request = self.context.get('request')
        if obj.avatar and request:
            return request.build_absolute_uri(obj.avatar.url)
        return None


class StyleProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model  = StyleProfile
        fields = ('aesthetics', 'preferred_fit', 'colour_personality',
                  'wardrobe_split', 'sustainability', 'quiz_completed', 'updated_at')
        read_only_fields = ('updated_at',)


class AccessibilitySerializer(serializers.ModelSerializer):
    class Meta:
        model  = AccessibilitySettings
        fields = ('high_contrast', 'large_text', 'screen_reader', 'reduce_motion', 'updated_at')
        read_only_fields = ('updated_at',)


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['email']    = user.email
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        return data
