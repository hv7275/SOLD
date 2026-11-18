from rest_framework import serializers
from .models import Order, OrderItem
from apps.products.models import Product, ProductVariant

class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ('id', 'product_title', 'size', 'color', 'unit_price', 'quantity', 'total_price')

class OrderDetailSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    created_at_formatted = serializers.SerializerMethodField()
    assigned_partner_name = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = (
            'id', 'order_number', 'status', 'payment_status', 'payment_method',
            'assigned_delivery_partner', 'assigned_partner_name',
            'tracking_number', 'shipping_carrier',
            'shipping_full_name', 'shipping_phone', 'shipping_street',
            'shipping_city', 'shipping_state', 'shipping_postal_code',
            'subtotal', 'coupon_code', 'discount_amount', 'delivery_fee',
            'total_amount', 'created_at', 'created_at_formatted', 'items'
        )

    def get_created_at_formatted(self, obj):
        return obj.created_at.strftime('%d %B %Y, %I:%M %p')

    def get_assigned_partner_name(self, obj):
        if obj.assigned_delivery_partner:
            name = f"{obj.assigned_delivery_partner.first_name} {obj.assigned_delivery_partner.last_name}".strip()
            return name if name else obj.assigned_delivery_partner.email
        return None

class CartItemInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    variant_id = serializers.IntegerField(required=False, allow_null=True)
    quantity = serializers.IntegerField(min_value=1)

class CreateOrderSerializer(serializers.Serializer):
    items = CartItemInputSerializer(many=True)
    shipping_full_name = serializers.CharField(max_length=120)
    shipping_phone = serializers.CharField(max_length=15)
    shipping_street = serializers.CharField(max_length=255)
    shipping_city = serializers.CharField(max_length=100)
    shipping_state = serializers.CharField(max_length=100)
    shipping_postal_code = serializers.CharField(max_length=10)
    coupon_code = serializers.CharField(max_length=30, required=False, allow_blank=True)
    payment_method = serializers.ChoiceField(choices=['RAZORPAY', 'STRIPE', 'COD'], default='RAZORPAY')
