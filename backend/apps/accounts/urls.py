from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView,
    UserProfileView,
    AddressListCreateView,
    CustomTokenObtainPairView,
    FirebaseAuthView
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('firebase/', FirebaseAuthView.as_view(), name='firebase_auth'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('profile/', UserProfileView.as_view(), name='user_profile'),
    path('addresses/', AddressListCreateView.as_view(), name='user_addresses'),
]
