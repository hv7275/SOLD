from django.urls import path
from .views import (
    OrderListView,
    OrderDetailView,
    OrderTrackingView,
    CheckoutCreateOrderView,
    DeliveryPortalOrderListView,
    UpdateOrderStatusView
)

urlpatterns = [
    path('', OrderListView.as_view(), name='order_list'),
    path('checkout/', CheckoutCreateOrderView.as_view(), name='checkout_create_order'),
    path('track/<str:order_number>/', OrderTrackingView.as_view(), name='order_track'),
    path('delivery/orders/', DeliveryPortalOrderListView.as_view(), name='delivery_orders_list'),
    path('delivery/update-status/<str:order_number>/', UpdateOrderStatusView.as_view(), name='delivery_update_status'),
    path('<str:order_number>/', OrderDetailView.as_view(), name='order_detail'),
]
