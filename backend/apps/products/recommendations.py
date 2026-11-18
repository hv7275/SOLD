import re
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from apps.products.models import Product, Category
from apps.orders.models import OrderItem, Order

def get_product_feature_text(product):
    """
    Constructs rich text representation for a product including title, category,
    description, colors, and price tier for TF-IDF feature extraction.
    """
    cat_name = product.category.name if product.category else ''
    parent_cat = product.category.parent.name if product.category and product.category.parent else ''
    
    # Extract variant colors & sizes
    variants = list(product.variants.all())
    colors = " ".join([v.color_name for v in variants])
    sizes = " ".join([v.size for v in variants])
    
    # Price bracket classification
    price = float(product.discount_price)
    if price < 400:
        price_tier = "budget under400 ultra_affordable"
    elif price <= 800:
        price_tier = "midrange under800 value_pick"
    else:
        price_tier = "premium under1500 outerwear"

    text = f"{product.title} {product.title} {cat_name} {parent_cat} {product.description} {colors} {sizes} {price_tier}"
    # Clean text
    clean_text = re.sub(r'[^a-zA-Z0-9\s]', ' ', text.lower())
    return clean_text

def get_similar_products_ml(product_id, top_n=4):
    """
    Content-Based ML Recommender:
    Uses TF-IDF Vectorizer with Sublinear Term Frequency and Cosine Similarity
    to find products with closest feature vectors in style, category, fabric, color, and price.
    """
    active_products = list(Product.objects.filter(is_active=True).prefetch_related('variants', 'category', 'category__parent', 'images'))
    if len(active_products) <= 1:
        return []

    prod_ids = [p.id for p in active_products]
    if product_id not in prod_ids:
        return active_products[:top_n]

    target_idx = prod_ids.index(product_id)
    feature_corpus = [get_product_feature_text(p) for p in active_products]

    # TF-IDF Vectorizer
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        stop_words='english',
        sublinear_tf=True
    )
    tfidf_matrix = vectorizer.fit_transform(feature_corpus)
    
    # Compute Cosine Similarity between target product and all others
    similarity_scores = cosine_similarity(tfidf_matrix[target_idx], tfidf_matrix).flatten()
    
    # Rank by similarity (exclude self)
    ranked_indices = np.argsort(similarity_scores)[::-1]
    
    recommendations = []
    for idx in ranked_indices:
        if idx == target_idx:
            continue
        recommendations.append(active_products[idx])
        if len(recommendations) >= top_n:
            break
            
    return recommendations

def get_personalized_recommendations_ml(user=None, top_n=8):
    """
    Personalized Hybrid ML Recommender:
    - If user is authenticated: aggregates past purchased products & reviews,
      creates a user taste profile vector in TF-IDF space, and scores active products.
    - If anonymous: falls back to top-rated, best-selling, and featured items.
    """
    active_products = list(Product.objects.filter(is_active=True).prefetch_related('variants', 'category', 'category__parent', 'images', 'reviews'))
    if not active_products:
        return []

    if not user or not user.is_authenticated:
        # Fallback to featured & popular products
        featured = [p for p in active_products if p.is_featured]
        remaining = [p for p in active_products if not p.is_featured]
        return (featured + remaining)[:top_n]

    # Fetch user's purchased items
    user_order_items = OrderItem.objects.filter(order__user=user, order__status__in=['PROCESSING', 'SHIPPED', 'DELIVERED']).select_related('product')
    purchased_product_ids = set(item.product_id for item in user_order_items if item.product_id)

    # Fetch user's reviewed products
    user_review_ids = set(user.reviews.values_list('product_id', flat=True))

    interacted_ids = purchased_product_ids.union(user_review_ids)

    if not interacted_ids:
        # If new user with no purchase history, recommend featured and top-rated
        return sorted(active_products, key=lambda p: (p.is_featured, p.average_rating), reverse=True)[:top_n]

    interacted_products = [p for p in active_products if p.id in interacted_ids]
    if not interacted_products:
        return active_products[:top_n]

    # Build User Taste Profile by aggregating texts of products they interacted with
    user_profile_text = " ".join([get_product_feature_text(p) for p in interacted_products])
    
    candidate_products = [p for p in active_products if p.id not in purchased_product_ids]
    if not candidate_products:
        candidate_products = active_products

    candidate_texts = [get_product_feature_text(p) for p in candidate_products]

    vectorizer = TfidfVectorizer(ngram_range=(1, 2), stop_words='english', sublinear_tf=True)
    try:
        # Fit on all available product vocabulary
        all_corpus = candidate_texts + [user_profile_text]
        vectorizer.fit(all_corpus)

        user_vec = vectorizer.transform([user_profile_text])
        candidate_matrix = vectorizer.transform(candidate_texts)

        # Cosine similarity between User Profile and Candidates
        similarity_scores = cosine_similarity(user_vec, candidate_matrix).flatten()
        
        # Rank candidates
        ranked_indices = np.argsort(similarity_scores)[::-1]
        ranked_products = [candidate_products[i] for i in ranked_indices]
        return ranked_products[:top_n]
    except Exception:
        return candidate_products[:top_n]
