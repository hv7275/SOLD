from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Coupon
from .serializers import CouponValidateSerializer

class ValidateCouponView(APIView):
    def post(self, request):
        serializer = CouponValidateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        code = serializer.validated_data['code'].strip().upper()
        cart_subtotal = serializer.validated_data['cart_subtotal']

        try:
            coupon = Coupon.objects.get(code__iexact=code)
        except Coupon.DoesNotExist:
            return Response({'error': 'Invalid coupon code.'}, status=status.HTTP_400_BAD_REQUEST)

        if not coupon.is_valid_now():
            return Response({'error': 'This coupon has expired or reached its maximum usage limit.'}, status=status.HTTP_400_BAD_REQUEST)

        if cart_subtotal < coupon.min_order_value:
            return Response({
                'error': f'Minimum order amount of ₹{coupon.min_order_value} required for this coupon.'
            }, status=status.HTTP_400_BAD_REQUEST)

        discount = coupon.calculate_discount(cart_subtotal)

        return Response({
            'valid': True,
            'code': coupon.code,
            'discount_type': coupon.discount_type,
            'discount_value': coupon.discount_value,
            'discount_amount': discount,
            'message': f'Coupon applied successfully! You saved ₹{discount}'
        })
