from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils.text import slugify
import dj_database_url


# --- USER PROFILES ---
class Profile(models.Model):
    ROLE_CHOICES = [
        ("customer", "Customer"),
        ("vendor", "Vendor"),
        ("shop_admin", "Shop Admin"),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default="customer")
    shop_name = models.CharField(max_length=255, null=True, blank=True)
    bio = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"{self.user.username} - {self.role}"

# --- PRODUCT CATALOG ---
class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True, help_text="URL-friendly name", blank=True)

    class Meta:
        verbose_name_plural = "Categories"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Product(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
    ]
    MATERIAL_CHOICES = [
        ("recycled_polyester", "Recycled Polyester"),
        ("virgin_polyester", "Virgin Polyester"),
        ("cotton", "Cotton"),
        ("organic_cotton", "Organic Cotton"),
        ("conventional_cotton", "Conventional Cotton"),
        ("linen", "Linen"),
        ("hemp", "Hemp"),
        ("wool", "Wool"),
        ("nylon", "Nylon"),
        ("silk", "Silk"),
        ("recycled_cardboard", "Recycled Cardboard"),
        ("virgin_paper", "Virgin Paper"),
        ("recycled_plastic_pet", "Recycled Plastic PET"),
        ("virgin_plastic_pet", "Virgin Plastic PET"),
        ("bioplastic_pla", "Bioplastic PLA"),
        ("glass", "Glass"),
        ("aluminum_recycled", "Recycled Aluminum"),
        ("aluminum_virgin", "Virgin Aluminum"),
        ("steel", "Steel"),
        ("copper", "Copper"),
        ("lithium_ion_battery", "Lithium-ion Battery"),
        ("bamboo", "Bamboo"),
        ("cork", "Cork"),
        ("hardwood_timber", "Hardwood Timber"),
        ("concrete", "Concrete"),
    ]

    TRANSPORT_MODE_CHOICES = [
        ("air", "Air"),
        ("truck", "Truck"),
        ("sea", "Sea"),
    ]

    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    stock = models.IntegerField()
    category = models.ForeignKey('ecoShop.Category', on_delete=models.CASCADE)
    vendor = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    # Component Scores (0-100)
    carbon_footprint = models.FloatField(default=0.0)
    material_sustainability = models.FloatField(default=0.0)
    longevity = models.FloatField(default=0.0) 
    certifications = models.FloatField(default=0.0)

    # Raw Inputs for calculations
    weight = models.FloatField(default=0.0)
    material_type = models.CharField(max_length=50, choices=MATERIAL_CHOICES, default="cotton")
    transport_distance = models.FloatField(default=2.0)
    transport_mode = models.CharField(max_length=10, choices=TRANSPORT_MODE_CHOICES, default="truck")
    energy_usage = models.FloatField(default=0.0)
    grid_intensity = models.FloatField(default=0.2)
    longevity_years = models.IntegerField(default=1) # Actual years input from vendor/user

    # CO2 Result fields
    co2_baseline = models.FloatField(default=0.0)
    actual_co2 = models.FloatField(default=0.0)
    co2_saved = models.FloatField(default=0.0)

    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="pending")
    image = models.ImageField(upload_to="ecoShop/", null=True, blank=True)
    featured = models.BooleanField(default=False)


    eco_score_explanation = models.TextField(blank=True, null=True)
    greenwashing_score = models.FloatField(default=0.0)
    greenwashing_flags = models.JSONField(default=list, blank=True)
    greenwashing_explanation = models.TextField(blank=True, null=True)


    # --- EcoScore Calculation Helpers ---

    def calculate_carbon_footprint_score(self):
        """Convert actual CO2 into a 0-100 score."""
        if self.actual_co2 <= 1: return 95
        if self.actual_co2 <= 3: return 85
        if self.actual_co2 <= 7: return 70
        if self.actual_co2 <= 15: return 50
        if self.actual_co2 <= 30: return 30
        return 10

    def calculate_material_sustainability_score(self):
        """Map material types to sustainability scores."""
        material_scores = {
            "recycled_polyester": 75, "virgin_polyester": 35, "cotton": 45,
            "organic_cotton": 75, "conventional_cotton": 40, "linen": 85,
            "hemp": 90, "wool": 45, "nylon": 30, "silk": 35,
            "recycled_cardboard": 90, "virgin_paper": 50, "recycled_plastic_pet": 75,
            "virgin_plastic_pet": 35, "bioplastic_pla": 65, "glass": 60,
            "aluminum_recycled": 85, "aluminum_virgin": 25, "steel": 55,
            "copper": 50, "lithium_ion_battery": 35, "bamboo": 95,
            "cork": 95, "hardwood_timber": 70, "concrete": 40,
        }
        return material_scores.get(self.material_type, 50)

    def calculate_longevity_score(self):
        """Convert longevity years to a 0-100 score."""
        years = self.longevity_years
        if years >= 10: return 100
        if years >= 7: return 85
        if years >= 5: return 70
        if years >= 3: return 50
        if years >= 1: return 30
        return 10

    def calculate_certification_score(self):
        """Returns certification score (placeholder logic)."""
        # If certifications field is used as a count or a score directly
        return self.certifications if self.certifications > 0 else 50

    def calculate_co2_baseline(self):
        baseline_lookup = {
            "recycled": 7.0, "houseware": 25.0, "clothing": 10.0,
            "electronics": 60.0, "beauty": 8.0, "accessories": 12.0,
            "home": 25.0, "kitchen": 20.0,
        }
        category_name = self.category.name.strip().lower() if self.category else ""
        return baseline_lookup.get(category_name, 10.0)
    
    def calculate_actual_co2(self):
        material_factors = {
            "recycled_polyester": 3.0, "virgin_polyester": 12.0, "organic_cotton": 2.5,
            "conventional_cotton": 5.0, "linen": 1.5, "hemp": 1.2, "wool": 14.0,
            "nylon": 16.0, "silk": 25.0, "recycled_cardboard": 0.5, "virgin_paper": 1.2,
            "recycled_plastic_pet": 1.5, "virgin_plastic_pet": 3.5, "bioplastic_pla": 2.0,
            "glass": 1.2, "aluminum_recycled": 0.6, "aluminum_virgin": 11.5,
            "steel": 1.9, "copper": 3.8, "lithium_ion_battery": 15.0, "bamboo": 0.5,
            "cork": 0.2, "hardwood_timber": 0.8, "concrete": 0.15,
        }
        material_impact = self.weight * material_factors.get(self.material_type, 0.0)

        transport_factors = {"air": 0.50, "truck": 0.10, "sea": 0.01}
        transport_impact = (self.weight / 1000) * self.transport_distance * transport_factors.get(self.transport_mode, 0.0)

        energy_impact = self.energy_usage * self.grid_intensity
        return material_impact + transport_impact + energy_impact
    
    def calculate_co2_saved(self):
        return max(self.co2_baseline - self.actual_co2, 0.0)
    
    # --- Persistence ---

    def save(self, *args, generate_explanation: bool = True, **kwargs):
        # 1. Calculate raw CO2 values first
        self.co2_baseline = self.calculate_co2_baseline()
        self.actual_co2 = self.calculate_actual_co2()
        self.co2_saved = self.calculate_co2_saved()

        # 2. Calculate the 4 EcoScore component scores
        self.carbon_footprint = self.calculate_carbon_footprint_score()
        self.material_sustainability = self.calculate_material_sustainability_score()
        self.longevity = self.calculate_longevity_score()
        self.certifications = self.calculate_certification_score()

        # 3. Handle Explanation Generation Logic
        old_product = None
        if self.pk:
            try:
                old_product = Product.objects.get(pk=self.pk)
            except Product.DoesNotExist:
                pass

        explanation_fields = [
            "carbon_footprint", "material_sustainability", "longevity",
            "certifications", "weight", "material_type", "actual_co2"
        ]

        should_generate = not bool(self.eco_score_explanation)
        if old_product and not should_generate:
            for field in explanation_fields:
                if getattr(old_product, field) != getattr(self, field):
                    should_generate = True
                    break
        
        if not generate_explanation:
            should_generate = False

        if should_generate:
            try:
                from .services.eco_score_explainer import generate_eco_score_explanation
                new_explanation = generate_eco_score_explanation(self)
                if new_explanation:
                    self.eco_score_explanation = new_explanation
            except Exception as exc:
                print("Failed to generate eco explanation:", exc)

        # 4. Greenwashing analysis: run for new products, or when the listing copy changed.
        # Must happen before super().save() so the results are persisted.
        greenwashing_fields = ["name", "description", "material_type", "category_id"]
        should_generate_greenwashing = generate_explanation and (
            old_product is None
            or not self.greenwashing_explanation
            or any(getattr(old_product, f) != getattr(self, f) for f in greenwashing_fields)
        )

        if should_generate_greenwashing:
            try:
                from .services.greenwashing_detector import detect_greenwashing

                analysis = detect_greenwashing(self)
                self.greenwashing_score = analysis.get("score", 0.0)
                self.greenwashing_flags = analysis.get("flags", [])
                self.greenwashing_explanation = analysis.get("explanation", "")
            except Exception as exc:
                print("Failed to generate greenwashing analysis:", exc)

        super().save(*args, **kwargs)


    @property
    def eco_score(self):
        """
        Final Weighted Score: 
        Carbon(40%) + Material(30%) + Longevity(20%) + Certs(10%)
        """
        C, M, L, Cert = self.carbon_footprint, self.material_sustainability, self.longevity, self.certifications
        return round((C * 0.40) + (M * 0.30) + (L * 0.20) + (Cert * 0.10), 2)

    def __str__(self):
        return self.name

    
