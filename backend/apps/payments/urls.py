from django.urls import path
from .views import RazorpayCreateOrderView, RazorpayVerifyView

urlpatterns = [
    path('razorpay/create-order/', RazorpayCreateOrderView.as_view(), name='razorpay_create_order'),
    path('razorpay/verify/', RazorpayVerifyView.as_view(), name='razorpay_verify'),
    path('create-order/', RazorpayCreateOrderView.as_view(), name='create_order'),
    path('verify-payment/', RazorpayVerifyView.as_view(), name='verify_payment'),
]
