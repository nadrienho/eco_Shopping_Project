"use client";

import { useRouter } from "next/navigation";

interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: string | number;
  eco_score?: number;
  average_rating?: number;
  review_count?: number;
  co2_saved?: number;
  category_name?: string;
  image?: string | null;
}

interface ProductCardProps {
  product: Product;
  isSaved?: boolean;
  isInCart?: boolean;
  onToggleSave?: () => void;
  onToggleCart?: () => void;
}

export default function ProductCard({
  product,
  isSaved = false,
  isInCart = false,
  onToggleSave,
  onToggleCart,
}: ProductCardProps) {
  const router = useRouter();

  const handleOpenProduct = () => {
    router.push(`/dashboard/customer/browse/productDetails/${product.id}`);
  };

  return (
    <div
      onClick={handleOpenProduct}
      className="group relative p-6 bg-white rounded-lg border border-gray-200 shadow hover:shadow-lg transition block cursor-pointer"
    >
      {/* Heart Save Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleSave?.();
        }}
        className="absolute top-3 left-3 z-20 h-10 w-10 rounded-full bg-white/95 shadow-md border border-gray-200 flex items-center justify-center hover:scale-105 transition"
        aria-label={isSaved ? "Unsave product" : "Save product"}
        type="button"
      >
        <span className="text-xl">{isSaved ? "❤️" : "🤍"}</span>
      </button>

      {/* Product Image */}
      <div className="w-full h-48 bg-gray-100 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        ) : (
          <span className="text-5xl">🌿</span>
        )}
      </div>

      {/* Product Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="text-lg font-bold text-gray-900 group-hover:text-green-600 transition line-clamp-2">
          {product.name}
        </h3>


      </div>

      {/* Description */}
      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
        {product.description ||
          "Sustainable and environmentally conscious product."}
      </p>

      {/* Price and Eco Score */}
      <div className="flex justify-between items-center mb-3 gap-3">
        <span className="text-green-600 font-bold text-lg">
          £{Number(product.price).toFixed(2)}
        </span>

        <span className="text-xs bg-green-100 text-green-800 px-3 py-1 rounded-full">
          Eco Score:{" "}
          {typeof product.eco_score === "number"
            ? product.eco_score.toFixed(0)
            : "N/A"}
        </span>
      </div>

      {/* Rating and CO2 */}
      <div className="flex items-center justify-between text-sm text-gray-500 gap-3">
        <span>
          ⭐{" "}
          {typeof product.average_rating === "number"
            ? product.average_rating.toFixed(1)
            : "0.0"}{" "}
          ({product.review_count || 0})
        </span>

        <span>
          CO₂ saved:{" "}
          {typeof product.co2_saved === "number"
            ? `${product.co2_saved.toFixed(2)} kg`
            : "N/A"}
        </span>
      </div>

      {/* Cart Button */}
      {onToggleCart && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleCart();
          }}
          className={`mt-5 w-full rounded-lg py-2.5 text-sm font-semibold transition ${
            isInCart
              ? "bg-red-100 text-red-700 hover:bg-red-200"
              : "bg-green-600 text-white hover:bg-green-700"
          }`}
          type="button"
        >
          {isInCart ? "Remove from Cart" : "Add to Cart"}
        </button>
      )}
    </div>
  );
}
