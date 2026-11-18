from rest_framework.views import APIView
from rest_framework.response import Response
from .models import SiteSetting, Banner
from .serializers import SiteSettingSerializer, BannerSerializer

class SiteConfigView(APIView):
    def get(self, request):
        settings_obj, _ = SiteSetting.objects.get_or_create(id=1)
        banners = Banner.objects.filter(is_active=True).order_by('display_order')
        return Response({
            'settings': SiteSettingSerializer(settings_obj).data,
            'banners': BannerSerializer(banners, many=True).data
        })
