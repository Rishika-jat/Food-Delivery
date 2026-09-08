import { Heart, Utensils, ArrowRight } from 'lucide-react';
import { FoodItem } from '../types';
import FoodCard from './FoodCard';
import { useLanguage } from '../i18n/LanguageContext';

interface WishlistViewProps {
  favoriteItems: FoodItem[];
  cartQuantities: Record<string, number>;
  onAddToCart: (item: FoodItem, qty?: number) => void;
  onUpdateQty: (itemId: string, diff: number) => void;
  onToggleFavorite: (itemId: string) => void;
  onExploreMenu: () => void;
}

export default function WishlistView({
  favoriteItems,
  cartQuantities,
  onAddToCart,
  onUpdateQty,
  onToggleFavorite,
  onExploreMenu,
}: WishlistViewProps) {
  const { t } = useLanguage();

  return (
    <div id="wishlist-container" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-stone-200 gap-2">
        <div>
          <h3 className="font-sans font-black text-xl text-[#1C1917] flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500 fill-red-500" />
            <span>{t.wishlistTitle}</span>
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            {t.wishlistSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono bg-stone-100 text-stone-800 px-3 py-1 rounded-full font-bold border border-stone-200">
            {favoriteItems.length} {t.savedDishes}
          </span>
          {favoriteItems.length > 0 && (
            <button
              id="wishlist-add-all-btn"
              onClick={() => {
                favoriteItems.forEach((item) => onAddToCart(item, 1));
              }}
              className="text-xs font-sans font-bold px-3 py-1.5 bg-[#1C1917] hover:bg-stone-800 text-white rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              {t.addAllToCart}
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {favoriteItems.length === 0 ? (
        <div id="empty-wishlist-indicator" className="py-16 text-center bg-white rounded-3xl border border-stone-200 p-8 max-w-lg mx-auto shadow-xs">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto text-red-500 mb-4 animate-bounce">
            <Heart className="w-8 h-8" />
          </div>
          <h4 className="font-sans font-bold text-stone-900 text-base">{t.emptyWishlistTitle}</h4>
          <p className="text-xs text-stone-500 mt-2 leading-relaxed">
            {t.emptyWishlistDesc}
          </p>
          <button
            id="explore-menu-from-wishlist"
            onClick={onExploreMenu}
            className="mt-6 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-stone-950 rounded-xl text-xs font-sans font-bold transition-all cursor-pointer shadow-xs flex items-center gap-1.5 mx-auto"
          >
            <Utensils className="w-4 h-4" />
            <span>{t.exploreMenu}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div id="wishlist-items-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favoriteItems.map((item) => (
            <FoodCard
              key={item.id}
              item={item}
              quantityInCart={cartQuantities[item.id] || 0}
              isFavorited={true}
              onAddToCart={onAddToCart}
              onUpdateQty={onUpdateQty}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
