from django.contrib import admin
from django.utils.html import format_html
from .models import Category, Product, ProductImage, ProductVariant, Review

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1
    fields = ('image', 'alt_text', 'is_primary', 'image_preview')
    readonly_fields = ('image_preview',)

    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="max-height: 50px; border-radius: 4px;" />', obj.image.url)
        return "No Image"

class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 2
    fields = ('size', 'color_name', 'color_hex', 'additional_price', 'stock_quantity')

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'parent', 'slug', 'display_order', 'is_active')
    list_filter = ('is_active', 'parent')
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'discount_price', 'base_price', 'stock_quantity', 'stock_badge', 'is_featured', 'is_active')
    list_filter = ('category', 'is_active', 'is_featured', 'created_at')
    search_fields = ('title', 'sku', 'description')
    prepopulated_fields = {'slug': ('title',)}
    inlines = [ProductImageInline, ProductVariantInline]
    actions = ['mark_active', 'mark_inactive', 'mark_featured']
    fieldsets = (
        ('Basic Information', {
            'fields': ('category', 'title', 'slug', 'sku', 'description')
        }),
        ('Pricing (₹299–₹1,499 Range)', {
            'fields': ('base_price', 'discount_price')
        }),
        ('Inventory & Visibility', {
            'fields': ('stock_quantity', 'low_stock_threshold', 'is_featured', 'is_active')
        }),
        ('SEO Optimization', {
            'classes': ('collapse',),
            'fields': ('meta_title', 'meta_description')
        }),
    )

    def stock_badge(self, obj):
        if obj.stock_quantity == 0:
            return format_html('<span style="color: red; font-weight: bold; background: #ffebee; padding: 2px 6px; border-radius: 4px;">Out of Stock</span>')
        elif obj.is_low_stock:
            return format_html('<span style="color: #d97706; font-weight: bold; background: #fef3c7; padding: 2px 6px; border-radius: 4px;">Low Stock ({})</span>', obj.stock_quantity)
        return format_html('<span style="color: green; background: #ecfdf5; padding: 2px 6px; border-radius: 4px;">In Stock ({})</span>', obj.stock_quantity)
    stock_badge.short_description = "Stock Health"

    @admin.action(description="Activate selected products")
    def mark_active(self, request, queryset):
        queryset.update(is_active=True)

    @admin.action(description="Deactivate selected products")
    def mark_inactive(self, request, queryset):
        queryset.update(is_active=False)

    @admin.action(description="Mark as Featured")
    def mark_featured(self, request, queryset):
        queryset.update(is_featured=True)

@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = ('product', 'size', 'color_name', 'color_swatch', 'additional_price', 'stock_quantity')
    list_filter = ('size', 'color_name')
    search_fields = ('product__title', 'color_name')

    def color_swatch(self, obj):
        return format_html(
            '<div style="display: flex; align-items: center; gap: 8px;">'
            '<span style="display:inline-block; width:16px; height:16px; background-color:{}; border:1px solid #ccc; border-radius:3px;"></span>'
            '<span>{}</span></div>',
            obj.color_hex, obj.color_name
        )
    color_swatch.short_description = "Color"

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('product', 'user', 'rating', 'image_preview', 'is_verified_purchase', 'created_at')
    list_filter = ('rating', 'is_verified_purchase', 'created_at')
    search_fields = ('product__title', 'user__email', 'comment')
    readonly_fields = ('image_preview',)

    def image_preview(self, obj):
        if obj.delivery_image:
            return format_html('<img src="{}" style="max-height: 60px; border-radius: 6px; object-fit: cover;" />', obj.delivery_image.url)
        return "No Delivery Photo"
    image_preview.short_description = "Delivered Item Photo"
