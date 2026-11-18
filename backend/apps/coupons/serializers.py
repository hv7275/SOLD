from rest_framework import serializers
from .models import Coupon

class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = ('code', 'discount_type', 'discount_value', 'min_order_value', 'max_discount_amount')

class CouponValidateSerializer(serializers.Serializer):
    code = serializers.CharField(max_length=25)
    cart_subtotal = serializers.DecimalField(max_digits=10, decimal_places=2)
