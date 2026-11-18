from rest_framework import serializers
from .models import Category, Product, ProductImage, ProductVariant, Review

class SubCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'banner_image', 'description')

class CategorySerializer(serializers.ModelSerializer):
    subcategories = SubCategorySerializer(many=True, read_only=True)
    products_count = serializers.IntegerField(source='products.count', read_only=True)

    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'parent', 'banner_image', 'description', 'subcategories', 'products_count')

class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ('id', 'image', 'alt_text', 'is_primary')

class ProductVariantSerializer(serializers.ModelSerializer):
    final_price = serializers.DecimalField(max_digits=8, decimal_places=2, read_only=True)

    class Meta:
        model = ProductVariant
        fields = ('id', 'size', 'color_name', 'color_hex', 'additional_price', 'stock_quantity', 'final_price')

class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    delivery_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ('id', 'rating', 'comment', 'delivery_image', 'delivery_image_url', 'user_name', 'is_verified_purchase', 'created_at')
        read_only_fields = ('id', 'created_at', 'is_verified_purchase', 'delivery_image_url')
        extra_kwargs = {
            'delivery_image': {'write_only': True, 'required': False}
        }

    def get_user_name(self, obj):
        name = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return name if name else obj.user.email.split('@')[0]

    def get_delivery_image_url(self, obj):
        if obj.delivery_image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.delivery_image.url)
            return obj.delivery_image.url
        return None

class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    primary_image = serializers.CharField(read_only=True)
    discount_percent = serializers.IntegerField(read_only=True)
    available_sizes = serializers.SerializerMethodField()
    available_colors = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            'id', 'title', 'slug', 'category_name', 'category_slug',
            'base_price', 'discount_price', 'discount_percent',
            'stock_quantity', 'is_featured', 'primary_image',
            'available_sizes', 'available_colors'
        )

    def get_available_sizes(self, obj):
        return list(obj.variants.values_list('size', flat=True).distinct())

    def get_available_colors(self, obj):
        return list(obj.variants.values('color_name', 'color_hex').distinct())

class ProductDetailSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    reviews = ReviewSerializer(many=True, read_only=True)
    discount_percent = serializers.IntegerField(read_only=True)
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            'id', 'title', 'slug', 'category', 'description', 'sku',
            'base_price', 'discount_price', 'discount_percent',
            'stock_quantity', 'low_stock_threshold', 'is_featured',
            'meta_title', 'meta_description', 'images', 'variants',
            'reviews', 'average_rating', 'review_count'
        )

    def get_average_rating(self, obj):
        reviews = obj.reviews.all()
        if reviews.exists():
            return round(sum(r.rating for r in reviews) / reviews.count(), 1)
        return 4.5  # default baseline for clothing items

    def get_review_count(self, obj):
        return obj.reviews.count()
