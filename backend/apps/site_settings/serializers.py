from rest_framework import serializers
from .models import SiteSetting, Banner, FinancialRecord

class SiteSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSetting
        fields = '__all__'

class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = '__all__'

class FinancialRecordSerializer(serializers.ModelSerializer):
    month_name = serializers.CharField(source='get_month_display', read_only=True)
    net_sales = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total_expenses = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    net_profit = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    profit_margin_percent = serializers.FloatField(read_only=True)

    class Meta:
        model = FinancialRecord
        fields = [
            'id', 'year', 'month', 'month_name',
            'gross_sales', 'returns_refunds', 'net_sales',
            'cogs', 'labour_cost', 'maintenance_cost',
            'operating_cost', 'miscellaneous_cost',
            'total_expenses', 'net_profit', 'profit_margin_percent',
            'notes', 'created_at', 'updated_at'
        ]
