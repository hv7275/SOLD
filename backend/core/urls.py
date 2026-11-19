from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse

# Customize Admin Site Branding
admin.site.site_header = "Soldout Store Owner Admin"
admin.site.site_title = "Soldout Admin Portal"
admin.site.index_title = "Store Management & Analytics Dashboard"

def root_health(request):
    return JsonResponse({
        "status": "online",
        "service": "Soldout Menswear API",
        "version": "1.0.0"
    })

urlpatterns = [
    path('', root_health, name='root_health'),
    path('healthz/', root_health, name='health_check'),
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.accounts.urls')),
    path('api/products/', include('apps.products.urls')),
    path('api/orders/', include('apps.orders.urls')),
    path('api/coupons/', include('apps.coupons.urls')),
    path('api/payments/', include('apps.payments.urls')),
    # Direct convenience routes for /api/create-order and /api/verify-payment
    path('api/', include('apps.payments.urls')),
    path('api/site/', include('apps.site_settings.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
