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

class FinancialRecord(models.Model):
    """
    Monthly financial breakdown record for Web Admin analytics:
    - Sales revenue, COGS (Cost of Goods Sold), Labour cost, Maintenance cost,
      Operating cost, and Miscellaneous expenses.
    - Computes Gross Profit, Net Profit, and Operating Margin.
    """
    year = models.PositiveIntegerField(default=2026)
    month = models.PositiveSmallIntegerField(
        choices=[
            (1, 'January'), (2, 'February'), (3, 'March'), (4, 'April'),
            (5, 'May'), (6, 'June'), (7, 'July'), (8, 'August'),
            (9, 'September'), (10, 'October'), (11, 'November'), (12, 'December')
        ],
        default=11
    )
    # Revenue & direct product cost
    gross_sales = models.DecimalField(max_digits=12, decimal_places=2, default=0.00, help_text="Total product sales in INR")
    returns_refunds = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text="Total refunds/returns")
    cogs = models.DecimalField(max_digits=12, decimal_places=2, default=0.00, help_text="Cost of goods sold / Raw apparel manufacture cost")
    
    # Operating & Overhead Costs
    labour_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text="Warehouse staff, tailoring, and delivery salaries")
    maintenance_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text="Equipment, warehouse upkeep, utility & sewing repairs")
    operating_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text="Packaging, server/cloud hosting, logistics, marketing & rent")
    miscellaneous_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, help_text="Petty cash, office supplies, unexpected minor expenses")
    notes = models.CharField(max_length=255, blank=True, help_text="Audit / monthly note")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('year', 'month')
        ordering = ['-year', '-month']

    @property
    def net_sales(self):
        return self.gross_sales - self.returns_refunds

    @property
    def total_expenses(self):
        return self.cogs + self.labour_cost + self.maintenance_cost + self.operating_cost + self.miscellaneous_cost

    @property
    def net_profit(self):
        return self.net_sales - self.total_expenses

    @property
    def profit_margin_percent(self):
        if self.net_sales > 0:
            return round((self.net_profit / self.net_sales) * 100, 1)
        return 0.0

    def __str__(self):
        return f"{self.get_month_display()} {self.year} - Net Sales: ₹{self.net_sales} | Net Profit: ₹{self.net_profit}"
