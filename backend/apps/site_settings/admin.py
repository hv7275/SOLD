from django.contrib import admin
from django.utils.html import format_html
from .models import SiteSetting, Banner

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
