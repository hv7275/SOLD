from django.contrib import admin
from django.utils.html import format_html
from .models import SiteSetting, Banner, FinancialRecord

@admin.register(FinancialRecord)
class FinancialRecordAdmin(admin.ModelAdmin):
    list_display = (
        'period_display', 'net_sales_formatted', 'net_profit_formatted',
        'margin_display', 'labour_cost_formatted', 'maintenance_cost_formatted',
        'operating_cost_formatted', 'misc_cost_formatted'
    )
    list_filter = ('year', 'month')
    ordering = ('-year', '-month')

    def period_display(self, obj):
        return f"{obj.get_month_display()} {obj.year}"
    period_display.short_description = "Period"

    def net_sales_formatted(self, obj):
        return f"₹{obj.net_sales:,.2f}"
    net_sales_formatted.short_description = "Net Sales"

    def net_profit_formatted(self, obj):
        color = "#16a34a" if obj.net_profit >= 0 else "#dc2626"
        val_str = f"₹{obj.net_profit:,.2f}"
        return format_html('<span style="color: {}; font-weight: bold;">{}</span>', color, val_str)
    net_profit_formatted.short_description = "Net Profit"

    def margin_display(self, obj):
        return f"{obj.profit_margin_percent}%"
    margin_display.short_description = "Margin"

    def labour_cost_formatted(self, obj):
        return f"₹{obj.labour_cost:,.2f}"
    labour_cost_formatted.short_description = "Labour"

    def maintenance_cost_formatted(self, obj):
        return f"₹{obj.maintenance_cost:,.2f}"
    maintenance_cost_formatted.short_description = "Maintenance"

    def operating_cost_formatted(self, obj):
        return f"₹{obj.operating_cost:,.2f}"
    operating_cost_formatted.short_description = "Operating"

    def misc_cost_formatted(self, obj):
        return f"₹{obj.miscellaneous_cost:,.2f}"
    misc_cost_formatted.short_description = "Misc"

@admin.register(SiteSetting)
class SiteSettingAdmin(admin.ModelAdmin):
    list_display = ('store_name', 'contact_email', 'contact_phone', 'currency_symbol', 'free_shipping_threshold')
    
    def has_add_permission(self, request):
        return not SiteSetting.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

@admin.register(Banner)
class BannerAdmin(admin.ModelAdmin):
    list_display = ('title', 'badge', 'cta_text', 'cta_link', 'display_order', 'is_active', 'image_preview')
    list_filter = ('is_active',)
    search_fields = ('title', 'subtitle')
    list_editable = ('display_order', 'is_active')

    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="max-height: 40px; border-radius: 4px;" />', obj.image.url)
        return "No Image"
