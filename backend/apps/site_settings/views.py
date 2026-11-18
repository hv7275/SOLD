from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.db.models import Sum
from .models import SiteSetting, Banner, FinancialRecord
from .serializers import SiteSettingSerializer, BannerSerializer, FinancialRecordSerializer

class SiteConfigView(APIView):
    def get(self, request):
        settings_obj, _ = SiteSetting.objects.get_or_create(id=1)
        banners = Banner.objects.filter(is_active=True).order_by('display_order')
        return Response({
            'settings': SiteSettingSerializer(settings_obj).data,
            'banners': BannerSerializer(banners, many=True).data
        })

class FinancialAnalyticsView(APIView):
    """
    Financial analytics API for Web Admin:
    - Provides monthly chronological metrics (Sales, Profit, Labour, Maintenance, Operating, Misc).
    - Returns aggregate totals and cost breakdown percentages.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Verify user is Admin or Staff
        if not (request.user.is_staff or request.user.role in ['ADMIN', 'STAFF']):
            return Response({'error': 'Unauthorized. Admin access required.'}, status=403)

        records = FinancialRecord.objects.all().order_by('year', 'month')
        serializer = FinancialRecordSerializer(records, many=True)
        data = serializer.data

        # Aggregate grand totals
        total_gross_sales = sum(float(r['gross_sales']) for r in data)
        total_net_sales = sum(float(r['net_sales']) for r in data)
        total_cogs = sum(float(r['cogs']) for r in data)
        total_labour = sum(float(r['labour_cost']) for r in data)
        total_maintenance = sum(float(r['maintenance_cost']) for r in data)
        total_operating = sum(float(r['operating_cost']) for r in data)
        total_misc = sum(float(r['miscellaneous_cost']) for r in data)
        total_expenses = sum(float(r['total_expenses']) for r in data)
        total_profit = sum(float(r['net_profit']) for r in data)

        overall_margin = round((total_profit / total_net_sales) * 100, 1) if total_net_sales > 0 else 0

        cost_breakdown = [
            {'category': 'Cost of Goods (COGS)', 'amount': total_cogs, 'color': '#6366f1'},
            {'category': 'Labour & Salaries', 'amount': total_labour, 'color': '#0ea5e9'},
            {'category': 'Operating & Logistics', 'amount': total_operating, 'color': '#f59e0b'},
            {'category': 'Maintenance & Equipment', 'amount': total_maintenance, 'color': '#8b5cf6'},
            {'category': 'Miscellaneous Expenses', 'amount': total_misc, 'color': '#ec4899'},
        ]

        return Response({
            'monthly_records': data,
            'totals': {
                'total_gross_sales': total_gross_sales,
                'total_net_sales': total_net_sales,
                'total_cogs': total_cogs,
                'total_labour': total_labour,
                'total_maintenance': total_maintenance,
                'total_operating': total_operating,
                'total_misc': total_misc,
                'total_expenses': total_expenses,
                'total_profit': total_profit,
                'overall_margin': overall_margin,
            },
            'cost_breakdown': cost_breakdown
        })

    def post(self, request):
        """Allow Web Admin to add or update monthly financial entries"""
        if not (request.user.is_staff or request.user.role == 'ADMIN'):
            return Response({'error': 'Unauthorized. Admin access required.'}, status=403)

        year = request.data.get('year')
        month = request.data.get('month')
        if not year or not month:
            return Response({'error': 'Year and month are required.'}, status=400)

        record, _ = FinancialRecord.objects.update_or_create(
            year=year, month=month,
            defaults={
                'gross_sales': request.data.get('gross_sales', 0),
                'returns_refunds': request.data.get('returns_refunds', 0),
                'cogs': request.data.get('cogs', 0),
                'labour_cost': request.data.get('labour_cost', 0),
                'maintenance_cost': request.data.get('maintenance_cost', 0),
                'operating_cost': request.data.get('operating_cost', 0),
                'miscellaneous_cost': request.data.get('miscellaneous_cost', 0),
                'notes': request.data.get('notes', ''),
            }
        )
        return Response(FinancialRecordSerializer(record).data, status=201)
