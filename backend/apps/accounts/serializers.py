from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User, Address

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # If client passed 'username' instead of 'email' in request data, map it before field validation
        if hasattr(self, 'initial_data') and self.initial_data:
            data = self.initial_data.copy()
            if 'email' not in data and 'username' in data:
                data['email'] = data['username']
                self.initial_data = data

    def validate(self, attrs):
        email = attrs.get('email') or attrs.get('username')
        if not email:
            raise serializers.ValidationError({"email": "This field is required."})
        attrs['email'] = email
        return super().validate(attrs)

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'first_name', 'last_name', 'phone_number', 'role', 'is_staff', 'is_superuser', 'date_joined')
        read_only_fields = ('id', 'role', 'is_staff', 'is_superuser', 'date_joined')

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ('id', 'email', 'password', 'first_name', 'last_name', 'phone_number')

    def create(self, validated_data):
        user = User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone_number=validated_data.get('phone_number', '')
        )
        return user

class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = ('id', 'full_name', 'phone', 'street_address', 'city', 'state', 'postal_code', 'country', 'is_default')
        read_only_fields = ('id',)
