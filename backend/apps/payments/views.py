import hmac
import hashlib
import logging
from decimal import Decimal
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.conf import settings
import razorpay
from apps.orders.models import Order

logger = logging.getLogger(__name__)

def get_razorpay_client():
    key_id = getattr(settings, 'RAZORPAY_KEY_ID', None)
    key_secret = getattr(settings, 'RAZORPAY_KEY_SECRET', None)
    if not key_id or not key_secret:
        raise ValueError("Razorpay credentials are not configured.")
    return razorpay.Client(auth=(key_id, key_secret))

class RazorpayCreateOrderView(APIView):
    """
    POST /api/payments/razorpay/create-order/
    Request Body:
      - amount: amount in paise (minimum 100 paise) OR amount in rupees (if currency is INR)
      - currency: currency code (default: 'INR')
      - receipt: optional receipt identifier (order_number)
      - order_number: optional existing order identifier to link
    Returns:
      { order_id, amount, currency }
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        amount = request.data.get('amount')
        currency = request.data.get('currency', 'INR').upper()
        receipt = request.data.get('receipt') or request.data.get('order_number', 'rcpt_generic')
        order_number = request.data.get('order_number')

        if amount is None:
            return Response({'error': 'amount is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            amount_val = int(amount)
        except (ValueError, TypeError):
            return Response({'error': 'amount must be a valid integer in paise'}, status=status.HTTP_400_BAD_REQUEST)

        # Minimum amount validation: at least 100 paise (₹1.00)
        if amount_val < 100:
            return Response({'error': 'Minimum amount must be at least 100 paise (₹1.00)'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            client = get_razorpay_client()
            rp_order = client.order.create({
                'amount': amount_val,
                'currency': currency,
                'receipt': str(receipt)[:40],
                'payment_capture': 1
            })

            # If order_number is passed, associate the razorpay_order_id with the Order model
            if order_number:
                Order.objects.filter(order_number=order_number).update(razorpay_order_id=rp_order['id'])

            return Response({
                'order_id': rp_order['id'],
                'amount': rp_order['amount'],
                'currency': rp_order['currency'],
                'receipt': rp_order.get('receipt', receipt),
                'key_id': settings.RAZORPAY_KEY_ID
            }, status=status.HTTP_201_CREATED)

        except razorpay.errors.BadRequestError as e:
            logger.error(f"Razorpay Bad Request: {str(e)}")
            return Response({'error': f'Razorpay Bad Request: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)
        except razorpay.errors.AuthenticationError as e:
            logger.error(f"Razorpay Auth Error: {str(e)}")
            return Response({'error': 'Razorpay authentication failed'}, status=status.HTTP_401_UNAUTHORIZED)
        except Exception as e:
            logger.error(f"Razorpay Order Creation Error: {str(e)}")
            return Response({'error': f'Failed to create Razorpay order: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class RazorpayVerifyView(APIView):
    """
    POST /api/payments/razorpay/verify/
    Verifies payment signature using HMAC-SHA256(order_id + "|" + payment_id, KEY_SECRET)
    Request Body:
      - razorpay_order_id
      - razorpay_payment_id
      - razorpay_signature
      - order_number (optional, for updating local Order model)
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        razorpay_order_id = request.data.get('razorpay_order_id')
        razorpay_payment_id = request.data.get('razorpay_payment_id')
        razorpay_signature = request.data.get('razorpay_signature')
        order_number = request.data.get('order_number')

        # Validate required fields
        if not razorpay_order_id or not razorpay_payment_id or not razorpay_signature:
            return Response({
                'error': 'Missing required fields. razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.'
            }, status=status.HTTP_400_BAD_REQUEST)

        key_secret = getattr(settings, 'RAZORPAY_KEY_SECRET', None)
        if not key_secret:
            return Response({'error': 'Payment gateway secret not configured'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        # Standard HMAC-SHA256 Signature Verification:
        # generated_signature = hmac.new(key_secret.encode(), f"{order_id}|{payment_id}".encode(), hashlib.sha256).hexdigest()
        msg = f"{razorpay_order_id}|{razorpay_payment_id}".encode('utf-8')
        generated_signature = hmac.new(
            key_secret.encode('utf-8'),
            msg,
            hashlib.sha256
        ).hexdigest()

        # Constant-time comparison
        is_signature_valid = hmac.compare_digest(generated_signature, razorpay_signature)

        if not is_signature_valid:
            logger.warning(f"Signature verification failed for order {razorpay_order_id}")
            # Signature mismatch: return 400 and do NOT mark as paid
            return Response({
                'success': False,
                'error': 'Invalid payment signature. Verification failed.'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Signature is valid - update the Order if order_number provided
        if order_number:
            try:
                order = Order.objects.get(order_number=order_number)
                order.payment_status = 'PAID'
                order.status = 'PROCESSING'
                order.razorpay_order_id = razorpay_order_id
                order.razorpay_payment_id = razorpay_payment_id
                order.save()
            except Order.DoesNotExist:
                logger.warning(f"Order {order_number} not found during signature verification.")

        return Response({
            'success': True,
            'message': 'Payment signature verified successfully',
            'order_id': razorpay_order_id,
            'payment_id': razorpay_payment_id,
            'order_number': order_number
        }, status=status.HTTP_200_OK)
