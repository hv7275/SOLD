import os
import sys
from pathlib import Path
from decimal import Decimal
from django.utils import timezone
from datetime import timedelta

# Setup Django environment
BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))
sys.path.insert(0, str(BASE_DIR / 'apps'))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')

import django
django.setup()

from apps.accounts.models import User
from apps.products.models import Category, Product, ProductImage, ProductVariant, Review
from apps.coupons.models import Coupon
from apps.site_settings.models import SiteSetting, Banner
from apps.orders.models import Order, OrderItem

def create_svg(filename, text, subtext, bg_color="#1e293b", text_color="#f8fafc", width=600, height=600, icon_type="shirt"):
    path = BASE_DIR / 'media' / filename
    path.parent.mkdir(parents=True, exist_ok=True)
    
    icon_svg = ""
    if icon_type == "shirt":
        icon_svg = '''<path d="M200 180 L250 140 L350 140 L400 180 L360 220 L330 200 L330 460 L270 460 L270 200 L240 220 Z" fill="none" stroke="white" stroke-width="12" stroke-linejoin="round" opacity="0.8"/>
        <path d="M270 140 Q300 180 330 140" fill="none" stroke="white" stroke-width="8"/>'''
    elif icon_type == "pants":
        icon_svg = '''<path d="M230 150 L370 150 L380 460 L320 460 L300 280 L280 460 L220 460 Z" fill="none" stroke="white" stroke-width="12" stroke-linejoin="round" opacity="0.8"/>'''
    elif icon_type == "hoodie":
        icon_svg = '''<path d="M190 200 L240 150 L300 120 L360 150 L410 200 L370 240 L340 210 L340 460 L260 460 L260 210 L230 240 Z" fill="none" stroke="white" stroke-width="12" stroke-linejoin="round" opacity="0.8"/>
        <circle cx="300" cy="180" r="30" fill="none" stroke="white" stroke-width="6"/>'''
    else:
        icon_svg = '''<rect x="220" y="200" width="160" height="200" rx="12" fill="none" stroke="white" stroke-width="10" opacity="0.8"/>'''

    svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:{bg_color};stop-opacity:1" />
          <stop offset="100%" style="stop-color:#0f172a;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#grad)" />
      {icon_svg}
      <text x="50%" y="{height - 90}" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="700" fill="{text_color}" text-anchor="middle">{text}</text>
      <text x="50%" y="{height - 50}" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="500" fill="#94a3b8" text-anchor="middle">{subtext}</text>
    </svg>'''
    
    with open(path, 'w', encoding='utf-8') as f:
        f.write(svg_content)
    return str(filename)

def seed():
    print("🌱 Starting Seed Process...")

    # 1. Superuser / Store Owner
    admin_user, _ = User.objects.get_or_create(
        email='admin@trendfit.in',
        defaults={
            'username': 'admin@trendfit.in',
            'first_name': 'Admin',
            'last_name': 'StoreOwner',
            'phone_number': '+919876543210',
            'role': 'ADMIN',
            'is_staff': True,
            'is_superuser': True,
        }
    )
    admin_user.role = 'ADMIN'
    admin_user.is_staff = True
    admin_user.is_superuser = True
    admin_user.set_password('AdminPassword@2026')
    admin_user.save()
    print("✅ Superuser verified: admin@trendfit.in / AdminPassword@2026")

    # Sample Staff
    staff_user, _ = User.objects.get_or_create(
        email='staff@trendfit.in',
        defaults={
            'username': 'staff@trendfit.in',
            'first_name': 'Aakash',
            'last_name': 'Verma',
            'phone_number': '+919800011122',
            'role': 'STAFF',
            'is_staff': True,
        }
    )
    staff_user.role = 'STAFF'
    staff_user.is_staff = True
    staff_user.set_password('StaffPassword@2026')
    staff_user.save()
    print("✅ Store Staff created: staff@trendfit.in / StaffPassword@2026")

    # Sample Delivery Partner
    delivery_user, _ = User.objects.get_or_create(
        email='delivery@trendfit.in',
        defaults={
            'username': 'delivery@trendfit.in',
            'first_name': 'Suresh',
            'last_name': 'Kumar',
            'phone_number': '+919877788899',
            'role': 'DELIVERY',
            'is_staff': False,
        }
    )
    delivery_user.role = 'DELIVERY'
    delivery_user.set_password('DeliveryPassword@2026')
    delivery_user.save()
    print("✅ Delivery Partner created: delivery@trendfit.in / DeliveryPassword@2026")

    # Sample Customer
    customer, _ = User.objects.get_or_create(
        email='customer@example.com',
        defaults={
            'first_name': 'Rahul',
            'last_name': 'Sharma',
            'phone_number': '+919812345678'
        }
    )
    if not customer.has_usable_password():
        customer.set_password('CustomerPassword@2026')
        customer.save()

    # 2. Site Settings & Banners
    create_svg('site/logo.svg', 'TrendFit', 'Affordable Essentials', bg_color="#0f172a", text_color="#38bdf8", width=300, height=80, icon_type="box")
    create_svg('banners/hero_summer.svg', 'Summer Everyday Wardrobe', 'Unmatched Quality from ₹299 to ₹1,499', bg_color="#0369a1", text_color="#ffffff", width=1200, height=500, icon_type="shirt")
    create_svg('banners/hero_winter.svg', 'Cozy Hoodies & Sweatshirts', 'Stay Warm in Style | Starting at ₹799', bg_color="#475569", text_color="#ffffff", width=1200, height=500, icon_type="hoodie")

    site_setting, _ = SiteSetting.objects.get_or_create(
        id=1,
        defaults={
            'store_name': 'TrendFit Apparel',
            'tagline': 'Everyday Style, Honest Prices (₹299–₹1,499)',
            'contact_email': 'hello@trendfit.in',
            'contact_phone': '+91 98765 43210',
            'address': 'Koramangala, Bengaluru, Karnataka, 560034',
            'logo': 'site/logo.svg',
            'currency_symbol': '₹',
            'free_shipping_threshold': Decimal('799.00'),
            'standard_delivery_fee': Decimal('49.00'),
            'announcement_bar': '🎉 Launch Offer: Use code FIRST100 for ₹100 OFF on orders above ₹999 | Free shipping over ₹799'
        }
    )

    Banner.objects.get_or_create(
        title="Minimalist Everyday Essentials",
        defaults={
            'subtitle': "Breathable Cotton T-Shirts, Shirts & Chinos handcrafted for all-day comfort.",
            'badge': "Trending Now",
            'image': 'banners/hero_summer.svg',
            'cta_text': "Explore Shop",
            'cta_link': "/shop",
            'display_order': 1,
            'is_active': True
        }
    )

    Banner.objects.get_or_create(
        title="Streetwear & Fleece Hoodies",
        defaults={
            'subtitle': "Heavyweight comfort at factory-direct pricing (Starting ₹799).",
            'badge': "Autumn Specials",
            'image': 'banners/hero_winter.svg',
            'cta_text': "View Hoodies",
            'cta_link': "/shop?category=hoodies",
            'display_order': 2,
            'is_active': True
        }
    )

    # 3. Categories & Nested Subcategories
    categories_data = [
        {
            "name": "Men's Wear",
            "slug": "mens-wear",
            "sub": [
                {"name": "T-Shirts", "slug": "t-shirts", "icon": "shirt"},
                {"name": "Casual Shirts", "slug": "shirts", "icon": "shirt"},
                {"name": "Hoodies & Sweatshirts", "slug": "hoodies", "icon": "hoodie"},
                {"name": "Trousers & Chinos", "slug": "trousers", "icon": "pants"},
                {"name": "Denim Jeans", "slug": "jeans", "icon": "pants"},
            ]
        },
        {
            "name": "Women's Casuals",
            "slug": "womens-casuals",
            "sub": [
                {"name": "Oversized Tees", "slug": "womens-tees", "icon": "shirt"},
                {"name": "Joggers & Bottoms", "slug": "joggers", "icon": "pants"},
            ]
        }
    ]

    cat_map = {}
    for parent_data in categories_data:
        p_img = create_svg(f"categories/{parent_data['slug']}.svg", parent_data['name'], "Explore Collection", bg_color="#1e293b", icon_type="box")
        parent_cat, _ = Category.objects.get_or_create(
            slug=parent_data['slug'],
            defaults={'name': parent_data['name'], 'banner_image': p_img, 'is_active': True}
        )
        cat_map[parent_data['slug']] = parent_cat

        for sub in parent_data.get('sub', []):
            sub_img = create_svg(f"categories/{sub['slug']}.svg", sub['name'], f"Under {parent_data['name']}", bg_color="#334155", icon_type=sub['icon'])
            sub_cat, _ = Category.objects.get_or_create(
                slug=sub['slug'],
                defaults={
                    'name': sub['name'],
                    'parent': parent_cat,
                    'banner_image': sub_img,
                    'is_active': True
                }
            )
            cat_map[sub['slug']] = sub_cat

    # 4. Realistic Catalog (Strictly ₹299–₹1,499 Target Range)
    products_catalog = [
        {
            "title": "Classic Crew Neck Supima Cotton T-Shirt",
            "category": "t-shirts",
            "base_price": Decimal("699.00"),
            "discount_price": Decimal("349.00"),
            "sku": "TF-TSHIRT-01",
            "stock": 25,
            "threshold": 5,
            "featured": True,
            "icon": "shirt",
            "bg": "#1e3a8a",
            "desc": "Crafted from 100% combed long-staple cotton (180 GSM), this crew-neck tee offers all-day breathability, zero color-bleed, and a tailored regular fit.",
            "variants": [
                {"size": "S", "color": "Navy Blue", "hex": "#1e3a8a", "stock": 8, "offset": Decimal("0.00")},
                {"size": "M", "color": "Navy Blue", "hex": "#1e3a8a", "stock": 10, "offset": Decimal("0.00")},
                {"size": "L", "color": "Navy Blue", "hex": "#1e3a8a", "stock": 7, "offset": Decimal("0.00")},
                {"size": "M", "color": "Jet Black", "hex": "#18181b", "stock": 12, "offset": Decimal("0.00")},
                {"size": "L", "color": "Olive Green", "hex": "#3f6212", "stock": 6, "offset": Decimal("0.00")},
            ]
        },
        {
            "title": "Minimalist Solid Heavyweight Oversized Tee",
            "category": "t-shirts",
            "base_price": Decimal("899.00"),
            "discount_price": Decimal("499.00"),
            "sku": "TF-TSHIRT-02",
            "stock": 18,
            "threshold": 4,
            "featured": True,
            "icon": "shirt",
            "bg": "#374151",
            "desc": "240 GSM French terry knit dropped-shoulder tee. Designed for a clean streetwear drape with ribbed collar retention.",
            "variants": [
                {"size": "M", "color": "Slate Grey", "hex": "#475569", "stock": 8, "offset": Decimal("0.00")},
                {"size": "L", "color": "Slate Grey", "hex": "#475569", "stock": 6, "offset": Decimal("0.00")},
                {"size": "XL", "color": "Bone White", "hex": "#f1f5f9", "stock": 4, "offset": Decimal("0.00")},
            ]
        },
        {
            "title": "Pure Linen-Cotton Mandarin Collar Casual Shirt",
            "category": "shirts",
            "base_price": Decimal("1599.00"),
            "discount_price": Decimal("899.00"),
            "sku": "TF-SHIRT-01",
            "stock": 14,
            "threshold": 3,
            "featured": True,
            "icon": "shirt",
            "bg": "#0f766e",
            "desc": "Breathable 55% French linen and 45% organic cotton blend. Pre-washed for a supple hand feel and featuring genuine wooden buttons.",
            "variants": [
                {"size": "M", "color": "Sage Green", "hex": "#0f766e", "stock": 5, "offset": Decimal("0.00")},
                {"size": "L", "color": "Sage Green", "hex": "#0f766e", "stock": 5, "offset": Decimal("0.00")},
                {"size": "M", "color": "Classic White", "hex": "#f8fafc", "stock": 4, "offset": Decimal("0.00")},
            ]
        },
        {
            "title": "Oxford Weave Button-Down Formal & Casual Shirt",
            "category": "shirts",
            "base_price": Decimal("1499.00"),
            "discount_price": Decimal("799.00"),
            "sku": "TF-SHIRT-02",
            "stock": 16,
            "threshold": 4,
            "featured": False,
            "icon": "shirt",
            "bg": "#1d4ed8",
            "desc": "Timeless Oxford weave shirt suited equally for boardroom meetings and weekend dinners. Wrinkle-resistant finish.",
            "variants": [
                {"size": "S", "color": "Sky Blue", "hex": "#38bdf8", "stock": 4, "offset": Decimal("0.00")},
                {"size": "M", "color": "Sky Blue", "hex": "#38bdf8", "stock": 6, "offset": Decimal("0.00")},
                {"size": "L", "color": "Sky Blue", "hex": "#38bdf8", "stock": 6, "offset": Decimal("0.00")},
            ]
        },
        {
            "title": "Urban Fleece Pullover Hoodie with Kangaroo Pocket",
            "category": "hoodies",
            "base_price": Decimal("1899.00"),
            "discount_price": Decimal("1099.00"),
            "sku": "TF-HOODIE-01",
            "stock": 12,
            "threshold": 3,
            "featured": True,
            "icon": "hoodie",
            "bg": "#701a75",
            "desc": "320 GSM brushed fleece inside keeps you warm through breezy evenings. Double-layered hood with metallic eyelet drawstrings.",
            "variants": [
                {"size": "M", "color": "Plum Burgundy", "hex": "#701a75", "stock": 4, "offset": Decimal("0.00")},
                {"size": "L", "color": "Plum Burgundy", "hex": "#701a75", "stock": 5, "offset": Decimal("0.00")},
                {"size": "XL", "color": "Charcoal Black", "hex": "#27272a", "stock": 3, "offset": Decimal("0.00")},
            ]
        },
        {
            "title": "All-Weather Cotton-Spandex Stretch Chino Trousers",
            "category": "trousers",
            "base_price": Decimal("1699.00"),
            "discount_price": Decimal("949.00"),
            "sku": "TF-CHINO-01",
            "stock": 20,
            "threshold": 5,
            "featured": True,
            "icon": "pants",
            "bg": "#78350f",
            "desc": "98% twill cotton with 2% elastane for 4-way micro-stretch. Tailored slim-straight fit with hidden stash pocket.",
            "variants": [
                {"size": "M", "color": "Khaki Beige", "hex": "#d97706", "stock": 7, "offset": Decimal("0.00")},
                {"size": "L", "color": "Khaki Beige", "hex": "#d97706", "stock": 8, "offset": Decimal("0.00")},
                {"size": "XL", "color": "Olive Drab", "hex": "#365314", "stock": 5, "offset": Decimal("0.00")},
            ]
        },
        {
            "title": "Slim-Tapered Washed Stretch Denim Jeans",
            "category": "jeans",
            "base_price": Decimal("2199.00"),
            "discount_price": Decimal("1299.00"),
            "sku": "TF-JEANS-01",
            "stock": 15,
            "threshold": 3,
            "featured": True,
            "icon": "pants",
            "bg": "#1e40af",
            "desc": "Authentic 12oz denim with whiskers and gentle hand-sanding distress. Reinforced brass rivets and YKK zipper fly.",
            "variants": [
                {"size": "M", "color": "Dark Indigo", "hex": "#1e3a8a", "stock": 6, "offset": Decimal("0.00")},
                {"size": "L", "color": "Dark Indigo", "hex": "#1e3a8a", "stock": 6, "offset": Decimal("0.00")},
                {"size": "XL", "color": "Faded Blue", "hex": "#60a5fa", "stock": 3, "offset": Decimal("0.00")},
            ]
        },
        {
            "title": "Budget Everyday Solid Pocket Tee (Pack Value)",
            "category": "t-shirts",
            "base_price": Decimal("499.00"),
            "discount_price": Decimal("299.00"),
            "sku": "TF-TSHIRT-03",
            "stock": 3,  # Trigger Low stock alert in Admin!
            "threshold": 5,
            "featured": False,
            "icon": "shirt",
            "bg": "#b91c1c",
            "desc": "Entry-tier basic everyday essential cotton tee priced at an unbeatable ₹299. Clean chest pocket styling.",
            "variants": [
                {"size": "S", "color": "Crimson Red", "hex": "#b91c1c", "stock": 1, "offset": Decimal("0.00")},
                {"size": "M", "color": "Crimson Red", "hex": "#b91c1c", "stock": 2, "offset": Decimal("0.00")},
            ]
        },
        {
            "title": "Relaxed French Terry Cotton Joggers",
            "category": "joggers",
            "base_price": Decimal("1399.00"),
            "discount_price": Decimal("749.00"),
            "sku": "TF-JOG-01",
            "stock": 10,
            "threshold": 3,
            "featured": True,
            "icon": "pants",
            "bg": "#334155",
            "desc": "Elasticated waistband with metal-tipped drawstrings and ribbed ankle cuffs. Ideal for workouts, lounging or errands.",
            "variants": [
                {"size": "S", "color": "Heather Grey", "hex": "#94a3b8", "stock": 3, "offset": Decimal("0.00")},
                {"size": "M", "color": "Heather Grey", "hex": "#94a3b8", "stock": 4, "offset": Decimal("0.00")},
                {"size": "L", "color": "Heather Grey", "hex": "#94a3b8", "stock": 3, "offset": Decimal("0.00")},
            ]
        },
        {
            "title": "Women Boxy Crop Boyfriend Graphic Tee",
            "category": "womens-tees",
            "base_price": Decimal("799.00"),
            "discount_price": Decimal("399.00"),
            "sku": "TF-W-TEE-01",
            "stock": 20,
            "threshold": 4,
            "featured": True,
            "icon": "shirt",
            "bg": "#db2777",
            "desc": "Contemporary boxy crop cut in bio-washed breathable jersey cotton. Effortlessly styles with high-waist denims or joggers.",
            "variants": [
                {"size": "XS", "color": "Dusty Rose", "hex": "#f472b6", "stock": 5, "offset": Decimal("0.00")},
                {"size": "S", "color": "Dusty Rose", "hex": "#f472b6", "stock": 8, "offset": Decimal("0.00")},
                {"size": "M", "color": "Dusty Rose", "hex": "#f472b6", "stock": 7, "offset": Decimal("0.00")},
            ]
        }
    ]

    for pdata in products_catalog:
        cat = cat_map.get(pdata['category'])
        prod, created = Product.objects.get_or_create(
            sku=pdata['sku'],
            defaults={
                'title': pdata['title'],
                'category': cat,
                'description': pdata['desc'],
                'base_price': pdata['base_price'],
                'discount_price': pdata['discount_price'],
                'stock_quantity': pdata['stock'],
                'low_stock_threshold': pdata['threshold'],
                'is_featured': pdata['featured'],
                'is_active': True,
                'meta_title': f"{pdata['title']} | Affordable Quality Wear",
                'meta_description': pdata['desc'][:150]
            }
        )

        # Generate SVG Product Images
        img1 = create_svg(
            f"products/{pdata['sku'].lower()}_primary.svg",
            pdata['title'],
            f"₹{pdata['discount_price']} (MRP ₹{pdata['base_price']})",
            bg_color=pdata['bg'],
            icon_type=pdata['icon']
        )
        img2 = create_svg(
            f"products/{pdata['sku'].lower()}_detail.svg",
            f"{pdata['title']} (Fabric View)",
            "100% Breathable Combed Weave",
            bg_color="#1e293b",
            icon_type="box"
        )

        ProductImage.objects.get_or_create(product=prod, image=img1, defaults={'is_primary': True, 'alt_text': pdata['title']})
        ProductImage.objects.get_or_create(product=prod, image=img2, defaults={'is_primary': False, 'alt_text': f"Detail view of {pdata['title']}"})

        # Variants
        for v in pdata['variants']:
            ProductVariant.objects.get_or_create(
                product=prod,
                size=v['size'],
                color_name=v['color'],
                defaults={
                    'color_hex': v['hex'],
                    'stock_quantity': v['stock'],
                    'additional_price': v['offset']
                }
            )

        # Reviews
        Review.objects.get_or_create(
            product=prod,
            user=customer,
            defaults={
                'rating': 5,
                'comment': f"Incredible quality for just ₹{pdata['discount_price']}! Fits true to size and fabric feels premium.",
                'is_verified_purchase': True
            }
        )

    # 5. Promo Coupons
    now = timezone.now()
    Coupon.objects.get_or_create(
        code="FIRST100",
        defaults={
            'discount_type': 'FIXED',
            'discount_value': Decimal('100.00'),
            'min_order_value': Decimal('999.00'),
            'valid_from': now - timedelta(days=1),
            'valid_until': now + timedelta(days=365),
            'usage_limit': 500,
            'is_active': True
        }
    )

    Coupon.objects.get_or_create(
        code="TREND15",
        defaults={
            'discount_type': 'PERCENTAGE',
            'discount_value': Decimal('15.00'),
            'min_order_value': Decimal('499.00'),
            'max_discount_amount': Decimal('200.00'),
            'valid_from': now - timedelta(days=1),
            'valid_until': now + timedelta(days=365),
            'usage_limit': 200,
            'is_active': True
        }
    )

    # 6. Sample Initial Placed Order
    sample_prod = Product.objects.first()
    sample_var = sample_prod.variants.first()
    order, ord_created = Order.objects.get_or_create(
        order_number="TF-SAMPLE-01",
        defaults={
            'user': customer,
            'status': 'SHIPPED',
            'payment_status': 'PAID',
            'payment_method': 'RAZORPAY',
            'razorpay_order_id': 'order_sample_mock_123',
            'razorpay_payment_id': 'pay_sample_mock_123',
            'tracking_number': 'BLUEDART-849204128',
            'shipping_carrier': 'Bluedart Express',
            'shipping_full_name': 'Rahul Sharma',
            'shipping_phone': '+91 98123 45678',
            'shipping_street': 'House 42, 5th Main, 7th Cross',
            'shipping_city': 'Bengaluru',
            'shipping_state': 'Karnataka',
            'shipping_postal_code': '560034',
            'subtotal': sample_prod.discount_price,
            'delivery_fee': Decimal('0.00'),
            'total_amount': sample_prod.discount_price,
        }
    )
    if ord_created:
        OrderItem.objects.create(
            order=order,
            product=sample_prod,
            variant=sample_var,
            product_title=sample_prod.title,
            size=sample_var.size if sample_var else 'M',
            color=sample_var.color_name if sample_var else 'Navy',
            unit_price=sample_prod.discount_price,
            quantity=1
        )

    print("🎉 Seed Data Populated Successfully!")
    print(f"📊 Categories: {Category.objects.count()}")
    print(f"👕 Products: {Product.objects.count()} (All priced between ₹299 and ₹1,299)")
    print(f"🎟️ Coupons: {Coupon.objects.count()}")
    print(f"📦 Orders: {Order.objects.count()}")

if __name__ == '__main__':
    seed()
