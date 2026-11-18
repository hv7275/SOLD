from decimal import Decimal
from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db import transaction
from django.conf import settings
from .models import Order, OrderItem
from .serializers import OrderDetailSerializer, CreateOrderSerializer
from apps.products.models import Product, ProductVariant
from apps.coupons.models import Coupon
from apps.site_settings.models import SiteSetting

class OrderListView(generics.ListAPIView):
    serializer_class = OrderDetailSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items')

class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'order_number'

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items')

class DeliveryPortalOrderListView(generics.ListAPIView):
    serializer_class = OrderDetailSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if not (user.is_staff or user.role in ['STAFF', 'DELIVERY', 'ADMIN']):
            return Order.objects.none()

        queryset = Order.objects.all().prefetch_related('items')
        # If assigned specifically to a delivery partner who is not superuser/admin, filter to their assignments or unassigned active orders
        if user.role == 'DELIVERY' and not user.is_superuser:
            return queryset.filter(assigned_delivery_partner=user) | queryset.filter(assigned_delivery_partner=None, status__in=['PROCESSING', 'SHIPPED'])
        return queryset

class UpdateOrderStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, order_number):
        user = request.user
        if not (user.is_staff or user.role in ['STAFF', 'DELIVERY', 'ADMIN']):
            return Response({'error': 'Unauthorized: Only staff and delivery partners can update order status.'}, status=status.HTTP_403_FORBIDDEN)

        try:
            order = Order.objects.get(order_number__iexact=order_number.strip())
        except Order.DoesNotExist:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('status')
        new_payment_status = request.data.get('payment_status')
        tracking_number = request.data.get('tracking_number')

        valid_statuses = dict(Order.ORDER_STATUS).keys()
        if new_status:
            if new_status not in valid_statuses:
                return Response({'error': f'Invalid status. Choices are: {", ".join(valid_statuses)}'}, status=status.HTTP_400_BAD_REQUEST)
            order.status = new_status

        if new_payment_status:
            valid_payment = dict(Order.PAYMENT_STATUS).keys()
            if new_payment_status not in valid_payment:
                return Response({'error': f'Invalid payment status. Choices are: {", ".join(valid_payment)}'}, status=status.HTTP_400_BAD_REQUEST)
            order.payment_status = new_payment_status

        if tracking_number is not None:
            order.tracking_number = tracking_number

        # Auto assign delivery partner if not assigned
        if not order.assigned_delivery_partner and user.role == 'DELIVERY':
            order.assigned_delivery_partner = user

        order.save()

        return Response({
            'success': True,
            'message': f"Order {order.order_number} status updated to {order.get_status_display()}.",
            'order': OrderDetailSerializer(order).data
        })

class OrderTrackingView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, order_number):
        try:
            order = Order.objects.prefetch_related('items').get(order_number__iexact=order_number.strip())
            return Response(OrderDetailSerializer(order).data)
        except Order.DoesNotExist:
            return Response({'error': 'No order found with this tracking/order ID.'}, status=status.HTTP_404_NOT_FOUND)

