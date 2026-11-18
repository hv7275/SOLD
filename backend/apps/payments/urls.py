from django.urls import path
from .views import RazorpayVerifyView

urlpatterns = [
    path('razorpay/verify/', RazorpayVerifyView.as_view(), name='razorpay_verify'),
]
