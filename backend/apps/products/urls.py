from django.urls import path
from .views import (
    CategoryListView,
    ProductListView,
    ProductDetailView,
    ReviewCreateView,
    MLPersonalizedRecommendationsView,
    MLSimilarProductsView
)

urlpatterns = [
    path('recommendations/', MLPersonalizedRecommendationsView.as_view(), name='product_recommendations'),
    path('categories/', CategoryListView.as_view(), name='category_list'),
    path('', ProductListView.as_view(), name='product_list'),
    path('<slug:slug>/', ProductDetailView.as_view(), name='product_detail'),
    path('<slug:slug>/similar/', MLSimilarProductsView.as_view(), name='product_similar'),
    path('<slug:slug>/reviews/', ReviewCreateView.as_view(), name='product_review_create'),
]