class SavedProduct(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="saved_ecoShop")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="saved_by")
    saved_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "product")  # Prevent duplicate saves

# --- ORDERS & SUSTAINABILITY TRACKING ---
class Order(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    full_name = models.CharField(max_length=255)
    street = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    region = models.CharField(max_length=100)
    post_code = models.CharField(max_length=20)
    country = models.CharField(max_length=100)
    delivery_option = models.CharField(max_length=50, choices=[("standard", "Standard"), ("express", "Express")])
    total_cost = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')    
    # This field is key for your Eco-Shop metrics!
    total_carbon_impact = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    def update_status_from_items(self):
        item_statuses = list(self.items.values_list('status', flat=True))
        if all(s == 'delivered' for s in item_statuses):
            self.status = 'delivered'
        elif all(s == 'cancelled' for s in item_statuses):
            self.status = 'cancelled'
        elif any(s == 'shipped' for s in item_statuses):
            self.status = 'shipped'
        elif any(s == 'processing' for s in item_statuses):
            self.status = 'processing'
        else:
            self.status = 'pending'
        self.save(update_fields=['status'])

    @property
    def total_price(self):
        # This calculates the total on the fly based on related order items
        return sum(item.product.price * item.quantity for item in self.items.all())

    def __str__(self):
        return f"Order {self.id} by {self.user.username}"

class OrderItem(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
    ]
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')  # <-- Add this line

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # After saving, update the parent order status
        self.order.update_status_from_items()

    def __str__(self):
        return f"{self.quantity} x {self.product.name}"

class Cart(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="cart")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Cart of {self.user.username}"


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.quantity} x {self.product.name} in {self.cart.user.username}'s cart"

class Review(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="reviews"
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="reviews"
    )
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="reviews"
    )
    rating = models.IntegerField(
        validators=[
            MinValueValidator(1),
            MaxValueValidator(5),
        ]
    )
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "product", "order"],
                name="unique_review_per_user_product_order"
            )
        ]
        ordering = ["-created_at"]
    def __str__(self):
        return f"{self.user.username} - {self.product.name} - {self.rating} stars"
    


