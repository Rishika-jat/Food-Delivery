import { useState } from 'react';
import { ShoppingBag, X, Trash2, Plus, Minus, SlidersHorizontal, ChevronDown, ChevronUp, ChefHat, Check, CreditCard, Banknote, QrCode } from 'lucide-react';
import { CartItem, FoodItem } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  deliveryLocation: string;
  receiverName: string;
  onUpdateReceiverName: (name: string) => void;
  onUpdateQty: (itemId: string, diff: number) => void;
  onRemoveFromCart: (itemId: string) => void;
  onToggleIngredient: (itemId: string, ingredient: string) => void;
  onPlaceOrder: (paymentMethod: string, kitchenNotes: string) => void;
  isSubmittingOrder: boolean;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  deliveryLocation,
  receiverName,
  onUpdateReceiverName,
  onUpdateQty,
  onRemoveFromCart,
  onToggleIngredient,
  onPlaceOrder,
  isSubmittingOrder,
}: CartDrawerProps) {
  const { t, getDishName } = useLanguage();
  const [expandedCustomize, setExpandedCustomize] = useState<Record<string, boolean>>({});
  const [selectedPayment, setSelectedPayment] = useState<'UPI' | 'COD' | 'CARD'>('UPI');
  const [selectedDirectives, setSelectedDirectives] = useState<string[]>([]);
  const [customKitchenNote, setCustomKitchenNote] = useState('');

  const directivesList = [
    { id: 'lessSpicy', label: t.directives.lessSpicy },
    { id: 'extraSpicy', label: t.directives.extraSpicy },
    { id: 'jain', label: t.directives.jain },
    { id: 'extraChutney', label: t.directives.extraChutney },
    { id: 'packFoil', label: t.directives.packFoil },
    { id: 'mildKids', label: t.directives.mildKids },
  ];

  // Default ingredient list helper
  const getIngredients = (item: FoodItem): string[] => {
    if (item.ingredients && item.ingredients.length > 0) {
      return item.ingredients;
    }
    return ['Fresh Spices', 'Pure Desi Ghee', 'Onion', 'Garlic', 'Green Chilli', 'Coriander', 'Dairy'];
  };

  const toggleDirective = (label: string) => {
    setSelectedDirectives((prev) =>
      prev.includes(label) ? prev.filter((d) => d !== label) : [...prev, label]
    );
  };

  // Subtotal & Calculations in ₹
  const subtotal = cart.reduce((acc, curr) => acc + curr.item.price * curr.quantity, 0);
  const deliveryFee = subtotal > 499 || subtotal === 0 ? 0 : 39; // Free above ₹499
  const gstRate = 0.05; // 5% GST for restaurants in India
  const gst = Math.round(subtotal * gstRate);
  const total = subtotal + deliveryFee + gst;

  const handleConfirmOrder = () => {
    const combinedNotes = [
      ...selectedDirectives,
      customKitchenNote.trim()
    ].filter(Boolean).join(' • ');

    const paymentLabel = selectedPayment === 'UPI' 
      ? 'UPI (GPay / PhonePe / Paytm)' 
      : selectedPayment === 'COD' 
      ? 'Cash on Delivery (COD)' 
      : 'Card / NetBanking';

    onPlaceOrder(paymentLabel, combinedNotes);
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          id="cart-backdrop"
          onClick={onClose}
          className="fixed inset-0 bg-black/40 z-45 transition-opacity backdrop-blur-xs"
        />
      )}

      {/* Drawer */}
      <div
        id="shopping-cart-drawer"
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col border-l border-stone-200 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-100 text-amber-900 rounded-lg">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <span className="font-sans font-bold text-[#1C1917] text-base block leading-tight">
                {t.cartTitle}
              </span>
              <span className="text-[11px] font-mono text-stone-500">
                {cart.reduce((sum, i) => sum + i.quantity, 0)} {t.items}
              </span>
            </div>
          </div>
          <button
            id="close-cart"
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full cursor-pointer hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF9F6]">
          {cart.length === 0 ? (
            <div id="cart-empty-guidance" className="py-20 text-center space-y-3">
              <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto" />
              <h4 className="font-sans font-bold text-stone-800 text-base">{t.emptyCartTitle}</h4>
              <p className="text-xs text-stone-500 max-w-xs mx-auto leading-relaxed">
                {t.emptyCartDesc}
              </p>
            </div>
          ) : (
            cart.map((cartItem) => {
              const itemTotal = cartItem.item.price * cartItem.quantity;
              const isExpanded = !!expandedCustomize[cartItem.item.id];
              const ingredients = getIngredients(cartItem.item);
              const removedCount = (cartItem.removedIngredients || []).length;
              const isVeg = cartItem.item.isVegetarian ?? true;

              return (
                <div
                  key={cartItem.item.id}
                  id={`cart-row-${cartItem.item.id}`}
                  className="bg-white rounded-2xl p-3.5 border border-stone-200 shadow-xs flex flex-col gap-2.5"
                >
                  <div className="flex gap-3">
                    {/* Item Thumbnail */}
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-stone-100 border border-stone-200 relative">
                      <img
                        src={cartItem.item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=150&q=80'}
                        alt={cartItem.item.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className={`absolute top-1 left-1 w-3 h-3 border flex items-center justify-center p-0.5 rounded-xs bg-white/90 ${isVeg ? 'border-emerald-600' : 'border-red-700'}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-emerald-600' : 'bg-red-700'}`} />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h5 className="font-sans font-bold text-xs text-[#1C1917] truncate">
                        {getDishName(cartItem.item)}
                      </h5>
                      <p className="text-xs font-mono font-bold text-stone-900 mt-1">
                        ₹{cartItem.item.price}
                      </p>
                    </div>

                    {/* Quantity controls (- 1 +) and Delete */}
                    <div className="flex flex-col justify-between items-end shrink-0">
                      <button
                        id={`cart-remove-${cartItem.item.id}`}
                        onClick={() => onRemoveFromCart(cartItem.item.id)}
                        className="text-stone-400 hover:text-red-500 p-1 rounded-full cursor-pointer transition-colors"
                        title="Remove dish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Prominent - 1 + UI */}
                      <div className="flex items-center gap-1 bg-amber-50 border border-amber-300 rounded-lg p-0.5 mt-2">
                        <button
                          id={`cart-dec-${cartItem.item.id}`}
                          onClick={() => onUpdateQty(cartItem.item.id, -1)}
                          className="w-6 h-6 flex items-center justify-center rounded-md bg-white hover:bg-stone-100 text-stone-800 transition-all font-bold border border-stone-200 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-sans font-black text-xs px-1.5 min-w-[16px] text-center select-none text-stone-900">
                          {cartItem.quantity}
                        </span>
                        <button
                          id={`cart-inc-${cartItem.item.id}`}
                          onClick={() => onUpdateQty(cartItem.item.id, 1)}
                          className="w-6 h-6 flex items-center justify-center rounded-md bg-amber-500 hover:bg-amber-600 text-stone-950 transition-all font-bold cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-sans font-black text-xs text-stone-900 mt-1.5">
                        ₹{itemTotal}
                      </span>
                    </div>
                  </div>

                  {/* Ingredient Exclusion Customizer */}
                  <div className="pt-2 border-t border-stone-100">
                    <div className="flex items-center justify-between">
                      <button
                        id={`btn-customize-toggle-${cartItem.item.id}`}
                        onClick={() => {
                          setExpandedCustomize((prev) => ({
                            ...prev,
                            [cartItem.item.id]: !prev[cartItem.item.id],
                          }));
                        }}
                        className="text-[11px] font-sans font-bold text-amber-800 hover:text-amber-950 transition-colors flex items-center gap-1 cursor-pointer py-0.5 select-none"
                      >
                        <SlidersHorizontal className="w-3 h-3 text-amber-600" />
                        <span>{t.excludeIngredients} {removedCount > 0 ? `(${removedCount})` : ''}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3 h-3 text-stone-500" />
                        ) : (
                          <ChevronDown className="w-3 h-3 text-stone-500" />
                        )}
                      </button>

                      {removedCount > 0 && !isExpanded && (
                        <span className="text-[9px] font-mono text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded font-bold">
                          No {cartItem.removedIngredients?.join(', ')}
                        </span>
                      )}
                    </div>

                    {isExpanded && (
                      <div className="mt-2 text-stone-700 bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
                            <ChefHat className="w-3 h-3" /> {t.excludeNotice}:
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {ingredients.map((ing) => {
                            const isRemoved = (cartItem.removedIngredients || []).includes(ing);
                            return (
                              <button
                                key={ing}
                                id={`toggle-ing-${cartItem.item.id}-${ing.replace(/\s+/g, '-').toLowerCase()}`}
                                onClick={() => onToggleIngredient(cartItem.item.id, ing)}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-sans font-medium transition-all flex items-center gap-0.5 cursor-pointer border select-none ${
                                  isRemoved
                                    ? 'bg-red-50 border-red-300 text-red-700 line-through'
                                    : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                                }`}
                              >
                                {isRemoved ? '✕ ' : ''}{ing}
                              </button>
                            );
                          })}
                        </div>
                        {removedCount > 0 && (
                          <p className="text-[9px] font-mono text-red-700 font-bold mt-1.5">
                            NO {cartItem.removedIngredients?.join(', ')}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Checkout Section */}
        {cart.length > 0 && (
          <div className="p-4 border-t border-stone-200 bg-white space-y-3.5 shadow-lg overflow-y-auto max-h-[50vh]">
            {/* Delivery address display */}
            <div className="bg-stone-50 rounded-xl p-2.5 border border-stone-200 text-xs">
              <span className="text-[10px] font-mono text-stone-500 uppercase tracking-wider block font-bold">
                {t.deliveryDestination}
              </span>
              <p className="font-semibold text-stone-900 truncate mt-0.5">
                {deliveryLocation}
              </p>
            </div>

            {/* Recipient Name Input */}
            <div>
              <label htmlFor="receiver-name-input" className="block text-[10px] font-mono text-stone-500 uppercase font-bold">
                {t.recipientName}
              </label>
              <input
                id="receiver-name-input"
                type="text"
                value={receiverName}
                onChange={(e) => onUpdateReceiverName(e.target.value)}
                placeholder={t.recipientNamePlaceholder}
                className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 mt-1"
              />
            </div>

            {/* Kitchen Directives */}
            <div>
              <span className="block text-[10px] font-mono text-stone-500 uppercase font-bold mb-1.5">
                {t.kitchenDirectives}
              </span>
              <div className="flex flex-wrap gap-1">
                {directivesList.map((dir) => {
                  const isSelected = selectedDirectives.includes(dir.label);
                  return (
                    <button
                      key={dir.id}
                      type="button"
                      onClick={() => toggleDirective(dir.label)}
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-md border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500 border-amber-600 text-stone-950 font-bold'
                          : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      {isSelected ? '✓ ' : '+ '}{dir.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <span className="block text-[10px] font-mono text-stone-500 uppercase font-bold mb-1.5">
                {t.paymentMethod}
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPayment('UPI')}
                  className={`p-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                    selectedPayment === 'UPI'
                      ? 'border-amber-500 bg-amber-50 text-amber-900 font-bold'
                      : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  <QrCode className="w-4 h-4 text-amber-700" />
                  <span className="text-[10px] font-medium truncate max-w-full">UPI / QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPayment('COD')}
                  className={`p-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                    selectedPayment === 'COD'
                      ? 'border-amber-500 bg-amber-50 text-amber-900 font-bold'
                      : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  <Banknote className="w-4 h-4 text-emerald-700" />
                  <span className="text-[10px] font-medium truncate max-w-full">Cash (COD)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPayment('CARD')}
                  className={`p-2 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                    selectedPayment === 'CARD'
                      ? 'border-amber-500 bg-amber-50 text-amber-900 font-bold'
                      : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-stone-700" />
                  <span className="text-[10px] font-medium truncate max-w-full">Card</span>
                </button>
              </div>
            </div>

            {/* Bill Summary in ₹ */}
            <div className="space-y-1.5 text-xs pt-2 border-t border-stone-100">
              <div className="flex justify-between text-stone-600">
                <span>{t.subtotal}</span>
                <span className="font-mono text-stone-900 font-bold">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>{t.taxes}</span>
                <span className="font-mono text-stone-900">₹{gst}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>{t.deliveryFee}</span>
                <span className="font-mono">
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-700 font-bold">{t.free}</span>
                  ) : (
                    <span className="text-stone-900">₹{deliveryFee}</span>
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold pt-2 border-t border-dashed border-stone-300">
                <span className="text-[#1C1917]">{t.totalPayable}</span>
                <span className="font-mono text-amber-900 text-lg font-black">₹{total}</span>
              </div>
            </div>

            {/* Place Order CTA */}
            <button
              id="cart-checkout-btn"
              onClick={handleConfirmOrder}
              disabled={isSubmittingOrder}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 active:scale-98 text-stone-950 font-sans font-black text-xs tracking-wider uppercase rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isSubmittingOrder ? t.placingOrder : `${t.placeOrderBtn} • ₹${total}`}</span>
            </button>
          </div>
        )}
      </div>
    </>
  );
}
