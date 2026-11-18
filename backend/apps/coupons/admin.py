from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from .models import Coupon

@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ('code', 'discount_display', 'min_order_value', 'usage_stat', 'status_badge', 'valid_from', 'valid_until')
    list_filter = ('discount_type', 'is_active', 'valid_until')
    search_fields = ('code',)
    actions = ['activate_coupons', 'deactivate_coupons']

    def discount_display(self, obj):
        if obj.discount_type == 'PERCENTAGE':
            cap = f" (Max ₹{obj.max_discount_amount})" if obj.max_discount_amount else ""
            return f"{obj.discount_value}% OFF{cap}"
        return f"₹{obj.discount_value} OFF"
    discount_display.short_description = "Discount"

    def usage_stat(self, obj):
        return f"{obj.used_count} / {obj.usage_limit}"
    usage_stat.short_description = "Usage"

    def status_badge(self, obj):
        now = timezone.now()
        if not obj.is_active:
            return format_html('<span style="color: gray;">Inactive</span>')
        elif obj.valid_until < now:
            return format_html('<span style="color: red; font-weight: bold;">Expired</span>')
        elif obj.used_count >= obj.usage_limit:
            return format_html('<span style="color: orange; font-weight: bold;">Exhausted</span>')
        return format_html('<span style="color: green; font-weight: bold;">Active</span>')
    status_badge.short_description = "Status"

    @admin.action(description="Activate selected coupons")
    def activate_coupons(self, request, queryset):
        queryset.update(is_active=True)

    @admin.action(description="Deactivate selected coupons")
    def deactivate_coupons(self, request, queryset):
        queryset.update(is_active=False)
