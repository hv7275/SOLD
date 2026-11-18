from django.db.models import Sum, Count, F
from django.utils import timezone
from datetime import timedelta

def admin_alerts_processor(request):
    if not request.path.startswith('/admin/'):
        return {}
    
    try:
        from apps.products.models import Product
        from apps.orders.models import Order
        
        # 1. Low stock count
        low_stock_products = Product.objects.filter(
            stock_quantity__lte=F('low_stock_threshold'), 
            is_active=True
        )[:5]
        low_stock_count = Product.objects.filter(
            stock_quantity__lte=F('low_stock_threshold'), 
            is_active=True
        ).count()

        # 2. Sales and order metrics
        today = timezone.now().date()
        today_orders = Order.objects.filter(created_at__date=today)
        today_revenue = today_orders.filter(payment_status='PAID').aggregate(total=Sum('total_amount'))['total'] or 0.00
        pending_fulfillment_count = Order.objects.filter(status__in=['PLACED', 'PROCESSING']).count()
        total_paid_revenue = Order.objects.filter(payment_status='PAID').aggregate(total=Sum('total_amount'))['total'] or 0.00
        total_orders_count = Order.objects.count()

        return {
            'dashboard_metrics': {
                'low_stock_count': low_stock_count,
                'low_stock_products': low_stock_products,
                'today_revenue': today_revenue,
                'pending_fulfillment_count': pending_fulfillment_count,
                'total_paid_revenue': total_paid_revenue,
                'total_orders_count': total_orders_count,
            }
        }
    except Exception:
        return {}
