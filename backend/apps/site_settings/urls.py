from django.urls import path
from .views import SiteConfigView, FinancialAnalyticsView

urlpatterns = [
    path('config/', SiteConfigView.as_view(), name='site_config'),
    path('analytics/financials/', FinancialAnalyticsView.as_view(), name='financial_analytics'),
]
