import { useState } from 'react';
import { Plus, Minus, Heart, Flame, Clock, Sparkles } from 'lucide-react';
import { FoodItem } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface FoodCardProps {
  key?: string | number;
  item: FoodItem;
  quantityInCart: number;
  isFavorited: boolean;
  onAddToCart: (item: FoodItem, qty?: number, note?: string) => void;
  onUpdateQty: (itemId: string, diff: number) => void;
  onToggleFavorite: (itemId: string) => void;
}

export default function FoodCard({
  item,
  quantityInCart,
  isFavorited,
  onAddToCart,
  onUpdateQty,
  onToggleFavorite,
}: FoodCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const { t, getDishName, getDishDescription, getCategoryName, getSpiceLabel } = useLanguage();

  const isVeg = item.isVegetarian ?? true;

  // Spice level indicator
  const getSpiceBadge = (level?: string) => {
    const label = getSpiceLabel(level);
    switch (level) {
      case 'Desi Teekha':
        return <span className="text-[10px] font-mono font-bold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded-sm">{label}</span>;
      case 'Spicy':
        return <span className="text-[10px] font-mono font-bold text-orange-700 bg-orange-50 border border-orange-200 px-1.5 py-0.5 rounded-sm">{label}</span>;
      case 'Medium':
        return <span className="text-[10px] font-mono font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-sm">{label}</span>;
      case 'Mild':
      default:
        return <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-sm">{label}</span>;
    }
  };

  return (
    <div
      id={`food-card-${item.id}`}
      className="group bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 hover:border-amber-400 transition-all shadow-xs hover:shadow-md flex flex-col justify-between overflow-hidden"
    >
      <div>
        {/* Food Image with Veg/Non-Veg symbol & tags */}
        <div className="w-full h-44 rounded-xl overflow-hidden mb-3.5 relative bg-stone-100 border border-stone-100">
          <img
            src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80'}
            alt={item.name}
            onLoad={() => setImageLoaded(true)}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out ${
              imageLoaded ? 'opacity-100' : 'opacity-80 blur-xs'
            }`}
            referrerPolicy="no-referrer"
          />

          {/* Veg / Non-Veg Badge */}
          <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs p-1 rounded-sm shadow-xs flex items-center gap-1.5 border border-stone-200/80">
            <div className={`w-3.5 h-3.5 border flex items-center justify-center p-0.5 rounded-xs ${isVeg ? 'border-emerald-600' : 'border-red-700'}`}>
              <div className={`w-2 h-2 rounded-full ${isVeg ? 'bg-emerald-600' : 'bg-red-700'}`} />
            </div>
            <span className={`text-[9px] font-mono font-bold uppercase tracking-wider pr-1 ${isVeg ? 'text-emerald-700' : 'text-red-700'}`}>
              {isVeg ? t.veg : t.nonVeg}
            </span>
          </div>

          {/* Bestseller Ribbon */}
          {item.bestseller && (
            <div className="absolute top-2.5 right-2.5 bg-amber-500 text-stone-950 text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded-sm shadow-xs flex items-center gap-1">
              ★ {t.bestseller}
            </div>
          )}

          {/* AI Custom badge */}
          {item.isAiGenerated && (
            <div className="absolute bottom-2 left-2 bg-gradient-to-r from-amber-600 to-yellow-600 text-white text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-sm shadow-xs flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" /> {t.aiSpecial}
            </div>
          )}
        </div>

        {/* Category & Favorite Button */}
        <div className="flex justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono tracking-wider bg-stone-100 text-stone-700 font-bold px-2 py-0.5 rounded-sm">
              {getCategoryName(item.category)}
            </span>
            {item.portionSize && (
              <span className="text-[10px] font-mono text-stone-500">
                {item.portionSize}
              </span>
            )}
          </div>

          <button
            id={`toggle-fav-${item.id}`}
            onClick={() => onToggleFavorite(item.id)}
            className="p-1.5 hover:bg-stone-50 rounded-full text-stone-400 hover:text-red-500 transition-colors cursor-pointer"
            title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={`w-4.5 h-4.5 transition-transform active:scale-125 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
          </button>
        </div>

        {/* Title & Price (Strictly single language, no mixed text) */}
        <div className="mt-2.5">
          <div className="flex justify-between items-start gap-2">
            <div>
              <h4 className="font-sans font-bold text-base text-[#1C1917] leading-snug group-hover:text-amber-800 transition-colors">
                {getDishName(item)}
              </h4>
            </div>
            <div className="text-right shrink-0">
              <span className="font-sans font-black text-base text-stone-900 block">
                ₹{item.price}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-xs text-stone-600 leading-relaxed mt-2 line-clamp-2">
            {getDishDescription(item)}
          </p>

          {/* Tags & Spice Level */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            {getSpiceBadge(item.spiceLevel)}
            {item.tags?.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[9px] font-mono text-stone-600 bg-stone-50 border border-stone-200 px-1.5 py-0.5 rounded-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Actions: Nutrition & - 1 + Add UI */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-stone-100">
        {/* Calories & Prep Time */}
        <div className="flex items-center gap-2.5 text-stone-500 text-[11px] font-mono">
          <div className="flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-600" />
            <span>{item.calories} {t.kcal}</span>
          </div>
          <span className="text-stone-300">•</span>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{item.prepTime}{t.mins}</span>
          </div>
        </div>

        {/* Quantity Controls */}
        {quantityInCart > 0 ? (
          <div
            id={`cart-qty-control-${item.id}`}
            className="flex items-center gap-1 bg-amber-50 border border-amber-300 rounded-lg p-1 shadow-xs"
          >
            <button
              id={`card-dec-btn-${item.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onUpdateQty(item.id, -1);
              }}
              className="w-7 h-7 flex items-center justify-center rounded-md bg-white hover:bg-stone-100 text-stone-800 font-bold border border-stone-200 transition-colors cursor-pointer active:scale-95"
              title="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <span
              id={`card-qty-num-${item.id}`}
              className="font-sans font-black text-xs px-2 text-stone-900 select-none min-w-[20px] text-center"
            >
              {quantityInCart}
            </span>

            <button
              id={`card-inc-btn-${item.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(item, 1);
              }}
              className="w-7 h-7 flex items-center justify-center rounded-md bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold transition-colors cursor-pointer shadow-xs active:scale-95"
              title="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            id={`add-food-btn-${item.id}`}
            onClick={() => onAddToCart(item, 1)}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-stone-950 text-xs font-sans font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{t.add}</span>
          </button>
        )}
      </div>
    </div>
  );
}
