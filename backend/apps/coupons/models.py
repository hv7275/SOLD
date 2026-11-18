from django.db import models
from django.utils import timezone

class Coupon(models.Model):
    DISCOUNT_TYPES = [
        ('PERCENTAGE', 'Percentage Discount (%)'),
        ('FIXED', 'Fixed Amount (₹)'),
    ]

    code = models.CharField(max_length=25, unique=True)
    discount_type = models.CharField(max_length=20, choices=DISCOUNT_TYPES, default='PERCENTAGE')
    discount_value = models.DecimalField(max_digits=6, decimal_places=2, help_text="e.g. 15 for 15% or 100 for ₹100 off")
    min_order_value = models.DecimalField(max_digits=8, decimal_places=2, default=299.00, help_text="Minimum cart value")
    max_discount_amount = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True, help_text="Max cap for percentage discount (₹)")
    
    usage_limit = models.PositiveIntegerField(default=100, help_text="Total number of times coupon can be used")
    used_count = models.PositiveIntegerField(default=0)
    
    valid_from = models.DateTimeField(default=timezone.now)
    valid_until = models.DateTimeField()
    is_active = models.BooleanField(default=True)

    def is_valid_now(self):
        now = timezone.now()
        return self.is_active and (self.valid_from <= now <= self.valid_until) and (self.used_count < self.usage_limit)

    def calculate_discount(self, cart_subtotal):
        if cart_subtotal < self.min_order_value:
            return 0.00
        
        if self.discount_type == 'PERCENTAGE':
            discount = (cart_subtotal * self.discount_value) / 100
            if self.max_discount_amount and discount > self.max_discount_amount:
                discount = self.max_discount_amount
            return round(discount, 2)
        else:
            return min(self.discount_value, cart_subtotal)

    def __str__(self):
        val_str = f"{self.discount_value}%" if self.discount_type == 'PERCENTAGE' else f"₹{self.discount_value}"
        return f"{self.code} ({val_str} OFF)"