class CheckoutCreateOrderView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        items_data = data['items']
        if not items_data:
            return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

        subtotal = Decimal('0.00')
        order_items_to_create = []

        # Validate inventory and calculate prices
        for item in items_data:
            try:
                product = Product.objects.select_for_update().get(id=item['product_id'], is_active=True)
            except Product.DoesNotExist:
                return Response({'error': f"Product ID {item['product_id']} is no longer available."}, status=status.HTTP_400_BAD_REQUEST)

            variant = None
            size = ""
            color = ""
            unit_price = product.discount_price

            if item.get('variant_id'):
                try:
                    variant = ProductVariant.objects.select_for_update().get(id=item['variant_id'], product=product)
                    size = variant.size
                    color = variant.color_name
                    unit_price = variant.final_price
                    if variant.stock_quantity < item['quantity']:
                        return Response({
                            'error': f"Insufficient stock for {product.title} ({size}/{color}). Only {variant.stock_quantity} remaining."
                        }, status=status.HTTP_400_BAD_REQUEST)
                except ProductVariant.DoesNotExist:
                    return Response({'error': f"Selected variant not found for {product.title}."}, status=status.HTTP_400_BAD_REQUEST)
            else:
                if product.stock_quantity < item['quantity']:
                    return Response({
                        'error': f"Insufficient stock for {product.title}. Only {product.stock_quantity} left."
                    }, status=status.HTTP_400_BAD_REQUEST)

            subtotal += unit_price * item['quantity']
            order_items_to_create.append({
                'product': product,
                'variant': variant,
                'product_title': product.title,
                'size': size,
                'color': color,
                'unit_price': unit_price,
                'quantity': item['quantity'],
            })

        # Calculate shipping & coupon
        settings_obj = SiteSetting.objects.first()
        free_shipping_threshold = settings_obj.free_shipping_threshold if settings_obj else Decimal('799.00')
        std_delivery_fee = settings_obj.standard_delivery_fee if settings_obj else Decimal('49.00')
        delivery_fee = Decimal('0.00') if subtotal >= free_shipping_threshold else std_delivery_fee

        discount_amount = Decimal('0.00')
        applied_coupon_code = None

        if data.get('coupon_code'):
            try:
                coupon = Coupon.objects.get(code__iexact=data['coupon_code'].strip())
                if coupon.is_valid_now() and subtotal >= coupon.min_order_value:
                    discount_amount = Decimal(str(coupon.calculate_discount(subtotal)))
                    applied_coupon_code = coupon.code
                    coupon.used_count += 1
                    coupon.save()
            except Coupon.DoesNotExist:
                pass

        total_amount = max(Decimal('0.00'), (subtotal - discount_amount) + delivery_fee)

        order = Order.objects.create(
            user=request.user,
            status='PLACED',
            payment_status='PAID' if data['payment_method'] == 'COD' else 'PENDING',
            payment_method=data['payment_method'],
            shipping_full_name=data['shipping_full_name'],
            shipping_phone=data['shipping_phone'],
            shipping_street=data['shipping_street'],
            shipping_city=data['shipping_city'],
            shipping_state=data['shipping_state'],
            shipping_postal_code=data['shipping_postal_code'],
            subtotal=subtotal,
            coupon_code=applied_coupon_code,
            discount_amount=discount_amount,
            delivery_fee=delivery_fee,
            total_amount=total_amount,
        )

        for item_dict in order_items_to_create:
            OrderItem.objects.create(order=order, **item_dict)
            # Deduct inventory
            if item_dict['variant']:
                item_dict['variant'].stock_quantity = max(0, item_dict['variant'].stock_quantity - item_dict['quantity'])
                item_dict['variant'].save()
            item_dict['product'].stock_quantity = max(0, item_dict['product'].stock_quantity - item_dict['quantity'])
            item_dict['product'].save()

        # Razorpay Order Initialization (in test mode)
        razorpay_order_data = None
        if data['payment_method'] == 'RAZORPAY':
            try:
                import razorpay
                client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
                amount_in_paise = int(total_amount * 100)
                rp_order = client.order.create({
                    'amount': amount_in_paise,
                    'currency': 'INR',
                    'receipt': order.order_number,
                    'payment_capture': 1
                })
                order.razorpay_order_id = rp_order['id']
                order.save()
                razorpay_order_data = {
                    'key': settings.RAZORPAY_KEY_ID,
                    'amount': amount_in_paise,
                    'currency': 'INR',
                    'order_id': rp_order['id'],
                }
            except Exception:
                # Fallback for local development if test credentials aren't set yet
                order.razorpay_order_id = f"order_mock_{order.order_number}"
                order.save()
                razorpay_order_data = {
                    'key': settings.RAZORPAY_KEY_ID or 'rzp_test_mock',
                    'amount': int(total_amount * 100),
                    'currency': 'INR',
                    'order_id': order.razorpay_order_id,
                    'mock': True
                }

        return Response({
            'order': OrderDetailSerializer(order).data,
            'razorpay': razorpay_order_data
        }, status=status.HTTP_201_CREATED)
