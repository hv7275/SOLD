import csv
from django.contrib import admin
from django.http import HttpResponse
from django.utils.html import format_html
from .models import Order, OrderItem

@admin.action(description="Export Selected Orders to CSV")
def export_orders_to_csv(modeladmin, request, queryset):
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="trendfit_orders_export.csv"'
    writer = csv.writer(response)
    writer.writerow([
        'Order Number', 'Date', 'Customer Email', 'Status', 
        'Payment Status', 'Payment Method', 'Items Count', 'Total (INR)', 
        'Tracking Number', 'Shipping City', 'State'
    ])
    for order in queryset:
        writer.writerow([
            order.order_number,
            order.created_at.strftime('%Y-%m-%d %H:%M'),
            order.user.email,
            order.status,
            order.payment_status,
            order.payment_method,
            order.items.count(),
            order.total_amount,
            order.tracking_number or 'N/A',
            order.shipping_city,
            order.shipping_state,
        ])
    return response

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    fields = ('product_title', 'size', 'color', 'unit_price', 'quantity', 'total_display')
    readonly_fields = ('product_title', 'size', 'color', 'unit_price', 'quantity', 'total_display')

    def total_display(self, obj):
        return f"₹{obj.total_price}"
    total_display.short_description = "Total"

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        'order_number', 'user_email', 'status', 'status_badge', 'payment_status', 'payment_badge', 
        'assigned_delivery_partner', 'total_amount_formatted', 'created_at_formatted', 'tracking_number'
    )
    list_editable = ('status', 'payment_status', 'assigned_delivery_partner')
    list_filter = ('status', 'payment_status', 'assigned_delivery_partner', 'payment_method', 'created_at')
    search_fields = ('order_number', 'user__email', 'tracking_number', 'shipping_phone', 'razorpay_order_id')
    readonly_fields = ('order_number', 'created_at', 'updated_at', 'subtotal', 'total_amount')
    inlines = [OrderItemInline]
    actions = [export_orders_to_csv, 'mark_as_processing', 'mark_as_shipped', 'mark_as_delivered', 'mark_as_cancelled']

    fieldsets = (
        ('Order Identification', {
            'fields': ('order_number', 'user', 'created_at', 'updated_at')
        }),
        ('Status & Fulfillment', {
            'fields': ('status', 'payment_status', 'assigned_delivery_partner', 'payment_method', 'tracking_number', 'shipping_carrier')
        }),
        ('Payment Gateway Details', {
            'fields': ('razorpay_order_id', 'razorpay_payment_id')
        }),
        ('Shipping Address', {
            'fields': ('shipping_full_name', 'shipping_phone', 'shipping_street', 'shipping_city', 'shipping_state', 'shipping_postal_code')
        }),
        ('Billing Breakdown', {
            'fields': ('subtotal', 'coupon_code', 'discount_amount', 'delivery_fee', 'total_amount')
        }),
    )

    def user_email(self, obj):
        return obj.user.email
    user_email.short_description = "Customer"

    def total_amount_formatted(self, obj):
        return f"₹{obj.total_amount}"
    total_amount_formatted.short_description = "Total Amount"

    def created_at_formatted(self, obj):
        return obj.created_at.strftime('%d %b %Y, %H:%M')
    created_at_formatted.short_description = "Placed On"

    def status_badge(self, obj):
        colors = {
            'PLACED': '#3b82f6',
            'PROCESSING': '#f59e0b',
            'SHIPPED': '#8b5cf6',
            'DELIVERED': '#10b981',
            'CANCELLED': '#ef4444',
        }
        color = colors.get(obj.status, '#6b7280')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; border-radius: 9999px; font-size: 11px; font-weight: 600;">{}</span>',
            color, obj.get_status_display()
        )
    status_badge.short_description = "Status Preview"

    def payment_badge(self, obj):
        colors = {
            'PAID': '#10b981',
            'PENDING': '#f59e0b',
            'FAILED': '#ef4444',
            'REFUNDED': '#6366f1',
        }
        color = colors.get(obj.payment_status, '#6b7280')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; border-radius: 9999px; font-size: 11px; font-weight: 600;">{}</span>',
            color, obj.get_payment_status_display()
        )
    payment_badge.short_description = "Payment Preview"

    @admin.action(description="Mark selected orders as Processing (Packaging)")
    def mark_as_processing(self, request, queryset):
        queryset.update(status='PROCESSING')

    @admin.action(description="Mark selected orders as Shipped (Dispatched)")
    def mark_as_shipped(self, request, queryset):
        queryset.update(status='SHIPPED')

    @admin.action(description="Mark selected orders as Delivered (Completed)")
    def mark_as_delivered(self, request, queryset):
        queryset.update(status='DELIVERED')

    @admin.action(description="Mark selected orders as Cancelled")
    def mark_as_cancelled(self, request, queryset):
        queryset.update(status='CANCELLED')
