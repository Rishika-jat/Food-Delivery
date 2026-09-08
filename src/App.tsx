import { useState, useEffect, FormEvent } from 'react';
import { 
  ShoppingBag, 
  Sparkles, 
  MapPin, 
  Utensils, 
  ChefHat, 
  Heart, 
  MessageSquare,
  Compass,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  History,
  ArrowRight,
  SlidersHorizontal,
  Flame,
  Plus
} from 'lucide-react';
import { FoodItem, CartItem, Order, OrderStatus, OrderStatusStep } from './types';
import { GOURMET_MENU } from './menuData';
import FoodCard from './components/FoodCard';
import WishlistView from './components/WishlistView';
import OrderHistoryView from './components/OrderHistoryView';
import OrderTracker from './components/OrderTracker';
import CartDrawer from './components/CartDrawer';
import CravebotChat from './components/CravebotChat';
import { useLanguage, LanguageSwitch } from './i18n/LanguageContext';

const INDIAN_CITIES = [
  'Indiranagar, 100ft Road, Bengaluru',
  'Connaught Place, Central Delhi',
  'Bandra West, Hill Road, Mumbai',
  'Banjara Hills, Road No. 12, Hyderabad',
  'Koregaon Park, Lane 7, Pune'
];

export default function App() {
  const { language, t, getDishName, getDishDescription } = useLanguage();

  // Menu and Cart States
  const [menu, setMenu] = useState<FoodItem[]>(() => GOURMET_MENU);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [pureVegOnly, setPureVegOnly] = useState<boolean>(false);
  
  // Navigation Tabs: Menu, Meal Planner, Recipe Atelier, Wishlist, Order History
  const [activeTab, setActiveTab] = useState<'menu' | 'planner' | 'atelier' | 'wishlist' | 'history'>('menu');
  const [cartOpen, setCartOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Record<string, boolean>>({});

  // Location & Geolocation
  const [deliveryLocation, setDeliveryLocation] = useState<string>('Indiranagar, 100ft Road, Bengaluru');
  const [isLocating, setIsLocating] = useState(false);

  // AI Meal Planner States
  const [diet, setDiet] = useState<string>('Pure Vegetarian (शाकाहारी)');
  const [calories, setCalories] = useState<number>(750);
  const [mood, setMood] = useState<string>('Comforting Ghar Jaisa Khana');
  const [allergies, setAllergies] = useState<string>('');
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [plannerResults, setPlannerResults] = useState<any[]>([]);

  // AI Recipe Atelier States
  const [atelierIngredients, setAtelierIngredients] = useState<string>('Fresh Malai Paneer, bell peppers, kasuri methi, desi ghee, tomato puree');
  const [atelierStyle, setAtelierStyle] = useState<string>('Royal Awadhi Dum Handi');
  const [atelierConstraint, setAtelierConstraint] = useState<string>('Mild spice, no refined flour');
  const [atelierLoading, setAtelierLoading] = useState(false);
  const [atelierError, setAtelierError] = useState<string | null>(null);
  const [atelierRecipe, setAtelierRecipe] = useState<any | null>(null);

  // Order Tracking States
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [orderTrackingStep, setOrderTrackingStep] = useState<number>(0);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [receiverName, setReceiverName] = useState('Rahul Sharma');
  const [pastOrders, setPastOrders] = useState<Order[]>(() => {
    try {
      const stored = localStorage.getItem('dawat_rasoi_past_orders');
      if (stored) return JSON.parse(stored);
      // Pre-seed an authentic past order so users immediately see their order history!
      return [
        {
          id: 'DAWAT-729415',
          items: [
            {
              item: GOURMET_MENU[0], // Hyderabadi Dum Chicken Biryani
              quantity: 1,
              notes: 'Extra Mirchi ka Salan, please pack tightly'
            },
            {
              item: GOURMET_MENU[4], // Desi Ghee Jeera Rice & Yellow Dal Tadka
              quantity: 1,
              notes: 'Double ghee tadka'
            }
          ],
          status: 'delivered',
          statusHistory: [
            { status: 'received', label: 'Order Confirmed', timestamp: 'Yesterday, 8:15 PM', completed: true },
            { status: 'preparing', label: 'Dum Simmering in Handi', timestamp: 'Yesterday, 8:25 PM', completed: true },
            { status: 'dispatched', label: 'Rider En Route', timestamp: 'Yesterday, 8:40 PM', completed: true },
            { status: 'delivered', label: 'Delivered & Relished', timestamp: 'Yesterday, 8:58 PM', completed: true }
          ],
          subtotal: 568,
          deliveryFee: 0,
          tax: 28,
          total: 596,
          timestamp: 'Yesterday, 8:15 PM',
          estimatedDeliveryTime: 0,
          deliveryAddress: 'Flat 402, Signature Residency, 100ft Road, Indiranagar, Bengaluru',
          receiverName: 'Rahul Sharma',
          paymentMethod: 'UPI (GPay Secured)'
        }
      ];
    } catch (e) {
      return [];
    }
  });

  // Notification Alert
  const [alert, setAlert] = useState<{ type: 'success' | 'danger' | 'info'; message: string } | null>(null);

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  const triggerAlert = (type: 'success' | 'danger' | 'info', message: string) => {
    setAlert({ type, message });
  };

  // Browser Geolocation
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      triggerAlert('danger', 'Your browser does not support Geolocation.');
      return;
    }
    setIsLocating(true);
    triggerAlert('info', 'Contacting GPS satellites for accurate delivery address in India...');
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const { latitude, longitude } = position.coords;
        const customAddr = `GPS Pinpoint (${latitude.toFixed(3)}°N, ${longitude.toFixed(3)}°E), Bengaluru, Karnataka`;
        setDeliveryLocation(customAddr);
        triggerAlert('success', `Location verified: ${customAddr}`);
      },
      () => {
        setIsLocating(false);
        setDeliveryLocation(INDIAN_CITIES[0]);
        triggerAlert('info', 'Defaulted to Indiranagar, Bengaluru.');
      },
      { timeout: 7000 }
    );
  };

  // Cart operations
  const handleAddToCart = (item: FoodItem, qty: number = 1, note?: string) => {
    setCart((prevCart) => {
      const idx = prevCart.findIndex((x) => x.item.id === item.id);
      if (idx > -1) {
        const updated = [...prevCart];
        updated[idx] = {
          ...updated[idx],
          quantity: updated[idx].quantity + qty,
          notes: note || updated[idx].notes,
        };
        return updated;
      }
      return [...prevCart, { item, quantity: qty, notes: note }];
    });
    triggerAlert('success', `Added "${item.name}" (₹${item.price}) to your Thali.`);
  };

  const handleUpdateQty = (itemId: string, diff: number) => {
    setCart((prevCart) => {
      return prevCart
        .map((x) => {
          if (x.item.id === itemId) {
            const newQty = x.quantity + diff;
            return { ...x, quantity: newQty };
          }
          return x;
        })
        .filter((x) => x.quantity > 0);
    });
  };

  const handleRemoveFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((x) => x.item.id !== itemId));
    triggerAlert('info', 'Dish removed from your cart.');
  };

  const handleToggleIngredient = (itemId: string, ingredient: string) => {
    setCart((prevCart) => {
      return prevCart.map((x) => {
        if (x.item.id === itemId) {
          const removed = x.removedIngredients || [];
          const isRemoved = removed.includes(ingredient);
          const newRemoved = isRemoved
            ? removed.filter((i) => i !== ingredient)
            : [...removed, ingredient];
          return { ...x, removedIngredients: newRemoved };
        }
        return x;
      });
    });
  };

  const handleToggleFavorite = (itemId: string) => {
    setFavoriteIds((prev) => {
      const nextVal = !prev[itemId];
      if (nextVal) {
        triggerAlert('success', 'Added to your Gourmet Wishlist (पसंदीदा)!');
      } else {
        triggerAlert('info', 'Removed from Wishlist.');
      }
      return { ...prev, [itemId]: nextVal };
    });
  };

  // Reorder an entire past order
  const handleReorder = (pastOrder: Order) => {
    pastOrder.items.forEach((cartItem) => {
      setCart((prevCart) => {
        const idx = prevCart.findIndex((x) => x.item.id === cartItem.item.id);
        if (idx > -1) {
          const updated = [...prevCart];
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + cartItem.quantity,
            notes: cartItem.notes || updated[idx].notes,
            removedIngredients: cartItem.removedIngredients || updated[idx].removedIngredients,
          };
          return updated;
        }
        return [...prevCart, {
          item: cartItem.item,
          quantity: cartItem.quantity,
          notes: cartItem.notes,
          removedIngredients: cartItem.removedIngredients
        }];
      });
    });
    triggerAlert('success', `Reordered! ${pastOrder.items.length} items from Order #${pastOrder.id} loaded into your Thali.`);
    setCartOpen(true);
  };

  // Place Order execution
  const handlePlaceOrder = (paymentMethod: string, kitchenNotes: string) => {
    if (cart.length === 0) {
      triggerAlert('danger', 'Your food thali is empty!');
      return;
    }

    setIsSubmittingOrder(true);
    triggerAlert('info', 'Relaying order to kitchen & assigning nearest express delivery pilot...');

    const subtotal = cart.reduce((acc, curr) => acc + curr.item.price * curr.quantity, 0);
    const deliveryFee = subtotal > 499 ? 0 : 39;
    const gst = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + gst;

    setTimeout(() => {
      const orderId = `DAWAT-${Math.floor(Math.random() * 900000) + 100000}`;
      const statuses: OrderStatusStep[] = [
        { status: 'received', label: 'Order Confirmed at Rasoi', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), completed: true },
        { status: 'preparing', label: 'Simmering with Desi Ghee in Handi', timestamp: '--:--', completed: false },
        { status: 'dispatched', label: 'Rider Vikram Singh En Route', timestamp: '--:--', completed: false },
        { status: 'delivered', label: 'Delivered & Relished', timestamp: '--:--', completed: false },
      ];

      const newOrder: Order = {
        id: orderId,
        items: [...cart],
        status: 'received',
        statusHistory: statuses,
        subtotal,
        deliveryFee,
        tax: gst,
        total,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        estimatedDeliveryTime: 25,
        deliveryAddress: deliveryLocation,
        receiverName: receiverName || 'Valued Foodie',
        paymentMethod: paymentMethod || 'UPI (Secured)',
      };

      setCurrentOrder(newOrder);
      setPastOrders((prev) => {
        const updated = [newOrder, ...prev];
        try {
          localStorage.setItem('dawat_rasoi_past_orders', JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });

      setCart([]);
      setCartOpen(false);
      setOrderTrackingStep(0);
      setIsSubmittingOrder(false);
      triggerAlert('success', `Order #${orderId} confirmed! Our Bawarchis have started preparing.`);
    }, 1200);
  };

  // Live order progress simulator
  useEffect(() => {
    if (!currentOrder || currentOrder.status === 'delivered') return;

    const interval = setInterval(() => {
      setOrderTrackingStep((prevStep) => {
        if (prevStep >= 3) {
          clearInterval(interval);
          return 3;
        }
        const nextStep = prevStep + 1;

        setCurrentOrder((oldOrder) => {
          if (!oldOrder) return null;
          const updatedHistory = [...oldOrder.statusHistory];
          updatedHistory[nextStep] = {
            ...updatedHistory[nextStep],
            completed: true,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };

          let nextStatus: OrderStatus = 'received';
          if (nextStep === 1) nextStatus = 'preparing';
          if (nextStep === 2) nextStatus = 'dispatched';
          if (nextStep === 3) nextStatus = 'delivered';

          const updatedOrder: Order = {
            ...oldOrder,
            status: nextStatus,
            statusHistory: updatedHistory,
            estimatedDeliveryTime: Math.max(0, oldOrder.estimatedDeliveryTime - 8),
          };

          // Update in past orders
          setPastOrders((prev) => {
            const index = prev.findIndex((o) => o.id === oldOrder.id);
            if (index > -1) {
              const u = [...prev];
              u[index] = updatedOrder;
              try {
                localStorage.setItem('dawat_rasoi_past_orders', JSON.stringify(u));
              } catch (e) {}
              return u;
            }
            return prev;
          });

          return updatedOrder;
        });

        const messages = [
          'Order confirmed by Bawarchis at Dawat Rasoi.',
          'Dum handi simmering with fragrant saffron & pure cow ghee.',
          'Express Pilot Vikram Singh has departed with insulated hot-case.',
          'Feast delivered to your doorstep! Shahi Dawat ka anand lein.'
        ];
        triggerAlert('success', messages[nextStep]);

        return nextStep;
      });
    }, 12000);

    return () => clearInterval(interval);
  }, [currentOrder?.id]);

  // AI Meal Planner API Dispatcher (Real Call to Grok/Gemini Backend - No Netlify offline mock jugaad!)
  const handleGeneratePlan = async (e: FormEvent) => {
    e.preventDefault();
    setPlanLoading(true);
    setPlanError(null);
    setPlannerResults([]);

    try {
      const response = await fetch('/api/gemini/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          diet,
          calories,
          mood,
          allergies: allergies ? allergies.split(',').map((s) => s.trim()).filter(Boolean) : [],
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => null);
        throw new Error(errJson?.error || `Server responded with status ${response.status}`);
      }

      const data = await response.json();
      if (data.recommendations && data.recommendations.length > 0) {
        setPlannerResults(data.recommendations);
        triggerAlert('success', 'Ustaad Bawarchi curated your royal meal plan!');
      } else {
        throw new Error('No dishes returned for these metrics. Please adjust your criteria.');
      }
    } catch (err: any) {
      console.error('AI Meal Plan API Error:', err);
      setPlanError(
        `Ustaad Bawarchi AI requires an active API key. Please configure GROK_API_KEY (or GEMINI_API_KEY) in your Render environment variables or AI Studio settings. (Error: ${err.message})`
      );
      triggerAlert('danger', 'Could not connect to Bawarchi AI. Please check your API key.');
    } finally {
      setPlanLoading(false);
    }
  };

  // AI Recipe Atelier Generator (Real Call to Grok/Gemini Backend - No Netlify offline mock jugaad!)
  const handleInventRecipe = async (e: FormEvent) => {
    e.preventDefault();
    if (!atelierIngredients.trim()) {
      triggerAlert('danger', 'Please enter at least one seed ingredient.');
      return;
    }
    setAtelierLoading(true);
    setAtelierError(null);
    setAtelierRecipe(null);

    try {
      const response = await fetch('/api/gemini/recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredients: atelierIngredients,
          cookingStyle: atelierStyle,
          dietaryLimit: atelierConstraint,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => null);
        throw new Error(errJson?.error || `Server responded with status ${response.status}`);
      }

      const data = await response.json();
      setAtelierRecipe(data);
      triggerAlert('success', `Masterpiece formulated: "${data.recipeName}"`);
    } catch (err: any) {
      console.error('Chef Atelier API Error:', err);
      setAtelierError(
        `Chef Atelier could not generate recipe. Please verify GROK_API_KEY (or GEMINI_API_KEY) in your Render environment variables or AI Studio settings. (Error: ${err.message})`
      );
      triggerAlert('danger', 'Recipe formulation failed. Check AI API key.');
    } finally {
      setAtelierLoading(false);
    }
  };

  // Add AI generated custom dish to cart
  const handleAddAiPlanToCart = (item: any) => {
    const food: FoodItem = {
      id: item.id || `ai-plan-${Date.now()}`,
      name: item.name,
      hindiName: item.hindiName || 'बावर्ची स्पेशल',
      price: Number(item.price) || 299,
      description: item.description,
      category: 'AI Custom',
      calories: Number(item.calories) || 600,
      rating: 4.95,
      prepTime: Number(item.prepTime) || 18,
      tags: item.tags || ['Bawarchi Plan', 'Custom Rasoi'],
      ingredients: item.ingredients || ['Fresh Spices', 'Pure Desi Ghee', 'Special Seasoning'],
      isAiGenerated: true,
      isVegetarian: true,
      portionSize: 'Serves 1-2',
      spiceLevel: 'Medium'
    };
    handleAddToCart(food);
  };

  // Add Atelier Custom dish to cart
  const handleAddAtelierToCart = () => {
    if (!atelierRecipe) return;
    const food: FoodItem = {
      id: `ai-atelier-${Date.now()}`,
      name: atelierRecipe.recipeName,
      hindiName: atelierRecipe.hindiName || 'कस्टम हांडी रेसिपी',
      price: Number(atelierRecipe.price) || 329,
      description: atelierRecipe.description,
      category: 'AI Custom',
      calories: Number(atelierRecipe.calories) || 580,
      rating: 5.0,
      prepTime: Number(atelierRecipe.prepTime) || 20,
      tags: atelierRecipe.tags || ['Atelier Handi', 'Custom Desi'],
      ingredients: atelierRecipe.ingredients || (atelierIngredients ? atelierIngredients.split(',').map((x: string) => x.trim()) : ['Desi Ghee', 'Authentic Spices']),
      isAiGenerated: true,
      isVegetarian: true,
      portionSize: 'Handi Special',
      spiceLevel: 'Medium'
    };
    handleAddToCart(food, 1, `Secret Tip Applied: ${atelierRecipe.secretChefTip?.substring(0, 60)}...`);
  };

  // Filter Categories
  const categories = [
    'All',
    'Biryani & Rice',
    'Curries & Dal',
    'Tandoor & Starters',
    'Street Food & Chaat',
    'Desi Pizzas & Burgers',
    'Indian Breads',
    'Mithai & Desserts',
    'Beverages',
    'AI Custom'
  ];

  // Menu Filtering
  const filteredMenu = menu.filter((item) => {
    if (pureVegOnly && item.isVegetarian === false) return false;
    if (selectedCategory === 'All') return true;
    return item.category === selectedCategory;
  });

  // Favorite Items List
  const favoriteItems = menu.filter((item) => favoriteIds[item.id]);

  // Cart Quantities Map
  const cartQuantities = cart.reduce((acc, curr) => {
    acc[curr.item.id] = curr.quantity;
    return acc;
  }, {} as Record<string, number>);

  const cartTotalAmount = cart.reduce((acc, curr) => acc + curr.item.price * curr.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917] font-sans antialiased selection:bg-amber-200 selection:text-amber-900 pb-20">
      
      {/* Alert Banner */}
      {alert && (
        <div
          id="system-notification"
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-55 max-w-md w-11/12 p-4 rounded-2xl shadow-xl border flex items-start gap-3 transition-all ${
            alert.type === 'success'
              ? 'bg-[#ECFDF5] border-emerald-300 text-[#065F46]'
              : alert.type === 'danger'
              ? 'bg-[#FEF2F2] border-red-300 text-[#991B1B]'
              : 'bg-[#FFFBEB] border-amber-300 text-[#92400E]'
          }`}
        >
          {alert.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : alert.type === 'danger' ? (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          ) : (
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 text-xs font-semibold leading-relaxed">
            {alert.message}
          </div>
          <button
            id="dismiss-alert-btn"
            onClick={() => setAlert(null)}
            className="text-stone-400 hover:text-stone-700 p-0.5 rounded-full"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner Accent */}
      <div className="h-1.5 bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-700" />

      {/* Header Bar */}
      <header id="primary-header" className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-2">
          
          {/* Brand Logo & Authentic Indian Identity */}
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 bg-gradient-to-br from-[#1C1917] to-stone-800 rounded-xl flex items-center justify-center text-amber-500 shadow-md border border-amber-500/20">
              <ChefHat className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-sans font-black tracking-tight text-xl text-[#1C1917]">
                  {t.appName}
                </span>
                <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.5 rounded-sm uppercase">
                  {language === 'hi' ? 'शाही रसोई' : 'Gourmet Kitchen'}
                </span>
              </div>
              <p className="text-[11px] font-semibold text-stone-500 tracking-wide">
                {t.appTagline}
              </p>
            </div>
          </div>

          {/* Delivery Location Selector with Indian Presets */}
          <div className="hidden lg:flex items-center gap-2 bg-stone-50 border border-stone-200 px-3.5 py-1.5 rounded-xl text-stone-700">
            <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
            <div>
              <span className="text-[9px] font-mono text-stone-500 uppercase tracking-wider block font-bold">
                {t.deliveringTo}
              </span>
              <select
                id="city-selector"
                value={deliveryLocation}
                onChange={(e) => setDeliveryLocation(e.target.value)}
                className="text-xs font-bold text-stone-900 bg-transparent border-none focus:outline-hidden cursor-pointer"
              >
                {INDIAN_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <button
              id="gps-location-btn"
              onClick={handleGetLocation}
              className="p-1 hover:bg-stone-200 text-stone-600 rounded-lg transition-colors cursor-pointer"
              title={t.useGps}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin text-amber-600' : ''}`} />
            </button>
          </div>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher */}
            <LanguageSwitch />

            {/* Ustaad Bawarchi Concierge Button */}
            <button
              id="trigger-chat-btn"
              onClick={() => setChatOpen(true)}
              className="p-2.5 bg-stone-100 hover:bg-amber-50 border border-stone-200 hover:border-amber-300 text-stone-800 rounded-xl transition-all cursor-pointer flex items-center gap-2"
            >
              <MessageSquare className="w-4.5 h-4.5 text-amber-700" />
              <span className="text-xs font-bold text-stone-900 hidden md:inline">
                {t.askChef}
              </span>
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            </button>

            {/* Wishlist Header Trigger */}
            <button
              id="header-wishlist-btn"
              onClick={() => setActiveTab('wishlist')}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'wishlist'
                  ? 'bg-red-50 border-red-300 text-red-700'
                  : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
              title={t.navWishlist}
            >
              <Heart className={`w-4.5 h-4.5 ${favoriteItems.length > 0 ? 'text-red-500 fill-red-500' : 'text-stone-500'}`} />
              {favoriteItems.length > 0 && (
                <span className="font-mono text-xs font-bold text-red-600">
                  {favoriteItems.length}
                </span>
              )}
            </button>

            {/* Cart Header Trigger */}
            <button
              id="trigger-cart-btn"
              onClick={() => setCartOpen(true)}
              className="p-2.5 bg-[#1C1917] hover:bg-stone-800 active:scale-95 text-white rounded-xl transition-all cursor-pointer flex items-center gap-2.5 shadow-md relative"
            >
              <ShoppingBag className="w-4.5 h-4.5 text-amber-400" />
              <div className="text-left hidden sm:block">
                <span className="text-[9px] font-mono text-stone-400 uppercase tracking-wider block">{t.thali}</span>
                <span className="text-xs font-bold leading-none">₹{cartTotalAmount}</span>
              </div>
              {cart.length > 0 && (
                <span className="bg-amber-500 text-stone-950 text-[11px] font-black h-5 w-5 rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                  {cart.reduce((ac, c) => ac + c.quantity, 0)}
                </span>
              )}
            </button>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">

        {/* Hero Section */}
        <div
          id="welcome-hero"
          className="bg-gradient-to-r from-[#1C1917] via-stone-900 to-[#2A1D15] rounded-3xl p-6 sm:p-10 text-white relative overflow-hidden mb-8 shadow-xl border border-stone-800 flex flex-col lg:flex-row items-center justify-between gap-8"
        >
          <div className="relative z-10 max-w-xl flex-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-mono mb-4">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.heroBadge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-sans font-black tracking-tight leading-tight text-[#FAFAF9]">
              {t.heroTitle}
            </h1>

            <p className="text-sm sm:text-base text-stone-300 mt-4 leading-relaxed">
              {t.heroSubtitle}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                id="hero-planner-tab-btn"
                onClick={() => setActiveTab('planner')}
                className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-sans font-black flex items-center gap-2 transition-all shadow-md cursor-pointer"
              >
                <span>{t.heroBtnPlan}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                id="hero-atelier-tab-btn"
                onClick={() => setActiveTab('atelier')}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-[#FAFAF9] border border-white/20 text-xs font-sans font-bold flex items-center gap-2 transition-all cursor-pointer"
              >
                <ChefHat className="w-4.5 h-4.5 text-amber-400" />
                <span>{t.heroBtnAtelier}</span>
              </button>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative z-10 w-full lg:w-[420px] h-[250px] lg:h-[280px] rounded-2xl overflow-hidden border border-amber-500/30 shadow-2xl shrink-0">
            <img
              src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80"
              alt="Royal Awadhi Dum Biryani"
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 flex justify-between items-end">
              <div>
                <p className="text-[10px] font-mono text-amber-400 uppercase tracking-widest font-bold">
                  {t.aiSpecial}
                </p>
                <p className="text-xs font-bold text-white mt-0.5">
                  Hyderabadi Saffron Basmati Biryani • ₹349
                </p>
              </div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500 text-stone-950 px-2 py-0.5 rounded-sm">
                {t.bestseller}
              </span>
            </div>
          </div>
        </div>

        {/* Real-time Order Tracking Status Pane */}
        {currentOrder && (
          <OrderTracker
            currentOrder={currentOrder}
            orderTrackingStep={orderTrackingStep}
            onClose={() => setCurrentOrder(null)}
          />
        )}

        {/* Tabbed Navigation Bar */}
        <div
          id="tab-controls"
          className="flex items-center border-b border-stone-200 pb-2 gap-2 overflow-x-auto whitespace-nowrap mb-6 [&::-webkit-scrollbar]:hidden"
        >
          <button
            id="tab-btn-menu"
            onClick={() => setActiveTab('menu')}
            className={`px-4 sm:px-5 py-2.5 font-sans text-xs font-bold tracking-tight rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'menu'
                ? 'bg-[#1C1917] text-white shadow-sm'
                : 'text-stone-600 hover:text-[#1C1917] hover:bg-stone-100'
            }`}
          >
            <Utensils className="w-4 h-4 text-amber-500" />
            <span>{t.navMenu}</span>
          </button>

          <button
            id="tab-btn-planner"
            onClick={() => setActiveTab('planner')}
            className={`px-4 sm:px-5 py-2.5 font-sans text-xs font-bold tracking-tight rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'planner'
                ? 'bg-[#1C1917] text-white shadow-sm'
                : 'text-stone-600 hover:text-[#1C1917] hover:bg-stone-100'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>{t.navPlanner}</span>
          </button>

          <button
            id="tab-btn-atelier"
            onClick={() => setActiveTab('atelier')}
            className={`px-4 sm:px-5 py-2.5 font-sans text-xs font-bold tracking-tight rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'atelier'
                ? 'bg-[#1C1917] text-white shadow-sm'
                : 'text-stone-600 hover:text-[#1C1917] hover:bg-stone-100'
            }`}
          >
            <ChefHat className="w-4 h-4 text-amber-500" />
            <span>{t.navAtelier}</span>
          </button>

          {/* Wishlist Tab */}
          <button
            id="tab-btn-wishlist"
            onClick={() => setActiveTab('wishlist')}
            className={`px-4 sm:px-5 py-2.5 font-sans text-xs font-bold tracking-tight rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'wishlist'
                ? 'bg-[#1C1917] text-white shadow-sm'
                : 'text-stone-600 hover:text-[#1C1917] hover:bg-stone-100'
            }`}
          >
            <Heart className={`w-4 h-4 ${favoriteItems.length > 0 ? 'text-red-500 fill-red-500' : 'text-stone-500'}`} />
            <span>{t.navWishlist}</span>
            {favoriteItems.length > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-sans font-black px-1.5 py-0.2 rounded-full min-w-[16px] text-center">
                {favoriteItems.length}
              </span>
            )}
          </button>

          {/* Order History Tab */}
          <button
            id="tab-btn-history"
            onClick={() => setActiveTab('history')}
            className={`px-4 sm:px-5 py-2.5 font-sans text-xs font-bold tracking-tight rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'history'
                ? 'bg-[#1C1917] text-white shadow-sm'
                : 'text-stone-600 hover:text-[#1C1917] hover:bg-stone-100'
            }`}
          >
            <History className="w-4 h-4 text-amber-500" />
            <span>{t.navHistory}</span>
            {pastOrders.length > 0 && (
              <span className="bg-stone-600 text-white text-[10px] font-sans font-black px-1.5 py-0.2 rounded-full min-w-[16px] text-center">
                {pastOrders.length}
              </span>
            )}
          </button>
        </div>

        {/* ==================== TAB 1: RASOI MENU ==================== */}
        {activeTab === 'menu' && (
          <div id="tab-menu-content" className="space-y-6">
            
            {/* Category Filter Pills & Pure Veg Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Category Pills */}
              <div id="menu-category-pills" className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
                {categories.map((cat) => (
                  <button
                    id={`category-pill-${cat.replace(/\s+/g, '-').toLowerCase()}`}
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-tight transition-all cursor-pointer shrink-0 border ${
                      selectedCategory === cat
                        ? 'bg-[#1C1917] text-amber-400 border-[#1C1917]'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    {(t.categories as Record<string, string>)[cat] || cat}
                  </button>
                ))}
              </div>

              {/* Pure Veg Filter Toggle */}
              <button
                id="pure-veg-toggle-btn"
                onClick={() => setPureVegOnly((prev) => !prev)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold tracking-tight transition-all cursor-pointer border flex items-center gap-2 shrink-0 self-start sm:self-auto ${
                  pureVegOnly
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                    : 'bg-white text-emerald-800 border-emerald-300 hover:bg-emerald-50'
                }`}
              >
                <div className="w-3 h-3 border border-emerald-600 flex items-center justify-center p-0.5 rounded-xs bg-white">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                </div>
                <span>{pureVegOnly ? `✓ ${t.pureVegActive}` : t.pureVegOnly}</span>
              </button>
            </div>

            {/* Menu Grid with FoodCard components */}
            <div id="menu-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMenu.length === 0 ? (
                <div id="empty-menu-indicator" className="col-span-full py-16 text-center bg-white rounded-3xl border border-stone-200 p-6">
                  <Utensils className="w-12 h-12 text-amber-400 mx-auto opacity-70 animate-pulse" />
                  <h4 className="font-sans font-bold text-stone-800 mt-4">
                    {language === 'hi' ? 'कोई व्यंजन नहीं मिला।' : 'No dishes found matching this filter.'}
                  </h4>
                  <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto text-center">
                    {language === 'hi' ? 'कृपया अन्य श्रेणी चुनें या शाकाहारी फिल्टर बंद करें।' : 'Try switching categories or disabling the Pure Veg toggle to view our full royal menu.'}
                  </p>
                </div>
              ) : (
                filteredMenu.map((item) => (
                  <FoodCard
                    key={item.id}
                    item={item}
                    quantityInCart={cartQuantities[item.id] || 0}
                    isFavorited={!!favoriteIds[item.id]}
                    onAddToCart={handleAddToCart}
                    onUpdateQty={handleUpdateQty}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))
              )}
            </div>

            {/* Bawarchi AI concierge prompt banner */}
            <div id="ai-chat-prompt-banner" className="bg-gradient-to-r from-amber-50 via-yellow-50 to-stone-100 rounded-2xl border border-amber-200 p-5 mt-8 text-center max-w-2xl mx-auto shadow-xs">
              <span className="text-[10px] uppercase tracking-wider font-mono bg-amber-200 text-amber-950 px-2 py-0.5 rounded font-bold">
                {language === 'hi' ? 'बावर्ची सुझाव' : 'Bawarchi Concierge Tip'}
              </span>
              <p className="text-xs text-stone-700 font-medium leading-relaxed mt-2">
                {language === 'hi' 
                  ? '"क्या आप कुछ खास व्यंजन, ग्लूटेन-मुक्त रोटी या देर रात की बिरयानी चाहते हैं? ऊपर बावर्ची एआई से पूछें!"'
                  : '"Craving something specific like a royal Dal Makhani combo, gluten-free roti, or late-night biryani? Slide open the Ustaad Bawarchi AI concierge on the top right for real-time recommendations!"'}
              </p>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: BAWARCHI AI MEAL PLANNER ==================== */}
        {activeTab === 'planner' && (
          <div id="tab-planner-content" className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Input Form Column */}
            <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-stone-200 shadow-xs">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-amber-100 text-amber-900 rounded-lg">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-base text-[#1C1917]">
                    {t.plannerTitle}
                  </h3>
                  <p className="text-[11px] text-stone-500">{t.plannerDesc}</p>
                </div>
              </div>

              <form onSubmit={handleGeneratePlan} id="meal-plan-form" className="space-y-4">
                {/* Diet Theme */}
                <div>
                  <label htmlFor="planner-diet" className="block text-xs font-mono font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                    {t.dietLabel}
                  </label>
                  <select
                    id="planner-diet"
                    value={diet}
                    onChange={(e) => setDiet(e.target.value)}
                    className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="Pure Vegetarian">{t.diets.veg}</option>
                    <option value="High Protein">{t.diets.highProtein}</option>
                    <option value="Keto">{t.diets.keto}</option>
                    <option value="Non-Vegetarian">{t.diets.nonVeg}</option>
                  </select>
                </div>

                {/* Calorie Target Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label htmlFor="planner-calories" className="block text-xs font-mono font-bold text-stone-500 uppercase tracking-wider">
                      {t.caloriesLabel}
                    </label>
                    <span className="text-[11px] font-mono text-amber-700 font-bold">
                      {calories} {t.kcal}
                    </span>
                  </div>
                  <input
                    id="planner-calories"
                    type="range"
                    min="300"
                    max="1200"
                    step="50"
                    value={calories}
                    onChange={(e) => setCalories(Number(e.target.value))}
                    className="w-full accent-amber-600 cursor-pointer"
                  />
                </div>

                {/* Mood & Taste */}
                <div>
                  <label htmlFor="planner-mood" className="block text-xs font-mono font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                    {t.moodLabel}
                  </label>
                  <input
                    id="planner-mood"
                    type="text"
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                    placeholder={t.moodPlaceholder}
                    className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                {/* Allergies / Exclusions */}
                <div>
                  <label htmlFor="planner-allergies" className="block text-xs font-mono font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                    {t.allergiesLabel}
                  </label>
                  <input
                    id="planner-allergies"
                    type="text"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    placeholder={t.allergiesPlaceholder}
                    className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <button
                  id="planner-submit-btn"
                  type="submit"
                  disabled={planLoading}
                  className="w-full py-3 bg-[#1C1917] hover:bg-stone-800 text-white rounded-xl text-xs font-sans font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all shadow-md"
                >
                  {planLoading ? (
                    <>
                      <Compass className="w-4 h-4 animate-spin text-amber-400" />
                      {t.generatingPlan}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      {t.generatePlanBtn}
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Results Column */}
            <div className="lg:col-span-2 space-y-4">
              {planError && (
                <div id="planner-error-alert" className="p-4 bg-orange-50 border border-orange-300 rounded-2xl flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-xs text-orange-900">{t.askChef}</h5>
                    <p className="text-xs text-orange-800 mt-0.5 leading-relaxed">{planError}</p>
                  </div>
                </div>
              )}

              {plannerResults.length === 0 ? (
                <div id="planner-empty-state" className="bg-white rounded-3xl border border-stone-200 p-8 text-center min-h-[350px] flex flex-col items-center justify-center">
                  <Compass className="w-12 h-12 text-stone-300 animate-spin" style={{ animationDuration: '6s' }} />
                  <h4 className="font-sans font-bold text-[#1C1917] mt-4">
                    {language === 'hi' ? 'प्राथमिकताओं की प्रतीक्षा है' : 'Awaiting Curation Criteria'}
                  </h4>
                  <p className="text-xs text-stone-500 mt-1 max-w-sm">
                    {language === 'hi'
                      ? 'अपनी आहार शैली, कैलोरी लक्ष्य और मूड चुनें और बावर्ची एआई से भोजन योजना प्राप्त करें।'
                      : 'Select your diet theme, calorie targets, and mood on the left to generate customized dining sets powered by AI!'}
                  </p>
                </div>
              ) : (
                <div id="planner-results" className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-sans font-black text-[#1C1917] text-sm uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-600" /> {t.curatedCourseTitle} ({plannerResults.length})
                    </h4>
                    <span className="text-[10px] font-mono text-emerald-700 font-bold uppercase bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Nutritionally Balanced
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {plannerResults.map((item, index) => {
                      const qty = cartQuantities[item.id] || 0;
                      return (
                        <div
                          key={item.id || index}
                          id={`planner-card-${index}`}
                          className="bg-white rounded-2xl p-4 border border-amber-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex justify-between items-start gap-2">
                              <span className="text-[9px] font-mono bg-amber-50 text-amber-900 border border-amber-200 px-1.5 py-0.5 rounded uppercase font-bold">
                                {t.aiSpecial}
                              </span>
                              <span className="font-sans font-black text-sm text-stone-900">
                                ₹{item.price}
                              </span>
                            </div>

                            <h5 className="font-sans font-bold text-sm text-[#1C1917] mt-2">
                              {getDishName(item)}
                            </h5>

                            <p className="text-stone-600 text-xs leading-relaxed mt-1 line-clamp-3">
                              {getDishDescription(item)}
                            </p>

                            {item.remarks && (
                              <div className="bg-stone-50 rounded-lg p-2 mt-2 border-l-2 border-amber-400 text-[11px] text-stone-600 italic">
                                "{item.remarks}"
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between mt-4 pt-3 border-t border-stone-100">
                            <span className="text-[11px] font-mono text-stone-500">
                              🔥 {item.calories} {t.kcal} • 🕒 {item.prepTime}{t.mins}
                            </span>

                            {qty > 0 ? (
                              <div className="flex items-center gap-1 bg-amber-50 border border-amber-300 rounded-lg p-0.5">
                                <button
                                  onClick={() => handleUpdateQty(item.id, -1)}
                                  className="w-6 h-6 flex items-center justify-center rounded-md bg-white text-stone-800 border border-stone-200"
                                >
                                  -
                                </button>
                                <span className="font-bold text-xs px-1.5 text-stone-900">{qty}</span>
                                <button
                                  onClick={() => handleAddAiPlanToCart(item)}
                                  className="w-6 h-6 flex items-center justify-center rounded-md bg-amber-500 text-stone-950 font-bold"
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <button
                                id={`add-plan-item-${index}`}
                                onClick={() => handleAddAiPlanToCart(item)}
                                className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-sans font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                                <span>{t.add}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ==================== TAB 3: CUSTOM RECIPE ATELIER ==================== */}
        {activeTab === 'atelier' && (
          <div id="tab-atelier-content" className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Form Column */}
            <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-stone-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-amber-100 text-amber-900 rounded-lg">
                  <ChefHat className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-base text-[#1C1917]">
                    {t.atelierTitle}
                  </h3>
                  <p className="text-[11px] text-stone-500">{t.atelierDesc}</p>
                </div>
              </div>

              <form onSubmit={handleInventRecipe} id="recipe-builder-form" className="space-y-4">
                {/* Seed Ingredients */}
                <div>
                  <label htmlFor="atelier-ingredients" className="block text-xs font-mono font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                    {t.ingredientsLabel}
                  </label>
                  <textarea
                    id="atelier-ingredients"
                    rows={3}
                    value={atelierIngredients}
                    onChange={(e) => setAtelierIngredients(e.target.value)}
                    placeholder={t.ingredientsPlaceholder}
                    className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500"
                  />

                  {/* Culinary Quick Seeds */}
                  <div className="mt-2">
                    <span className="text-[9px] font-mono font-bold text-amber-900 block uppercase mb-1">
                      {language === 'hi' ? 'त्वरित सामग्री:' : 'Quick Ingredients:'}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAtelierIngredients('Fresh Malai Paneer, bell peppers, kasoori methi, hung curd, mustard oil');
                          setAtelierStyle('Dilli Clay Oven Tandoor');
                        }}
                        className="px-2 py-0.5 text-[10px] bg-stone-100 hover:bg-amber-100 text-stone-800 rounded-md border border-stone-200 transition-colors"
                      >
                        Paneer Tikka Seed
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAtelierIngredients('Aged basmati rice, saffron strands, fried golden onions, fresh mint, cardamom, desi cow ghee');
                          setAtelierStyle('Royal Awadhi Dum Handi');
                        }}
                        className="px-2 py-0.5 text-[10px] bg-stone-100 hover:bg-amber-100 text-stone-800 rounded-md border border-stone-200 transition-colors"
                      >
                        Shahi Biryani Grains
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAtelierIngredients('Boiled kabuli chana, amchur powder, ginger shards, green chillies, carom seeds');
                          setAtelierStyle('Amritsari Dhaba Style');
                        }}
                        className="px-2 py-0.5 text-[10px] bg-stone-100 hover:bg-amber-100 text-stone-800 rounded-md border border-stone-200 transition-colors"
                      >
                        Amritsari Chole Seed
                      </button>
                    </div>
                  </div>
                </div>

                {/* Cuisine Philosophy Style */}
                <div>
                  <label htmlFor="atelier-style" className="block text-xs font-mono font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                    {t.styleLabel}
                  </label>
                  <select
                    id="atelier-style"
                    value={atelierStyle}
                    onChange={(e) => setAtelierStyle(e.target.value)}
                    className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="Royal Awadhi Dum Handi">Royal Awadhi Dum Handi (Aromatic, slow sealed)</option>
                    <option value="Dilli Clay Oven Tandoor">Dilli Clay Oven Tandoor (Smoky charcoal charred)</option>
                    <option value="Amritsari Dhaba Style">Amritsari Dhaba Style (Robust spices & butter)</option>
                    <option value="Chettinad Pepper Masala">Chettinad Pepper Masala (Fiery South Indian spices)</option>
                    <option value="Goan Coconut Curry">Goan Coconut Curry (Tangy kokum & coconut milk)</option>
                    <option value="Homestyle Rasoi">Homestyle Rasoi (Simple, light, wholesome)</option>
                  </select>
                </div>

                {/* Constraints */}
                <div>
                  <label htmlFor="atelier-constraints" className="block text-xs font-mono font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                    {t.constraintsLabel}
                  </label>
                  <input
                    id="atelier-constraints"
                    type="text"
                    value={atelierConstraint}
                    onChange={(e) => setAtelierConstraint(e.target.value)}
                    placeholder={t.constraintsPlaceholder}
                    className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <button
                  id="atelier-submit-btn"
                  type="submit"
                  disabled={atelierLoading}
                  className="w-full py-3 bg-[#1C1917] hover:bg-stone-800 text-white rounded-xl text-xs font-sans font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all shadow-md"
                >
                  {atelierLoading ? (
                    <>
                      <Compass className="w-4 h-4 animate-spin text-amber-400" />
                      {t.inventingRecipe}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      {t.inventRecipeBtn}
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Results Column */}
            <div className="lg:col-span-2 space-y-4">
              {atelierError && (
                <div id="atelier-error-box" className="p-4 bg-orange-50 border border-orange-300 rounded-2xl flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 shrink-0" />
                  <div>
                    <h5 className="font-bold text-xs text-orange-900">{t.askChef}</h5>
                    <p className="text-xs text-orange-800 mt-0.5 leading-relaxed">{atelierError}</p>
                  </div>
                </div>
              )}

              {!atelierRecipe ? (
                <div id="atelier-empty-state" className="bg-white rounded-3xl border border-stone-200 p-8 text-center min-h-[350px] flex flex-col items-center justify-center">
                  <ChefHat className="w-12 h-12 text-stone-300 animate-pulse" />
                  <h4 className="font-sans font-bold text-[#1C1917] mt-4">
                    {language === 'hi' ? 'रसोई हांडी तैयार है' : 'Kitchen Handi is Waiting'}
                  </h4>
                  <p className="text-xs text-stone-500 mt-1 max-w-sm">
                    {language === 'hi'
                      ? 'बाईं ओर कच्ची सामग्री और स्वाद प्राथमिकताएं दर्ज करें। बावर्ची एआई तुरंत प्रामाणिक रेसिपी तैयार करेगा!'
                      : 'Enter raw spices and ingredients on the left. Bawarchi AI will structure an authentic recipe blueprint and let you cook and order it directly!'}
                  </p>
                </div>
              ) : (
                <div id="atelier-card" className="bg-white border-2 border-amber-400 shadow-md rounded-3xl p-6 sm:p-8 relative">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="text-[10px] font-mono tracking-widest font-black text-amber-900 uppercase bg-amber-100 px-2 py-0.5 rounded">
                        ★ {t.aiSpecial}
                      </span>
                      <h3 className="font-sans font-black text-2xl text-[#1C1917] mt-2">
                        {language === 'hi' && atelierRecipe.hindiName ? atelierRecipe.hindiName : atelierRecipe.recipeName}
                      </h3>
                      {language === 'en' && atelierRecipe.hindiName && (
                        <p className="text-xs text-amber-900 font-bold mt-0.5">
                          {atelierRecipe.hindiName}
                        </p>
                      )}
                    </div>
                    <span className="font-sans font-black text-xl text-stone-900 bg-amber-50 px-3 py-1 rounded-xl border border-amber-200">
                      ₹{atelierRecipe.price || 329}
                    </span>
                  </div>

                  <p className="text-stone-600 text-xs leading-relaxed mt-3">
                    {language === 'hi' && atelierRecipe.hindiDescription ? atelierRecipe.hindiDescription : atelierRecipe.description}
                  </p>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-3 my-4 py-3 border-y border-stone-100 text-center">
                    <div>
                      <span className="text-[10px] font-mono text-stone-500 uppercase block">{t.caloriesLabel}</span>
                      <span className="font-sans font-bold text-xs text-stone-900">{atelierRecipe.calories} {t.kcal}</span>
                    </div>
                    <div className="border-x border-stone-100">
                      <span className="text-[10px] font-mono text-stone-500 uppercase block">{language === 'hi' ? 'तैयारी समय' : 'Prep Time'}</span>
                      <span className="font-sans font-bold text-xs text-stone-900">{atelierRecipe.prepTime} {t.mins}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-stone-500 uppercase block">{language === 'hi' ? 'मात्रा' : 'Portion'}</span>
                      <span className="font-sans font-bold text-xs text-stone-900">{language === 'hi' ? 'हांडी (1-2)' : 'Handi (1-2)'}</span>
                    </div>
                  </div>

                  {/* Instructions */}
                  <div>
                    <h5 className="text-[11px] font-mono font-bold text-stone-500 uppercase tracking-widest mb-2">
                      {language === 'hi' ? 'पकाने के चरण' : 'Handi Preparation Steps'}
                    </h5>
                    <ol className="list-decimal pl-4.5 space-y-1.5 text-xs text-stone-700">
                      {atelierRecipe.instructions?.map((step: string, sIdx: number) => (
                        <li key={sIdx} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Secret Bawarchi Tip */}
                  {atelierRecipe.secretChefTip && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 mt-4 text-xs text-stone-800">
                      <span className="font-mono font-bold text-amber-900 uppercase block text-[10px]">
                        ★ {t.chefTips}:
                      </span>
                      <p className="italic mt-0.5">"{atelierRecipe.secretChefTip}"</p>
                    </div>
                  )}

                  {/* Order CTA */}
                  <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs font-mono text-stone-500">
                      {language === 'hi' ? 'अपनी विशेष रेसिपी का स्वाद लें?' : 'Ready to taste your custom invention?'}
                    </span>
                    <button
                      id="order-atelier-btn"
                      onClick={handleAddAtelierToCart}
                      className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-stone-950 font-sans font-black text-xs rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-1.5"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{t.addCustomToCart} (₹{atelierRecipe.price || 329})</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ==================== TAB 4: WISHLIST ==================== */}
        {activeTab === 'wishlist' && (
          <WishlistView
            favoriteItems={favoriteItems}
            cartQuantities={cartQuantities}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
            onToggleFavorite={handleToggleFavorite}
            onExploreMenu={() => setActiveTab('menu')}
          />
        )}

        {/* ==================== TAB 5: ORDER HISTORY ==================== */}
        {activeTab === 'history' && (
          <OrderHistoryView
            orders={pastOrders}
            onReorder={handleReorder}
            onTrackOrder={(order) => {
              setCurrentOrder(order);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onExploreMenu={() => setActiveTab('menu')}
          />
        )}

      </main>

      {/* Cart Drawer Panel */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        deliveryLocation={deliveryLocation}
        receiverName={receiverName}
        onUpdateReceiverName={setReceiverName}
        onUpdateQty={handleUpdateQty}
        onRemoveFromCart={handleRemoveFromCart}
        onToggleIngredient={handleToggleIngredient}
        onPlaceOrder={handlePlaceOrder}
        isSubmittingOrder={isSubmittingOrder}
      />

      {/* Ustaad Bawarchi AI Chat Concierge Drawer */}
      <CravebotChat
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        onAddFood={handleAddToCart}
        menuItems={menu}
        cartItemsCount={cart.length}
      />

    </div>
  );
}
