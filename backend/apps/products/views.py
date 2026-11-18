import django_filters
from django.db.models import Q
from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from .models import Category, Product, Review
from .recommendations import get_similar_products_ml, get_personalized_recommendations_ml
from .serializers import (
    CategorySerializer,
    ProductListSerializer,
    ProductDetailSerializer,
    ReviewSerializer
)

class ProductFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(field_name="discount_price", lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name="discount_price", lookup_expr='lte')
    category = django_filters.CharFilter(method='filter_category')
    size = django_filters.CharFilter(method='filter_size')
    color = django_filters.CharFilter(method='filter_color')
    is_featured = django_filters.BooleanFilter(field_name="is_featured")

    class Meta:
        model = Product
        fields = ['category', 'min_price', 'max_price', 'size', 'color', 'is_featured']

    def filter_category(self, queryset, name, value):
        return queryset.filter(Q(category__slug=value) | Q(category__parent__slug=value))

    def filter_size(self, queryset, name, value):
        return queryset.filter(variants__size__iexact=value).distinct()

    def filter_color(self, queryset, name, value):
        return queryset.filter(variants__color_name__icontains=value).distinct()

class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.filter(is_active=True, parent=None).prefetch_related('subcategories')
    serializer_class = CategorySerializer
    pagination_class = None

class ProductListView(generics.ListAPIView):
    queryset = Product.objects.filter(is_active=True).prefetch_related('images', 'variants', 'category')
    serializer_class = ProductListSerializer
    filterset_class = ProductFilter
    search_fields = ['title', 'description', 'sku', 'category__name']
    ordering_fields = ['discount_price', 'created_at', 'title']
    ordering = ['-created_at']

class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.filter(is_active=True).prefetch_related('images', 'variants', 'reviews__user', 'category')
    serializer_class = ProductDetailSerializer
    lookup_field = 'slug'

class ReviewCreateView(generics.CreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def create(self, request, *args, **kwargs):
        product_slug = kwargs.get('slug')
        try:
            product = Product.objects.get(slug=product_slug)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user, product=product, is_verified_purchase=True)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class MLPersonalizedRecommendationsView(APIView):
    """
    Returns personalized product recommendations for the user powered by
    TF-IDF Vector Space matching and user interaction history.
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request, *args, **kwargs):
        user = request.user if request.user.is_authenticated else None
        top_n = int(request.query_params.get('limit', 8))
        recommendations = get_personalized_recommendations_ml(user=user, top_n=top_n)
        serializer = ProductListSerializer(recommendations, many=True, context={'request': request})
        return Response({
            'algorithm': 'TF-IDF Vector Space & Cosine Similarity',
            'personalized': user is not None,
            'recommendations': serializer.data
        })

class MLSimilarProductsView(APIView):
    """
    Returns AI/ML similar products based on multi-feature text vectors
    (category, style, color, price tier, and description).
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request, slug, *args, **kwargs):
        try:
            product = Product.objects.get(slug=slug, is_active=True)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)

        top_n = int(request.query_params.get('limit', 4))
        similar_products = get_similar_products_ml(product.id, top_n=top_n)
        serializer = ProductListSerializer(similar_products, many=True, context={'request': request})
        return Response({
            'source_product': product.title,
            'algorithm': 'Content-Based Cosine Similarity on TF-IDF',
            'recommendations': serializer.data
        })
