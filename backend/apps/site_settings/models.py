from django.db import models

class SiteSetting(models.Model):
    store_name = models.CharField(max_length=100, default="TrendFit Apparel")
    tagline = models.CharField(max_length=200, default="Affordable, Everyday Premium Clothing (₹299–₹1,499)")
    contact_email = models.EmailField(default="support@trendfit.in")
    contact_phone = models.CharField(max_length=20, default="+91 98765 43210")
    address = models.CharField(max_length=255, default="Bengaluru, Karnataka, India")
    logo = models.FileField(upload_to='site/', blank=True, null=True)
    currency_symbol = models.CharField(max_length=10, default="₹")
    free_shipping_threshold = models.DecimalField(max_digits=8, decimal_places=2, default=799.00)
    standard_delivery_fee = models.DecimalField(max_digits=6, decimal_places=2, default=49.00)
    announcement_bar = models.CharField(max_length=255, default="⚡ FLAT ₹100 OFF on orders above ₹999 with code FIRST100 | Free Shipping above ₹799", blank=True)

    def save(self, *args, **kwargs):
        # Enforce singleton
        self.pk = 1
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.store_name} Settings"

class Banner(models.Model):
    title = models.CharField(max_length=150)
    subtitle = models.CharField(max_length=255, blank=True)
    badge = models.CharField(max_length=50, default="New Season Arrival", blank=True)
    image = models.FileField(upload_to='banners/')
    cta_text = models.CharField(max_length=50, default="Shop Collection")
    cta_link = models.CharField(max_length=200, default="/shop")
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ['display_order']

    def __str__(self):
        return self.title
