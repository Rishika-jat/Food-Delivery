import { useState, useEffect, FormEvent } from 'react';
import { 
  ShoppingBag, 
  Sparkles, 
  MapPin, 
  Clock, 
  Utensils, 
  Flame, 
  ArrowRight, 
  HelpCircle, 
  Plus, 
  Minus, 
  Trash2, 
  Check, 
  ChefHat, 
  Filter, 
  Star, 
  TrendingUp, 
  MessageSquare,
  Compass,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Heart,
  Bike,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  History,
  Receipt
} from 'lucide-react';
import { FoodItem, CartItem, Order, OrderStatus, OrderStatusStep } from './types';
import { GOURMET_MENU } from './menuData';
import CravebotChat from './components/CravebotChat';

export default function App() {
  // Menu and Cart States
  const [menu, setMenu] = useState<FoodItem[]>(() => {
    // Add custom storage if desired, fallback to static menu
    return GOURMET_MENU;
  });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Tabs & Drawers
  const [activeTab, setActiveTab] = useState<'menu' | 'planner' | 'atelier' | 'wishlist'>('menu');
  const [cartOpen, setCartOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Record<string, boolean>>({});
  const [expandedCustomize, setExpandedCustomize] = useState<Record<string, boolean>>({});

  // Geolocation & Delivery Location
  const [deliveryLocation, setDeliveryLocation] = useState<string>('Manhattan Penthouse, NY');
  const [isLocating, setIsLocating] = useState(false);

  // AI Meal Planner Forms & Results
  const [diet, setDiet] = useState<string>('');
  const [calories, setCalories] = useState<number>(750);
  const [mood, setMood] = useState<string>('');
  const [allergies, setAllergies] = useState<string>('');
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [plannerResults, setPlannerResults] = useState<any[]>([]);

  // AI Chef Atelier Forms & Results
  const [atelierIngredients, setAtelierIngredients] = useState<string>('');
  const [atelierStyle, setAtelierStyle] = useState<string>('Molecular Gastronomy Fusion');
  const [atelierConstraint, setAtelierConstraint] = useState<string>('');
  const [atelierLoading, setAtelierLoading] = useState(false);
  const [atelierError, setAtelierError] = useState<string | null>(null);
  const [atelierRecipe, setAtelierRecipe] = useState<any | null>(null);

  // Order & Tracking States
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [orderTrackingStep, setOrderTrackingStep] = useState<number>(0);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [receiverName, setReceiverName] = useState('Gourmet Foodie');
  const [instructions, setInstructions] = useState<Record<string, string>>({}); // Specific cart item notes
  const [pastOrders, setPastOrders] = useState<Order[]>(() => {
    try {
      const stored = localStorage.getItem('cravebot_past_orders');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });

  // System Notifications
  const [alert, setAlert] = useState<{ type: 'success' | 'danger' | 'info'; message: string } | null>(null);

  // Auto-dismiss alert
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5500);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  // Request browser geolocation
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      triggerAlert('danger', 'Your browser does not support Geolocation.');
      return;
    }
    setIsLocating(true);
    triggerAlert('info', 'Contacting GPS satellites for high-accuracy gourmet routing...');
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const { latitude, longitude } = position.coords;
        // Mock a gorgeous address resolution
        const customAddr = `Epicurean Residence Near (${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° W)`;
        setDeliveryLocation(customAddr);
        triggerAlert('success', `Location synced! Delivery routed to: ${customAddr}`);
      },
      (error) => {
        setIsLocating(false);
        console.warn(error);
        // Fallback
        setDeliveryLocation('742 Bellevue Boulevard, High Society District');
        triggerAlert('info', 'We fell back to Bellevue Blvd due to secure frame permissions.');
      },
      { timeout: 7000 }
    );
  };

  const triggerAlert = (type: 'success' | 'danger' | 'info', message: string) => {
    setAlert({ type, message });
  };

  // Cart Handlers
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
    
    // Auto-expand menu list or show indicator
    triggerAlert('success', `Added "${item.name}" to your gourmet cart.`);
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
    triggerAlert('info', 'Removed item from cart.');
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
    triggerAlert('success', `Reordered! Added ${pastOrder.items.length} items from Order ${pastOrder.id} to your cart.`);
    setCartOpen(true);
  };

  const getIngredients = (item: FoodItem): string[] => {
    if (item.ingredients && item.ingredients.length > 0) {
      return item.ingredients;
    }
    // Dynamic fallback based on category
    switch (item.category) {
      case 'Pizzas':
        return ['Onion', 'Garlic', 'Mozzarella Cheese', 'Mushrooms', 'Tomato Sauce', 'Chili Flakes'];
      case 'Burgers':
        return ['Onion', 'Garlic', 'Cheese Slice', 'Tomatoes', 'Pickles', 'Lettuce', 'Mayonnaise'];
      case 'Bowls':
        return ['Onion', 'Garlic', 'Cilantro', 'Paneer', 'Cashew Paste', 'Spices', 'Rice'];
      case 'Salads':
        return ['Onion', 'Cucumbers', 'Tomatoes', 'Feta Cheese', 'Pecans', 'Dressing'];
      case 'Desserts':
        return ['Refined Sugar', 'Gluten', 'Dairy Cream', 'Nuts', 'Cardamom Powder'];
      default:
        return ['Onion', 'Garlic', 'Cilantro', 'Gluten', 'Dairy', 'Salt', 'Spices'];
    }
  };

  const handleFavoriteToggle = (itemId: string) => {
    setFavoriteIds(prev => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  // Checkout Calculations
  const subtotal = cart.reduce((acc, curr) => acc + curr.item.price * curr.quantity, 0);
  const deliveryFee = subtotal > 45 ? 0 : 4.99; // VIP complimentary offer for cart > $45
  const taxRate = 0.0885; // New York Tax
  const tax = subtotal * taxRate;
  const total = subtotal + deliveryFee + tax;

  // Checkout Execution
  const handlePlaceOrder = () => {
    if (cart.length === 0) {
      triggerAlert('danger', 'Your cart is entirely empty!');
      return;
    }
    
    setIsSubmittingOrder(true);
    triggerAlert('info', 'Relaying checkout telemetry and booking elite courier...');

    setTimeout(() => {
      const orderId = `gourmet-${Math.floor(Math.random() * 900000) + 100000}`;
      const statuses: OrderStatusStep[] = [
        { status: 'received', label: 'Order Transmitted to Kitchen', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), completed: true },
        { status: 'preparing', label: 'Culinary Master Artisans Preparing', timestamp: '--', completed: false },
        { status: 'dispatched', label: 'Bespoke Thermal Courier En Route', timestamp: '--', completed: false },
        { status: 'delivered', label: 'Served and Present', timestamp: '--', completed: false },
      ];

      const newOrder: Order = {
        id: orderId,
        items: [...cart],
        status: 'received',
        statusHistory: statuses,
        subtotal,
        deliveryFee,
        tax,
        total,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        estimatedDeliveryTime: 25, // minutes
        deliveryAddress: deliveryLocation,
        receiverName: receiverName || 'Gourmet Patron',
        paymentMethod: 'Premium Digital Pay (Secured)',
      };

      setCurrentOrder(newOrder);
      setPastOrders((prev) => {
        const updated = [newOrder, ...prev];
        try {
          localStorage.setItem('cravebot_past_orders', JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });
      setCart([]); // Clear Cart
      setCartOpen(false);
      setOrderTrackingStep(0);
      setIsSubmittingOrder(false);
      triggerAlert('success', `Order ${orderId} confirmed! Our kitchen is preparing.`);
    }, 1800);
  };

  // Simulates courier movements & cooking speed increments for elegant user testing
  useEffect(() => {
    if (!currentOrder) return;
    
    const interval = setInterval(() => {
      setOrderTrackingStep((prevStep) => {
        if (prevStep >= 3) {
          clearInterval(interval);
          return 3;
        }
        const nextStep = prevStep + 1;
        
        // Update history timestamp on current order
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

          const updatedOrder = {
            ...oldOrder,
            status: nextStatus,
            statusHistory: updatedHistory,
            estimatedDeliveryTime: Math.max(0, oldOrder.estimatedDeliveryTime - 8),
          };

          // Also synchronize in the pastOrders list
          setPastOrders((prev) => {
            const index = prev.findIndex((o) => o.id === oldOrder.id);
            if (index > -1) {
              const u = [...prev];
              u[index] = updatedOrder;
              try {
                localStorage.setItem('cravebot_past_orders', JSON.stringify(u));
              } catch (e) {}
              return u;
            }
            return prev;
          });

          return updatedOrder;
        });

        const stepAlerts = [
          'Kitchen received order. Ingredients inspected for absolute freshness.',
          'Your chef is crafting the custom glaze & monitoring temperatures.',
          'Courier has departed with temperature-sealed premium backpack.',
          'Arrived at your doorstep! Bon Appétit, Gourmet Friend!'
        ];
        triggerAlert('success', stepAlerts[nextStep]);

        return nextStep;
      });
    }, 13000); // Progresses statuses every 13 seconds for user tracking simulation

    return () => clearInterval(interval);
  }, [currentOrder?.id]);

  // AI Meal Planner API Dispatcher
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
          allergies: allergies ? allergies.split(',').map(s => s.trim()) : [],
        }),
      });

      if (!response.ok) {
        throw new Error(await response.text() || 'Failed to connect to Gourmet Gemini layer.');
      }

      const data = await response.json();
      if (data.recommendations && data.recommendations.length > 0) {
        setPlannerResults(data.recommendations);
        triggerAlert('success', 'Bespoke recommendations curated successfully.');
      } else {
        throw new Error('No chef items returned for these metrics. Try adjusting criteria.');
      }
    } catch (err: any) {
      console.warn('AI Meal Plan API Error:', err);
      // Fallback data so the user can see features even without an active premium key
      const fallbacks = [
        {
          id: `ai-plan-fallback-1-${Date.now()}`,
          name: `Curated ${diet || 'Healthy'} Mood Booster Platter`,
          price: 19.99,
          description: `A nutritious, Michelin-style arrangement designed for optimal energy. Fresh-sliced garden greens, light honey glaze, and grilled protein match with your requested mood: "${mood || 'Zen-like calm'}".`,
          calories: calories ? Math.min(calories, 620) : 580,
          rating: 4.9,
          prepTime: 12,
          tags: [diet || 'Gourmet', 'Chef Spec', 'Aistudio-Fallback'],
          remarks: `We structured this platter specifically to boost serotonin and fit the restriction "${diet || 'any nutrition'}".`
        },
        {
          id: `ai-plan-fallback-2-${Date.now()}`,
          name: `Artisanal Herb Avocado Infusion`,
          price: 15.50,
          description: `Premium hand-mashed avocado served over light organic grains, wild seeds, olive drizzle, and fresh hand-cut herbs to avoid allergies like: "${allergies || 'none'}".`,
          calories: calories ? Math.max(200, calories - 150) : 410,
          rating: 4.8,
          prepTime: 9,
          tags: ['Aesthetic', 'Zero-Sugar', 'Vitamins'],
          remarks: `Clean eating design that stays comfortably under your target calorie ceiling while celebrating complex flavor profiles.`
        }
      ];

      setPlannerResults(fallbacks);
      setPlanError(`Notice: Operating in offline/fallback mode (Missing or invalid GEMINI_API_KEY). Showing custom chef backups!`);
      triggerAlert('info', 'Loaded beautiful pre-designed fallback sets.');
    } finally {
      setPlanLoading(false);
    }
  };

  // AI Recipe Atelier Generator
  const handleInventRecipe = async (e: FormEvent) => {
    e.preventDefault();
    if (!atelierIngredients.trim()) {
      triggerAlert('danger', 'Please enter at least one ingredient ingredient to start.');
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
        throw new Error(await response.text() || 'Atelier API down');
      }

      const data = await response.json();
      setAtelierRecipe(data);
      triggerAlert('success', `A Michelin-star masterpiece is invented: "${data.recipeName}"`);
    } catch (err: any) {
      console.warn('Chef Atelier API Error:', err);
      // Fallback Recipe design
      const fallbackRecipe = {
        recipeName: `Crispy ${atelierIngredients.split(',')[0] || 'Seared Gourmet'} Atelier Plate`,
        description: `An original dynamic creation styled with premium butter reduction, micro-greens, crispy texture skin highlights, and rich presentation matching: ${atelierStyle}.`,
        price: 17.50,
        calories: 590,
        prepTime: 15,
        tags: ['Atelier Custom', 'Fresh Seed Input', 'Comfort Chef'],
        instructions: [
          `Gently blanch and dynamic-fry your choice ingredients: ${atelierIngredients}.`,
          `Form a perfect emulsion glaze using warm clarified butter and a touch of lemon zest.`,
          `Plate with high vertical height, garnishing with fresh broadleaf herbs and crisp sea salt flakes.`
        ],
        secretChefTip: `Never crowd your skillet. Ensure absolute hot pans before dropping raw elements to lock in rich, dense amino acids!`
      };

      setAtelierRecipe(fallbackRecipe);
      setAtelierError(`Notice: Operating in offline/fallback mode (Missing or invalid GEMINI_API_KEY). Enjoy our handcrafted cookbook algorithm!`);
      triggerAlert('info', 'Recipe constructed with classic chef blueprints.');
    } finally {
      setAtelierLoading(false);
    }
  };

  // Utility to add AI-generated plan foods to standard cart
  const handleAddAiPlanToCart = (item: any) => {
    const food: FoodItem = {
      id: item.id,
      name: item.name,
      price: item.price,
      description: item.description,
      category: 'AI Custom',
      calories: item.calories,
      rating: item.rating,
      prepTime: item.prepTime,
      tags: item.tags,
      ingredients: item.ingredients || ['Organic Greens', 'Artisanal Herbs', 'Olive Oil', 'Classic Ground Seasoning'],
      isAiGenerated: true,
    };
    handleAddToCart(food);
  };

  // Utility to checkout AI Custom Atelier recipe
  const handleAddAtelierToCart = () => {
    if (!atelierRecipe) return;
    const food: FoodItem = {
      id: `ai-atelier-${Date.now()}`,
      name: atelierRecipe.recipeName,
      price: atelierRecipe.price || 17.99,
      description: atelierRecipe.description,
      category: 'AI Custom',
      calories: atelierRecipe.calories || 550,
      rating: 5.0,
      prepTime: atelierRecipe.prepTime || 15,
      tags: atelierRecipe.tags || ['Atelier Crafted'],
      ingredients: atelierRecipe.ingredients || (atelierIngredients ? atelierIngredients.split(',').map((x: string) => x.trim()).filter(Boolean) : ['Premium Ingredients', 'Secret Spices', 'Organic Butter']),
      isAiGenerated: true,
    };
    handleAddToCart(food, 1, `Secret Tip Applied: ${atelierRecipe.secretChefTip.substring(0, 60)}...`);
  };

  // Fit categories
  const categories = ['All', 'Burgers', 'Pizzas', 'Bowls', 'Salads', 'Desserts', 'AI Custom'];
  const filteredMenu = menu.filter((item) => {
    if (selectedCategory === 'All') return true;
    return item.category === selectedCategory;
  });

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917] font-sans antialiased selection:bg-amber-200 selection:text-amber-900 pb-20">
      
      {/* Alert Banner */}
      {alert && (
        <div 
          id="system-notification"
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-55 max-w-md w-11/12 p-4 rounded-xl shadow-lg border flex items-start gap-3 animate-bounce transition-all ${
            alert.type === 'success' 
              ? 'bg-[#ECFDF5] border-emerald-200 text-[#065F46]' 
              : alert.type === 'danger'
                ? 'bg-[#FEF2F2] border-red-200 text-[#991B1B]'
                : 'bg-[#EFF6FF] border-blue-200 text-[#1E40AF]'
          }`}
        >
          {alert.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : alert.type === 'danger' ? (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          ) : (
            <Sparkles className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 text-sm font-medium leading-relaxed">
            {alert.message}
          </div>
          <button 
            id="dismiss-alert-btn"
            onClick={() => setAlert(null)} 
            className="text-stone-400 hover:text-stone-700 hover:bg-stone-100 p-0.5 rounded-full transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner Accent */}
      <div className="h-1.5 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-700" />

      {/* Header Bar */}
      <header id="primary-header" className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 bg-[#1C1917] rounded-xl flex items-center justify-center text-amber-500 shadow-md">
              <ChefHat className="w-6 h-6" />
            </div>
            <div>
              <span className="font-sans font-extrabold tracking-tight text-xl text-[#1C1917] flex items-center gap-1.5">
                CRAVE<span className="text-amber-600 font-light">Chef</span>
                <span className="text-[10px] uppercase tracking-widest font-mono bg-amber-50 text-amber-800 border border-amber-200/50 px-1.5 py-0.5 rounded-sm">AI Stack</span>
              </span>
              <p className="text-[11px] font-medium font-mono text-stone-500 uppercase tracking-widest">Gourmet Delivery Redefined</p>
            </div>
          </div>

          {/* Location Selector (Tied to requestFramePermissions: geolocation) */}
          <div className="hidden md:flex items-center gap-2.5 bg-stone-50 border border-stone-200 px-4 py-2 rounded-xl text-stone-700 hover:bg-stone-100 transition-all">
            <MapPin className="w-4.5 h-4.5 text-amber-600 shrink-0" />
            <div className="text-left cursor-pointer" onClick={handleGetLocation}>
              <span className="text-[10px] font-mono text-stone-500 uppercase tracking-wider block">Delivering To</span>
              <span className="text-xs font-semibold text-[#1C1917] max-w-[190px] block truncate">
                {isLocating ? 'Locating via satellite...' : deliveryLocation}
              </span>
            </div>
            <button 
              id="re-locate-btn"
              onClick={handleGetLocation} 
              className="p-1 hover:bg-stone-200 text-stone-500 rounded-lg transition-colors ml-1" 
              title="Obtain current position"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Quick Actions Header */}
          <div className="flex items-center gap-3.5">
            {/* Cravebot Side Button */}
            <button
              id="trigger-chat-btn"
              onClick={() => setChatOpen(true)}
              className="relative p-2.5 bg-stone-100 hover:bg-amber-50 border border-stone-200 hover:border-amber-300 text-stone-800 rounded-xl transition-all cursor-pointer flex items-center gap-2 group"
            >
              <MessageSquare className="w-5 h-5 text-stone-700 group-hover:text-amber-700" />
              <span className="text-xs font-medium text-stone-800 hidden lg:inline">Cravebot Concierge</span>
              <span className="absolute -top-1.5 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500 flex items-center justify-center text-[8px] text-white font-bold">★</span>
              </span>
            </button>

            {/* Shopping Cart Trigger */}
            <button
              id="trigger-cart-btn"
              onClick={() => setCartOpen(true)}
              className="p-2.5 bg-[#1C1917] hover:bg-stone-800 text-white rounded-xl transition-all cursor-pointer flex items-center gap-2.5 shadow-md relative"
            >
              <ShoppingBag className="w-5 h-5 text-amber-400" />
              <div className="text-left hidden sm:block">
                <span className="text-[9px] font-mono text-stone-400 uppercase tracking-wider block">Your order</span>
                <span className="text-xs font-bold leading-none">${total.toFixed(2)}</span>
              </div>
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-[#1C1917] text-[11px] font-bold h-5 w-5 rounded-full flex items-center justify-center border-2 border-white animate-pulse">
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
        <div id="welcome-hero" className="bg-[#1C1917] rounded-3xl p-6 sm:p-10 text-white relative overflow-hidden mb-8 shadow-xl border border-stone-800 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-radial from-amber-500/10 to-transparent rounded-full pointer-events-none translate-x-12 -translate-y-12" />
          <div className="absolute -bottom-6 -left-6 w-60 h-60 bg-gradient-radial from-emerald-500/5 to-transparent rounded-full pointer-events-none" />
          
          <div className="relative z-10 max-w-xl flex-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-mono mb-4">
              <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} /> Next-Gen Gastronomy Engine
            </div>
            
            <h1 className="text-3xl sm:text-5xl font-sans font-black tracking-tight leading-none text-[#FAFAF9]" style={{ wordSpacing: '1px' }}>
              Where Taste Meets <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500">Artificial Intelligence</span>
            </h1>
            
            <p className="text-sm sm:text-base text-stone-300 mt-4 leading-relaxed font-sans">
              Order gourmet masterpieces prepared in culinary studios by chef artisans. Let our AI curate curated diet grids, or draft proprietary custom recipes to cook instant custom items!
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button 
                id="hero-planner-tab-btn"
                onClick={() => setActiveTab('planner')} 
                className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#1C1917] text-sm font-sans font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                Assemble AI Meal Plan <ArrowRight className="w-4 h-4" />
              </button>
              <button 
                id="hero-atelier-tab-btn"
                onClick={() => setActiveTab('atelier')} 
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-[#FAFAF9] border border-white/20 text-sm font-sans font-medium flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <ChefHat className="w-4.5 h-4.5 text-amber-400" /> Invent Custom Recipe
              </button>
            </div>
          </div>

          {/* Visual Element: Gourmet Collage/Hero Shot */}
          <div className="relative z-10 w-full lg:w-[400px] h-[250px] lg:h-[300px] rounded-2xl overflow-hidden border border-stone-800 shadow-2xl shrink-0">
            <img 
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=805&q=80"
              alt="Artisan Gourmet Platter"
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 flex justify-between items-end">
              <div>
                <p className="text-[10px] font-mono text-amber-400 uppercase tracking-widest leading-none">Fresh Release</p>
                <p className="text-xs font-bold font-sans mt-1">Sourdough Salami & Artisanal Truffles</p>
              </div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-500 text-[#1C1917] px-2 py-0.5 rounded-lg mr-1 shadow-sm">
                Top Rated
              </span>
            </div>
          </div>
        </div>

        {/* Real-time Order Tracking Status Pane */}
        {currentOrder && (
          <div id="active-order-tracking" className="bg-white border-2 border-amber-300 rounded-3xl p-6 mb-8 shadow-md">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-stone-100">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="p-1.5 bg-amber-50 text-amber-700 rounded-full font-mono text-xs font-semibold border border-amber-200">
                    ID: {currentOrder.id}
                  </span>
                  <span className="text-[11px] font-mono text-stone-500 uppercase tracking-wider block">Submitted {currentOrder.timestamp}</span>
                </div>
                <h3 className="font-sans font-bold text-lg text-[#1C1917] mt-1.5">
                  Your Epicurean Feast is on the Way
                </h3>
              </div>
              <div className="text-left md:text-right">
                <span className="text-xs text-stone-500 block">Est. Time Remaining</span>
                <span className="text-2xl font-black text-amber-600 font-sans tracking-tight block">
                  ~{currentOrder.estimatedDeliveryTime} Minutes
                </span>
                <span className="text-[10px] font-mono bg-stone-100 text-stone-600 px-2 py-0.5 rounded uppercase font-semibold">
                  {currentOrder.status === 'delivered' ? 'Arrived!' : 'Culinary Simulator Active'}
                </span>
              </div>
            </div>

            {/* Visual Step Timeline */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
              {currentOrder.statusHistory.map((step, idx) => {
                const isActive = (idx === orderTrackingStep);
                const isCompleted = step.completed || idx < orderTrackingStep;
                return (
                  <div 
                    key={step.status} 
                    id={`tracking-step-${step.status}`}
                    className={`p-4 rounded-xl border relative transition-all ${
                      isActive 
                        ? 'border-amber-400 bg-amber-50/50 shadow-xs' 
                        : isCompleted 
                          ? 'border-emerald-200 bg-emerald-50/10' 
                          : 'border-stone-100 bg-stone-50/30 text-stone-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold leading-none ${
                        isCompleted 
                          ? 'bg-emerald-600 text-white' 
                          : isActive 
                            ? 'bg-amber-500 text-[#1C1917] font-extrabold animate-pulse' 
                            : 'bg-stone-200 text-stone-500'
                      }`}>
                        {isCompleted ? <Check className="w-4 h-4" /> : idx + 1}
                      </div>
                      <div>
                        <p className={`font-sans font-bold text-xs ${isActive ? 'text-amber-800' : isCompleted ? 'text-emerald-900' : 'text-stone-500'}`}>
                          {step.status.toUpperCase()}
                        </p>
                        <p className="text-[11px] font-medium leading-tight mt-0.5">{step.label}</p>
                      </div>
                    </div>
                    {/* Progress bar line connection between indexes */}
                    <div className="text-[10px] font-mono text-stone-400 text-right mt-2 flex items-center justify-between">
                      <span>Timeline:</span>
                      <span className="text-stone-700 font-bold">{isCompleted ? step.timestamp : '--:--'}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Simulated Delivery Information */}
            <div id="courier-infopane" className="bg-[#FAF9F6] border border-stone-200 rounded-2xl p-4 mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 bg-stone-200 rounded-full overflow-hidden flex items-center justify-center text-[#1C1917] border border-stone-300">
                  <Bike className="w-6 h-6 text-stone-700" />
                </div>
                <div>
                  <h4 className="font-sans font-bold text-sm text-[#1C1917]">Chef Couriers - Pierre Fontaine</h4>
                  <p className="text-xs text-stone-500">Premium smart router assigned. Thermal container seal validation code: <code className="font-mono bg-stone-100 px-1 py-0.5 rounded text-[11px] font-bold text-amber-800">CRAVE-928</code></p>
                </div>
              </div>
              <div className="text-right w-full sm:w-auto">
                <p className="text-xs text-stone-500">Delivery Address:</p>
                <p className="text-xs font-semibold text-stone-800 font-mono truncate max-w-sm sm:max-w-xs">{currentOrder.deliveryAddress}</p>
              </div>
            </div>

            {/* List of Ordered Items with Customizations */}
            <div className="mt-5 p-4 border border-stone-200 rounded-2xl bg-stone-50/50 space-y-2.5">
              <h4 className="font-sans font-bold text-xs text-[#1C1917] uppercase tracking-wider flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5 text-amber-600" /> Order Summary & Kitchen Directives
              </h4>
              <div className="divide-y divide-stone-150">
                {currentOrder.items.map((cartItem, idx) => (
                  <div key={idx} className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-stone-500">{cartItem.quantity}x</span>
                        <span className="font-sans font-extrabold text-xs text-[#1C1917]">{cartItem.item.name}</span>
                        <span className="text-[8px] uppercase font-mono tracking-wider bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded font-black">
                          {cartItem.item.category}
                        </span>
                      </div>
                      
                      {/* Chef's active exclusion directive */}
                      {cartItem.removedIngredients && cartItem.removedIngredients.length > 0 ? (
                        <div className="text-[10px] text-red-600 font-mono font-bold mt-1.5 flex items-center gap-1">
                          <span className="bg-red-50 px-2 py-0.5 rounded border border-red-200 animate-pulse">
                            ★ KITCHEN DIRECTIVE: NO {cartItem.removedIngredients.map(x => x.toUpperCase()).join(', ')}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-stone-400 italic mt-0.5 block">Prepared as standard formulation</span>
                      )}

                      {/* Display custom notes if provided */}
                      {cartItem.notes && (
                        <div className="text-[10px] text-stone-600 font-sans mt-1 pl-2 border-l-2 border-stone-300">
                          Note: "{cartItem.notes}"
                        </div>
                      )}
                    </div>
                    <span className="font-mono text-xs font-bold text-stone-700 sm:text-right">
                      ${(cartItem.item.price * cartItem.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Simulator Speed Control */}
            <div className="mt-4 pt-4 border-t border-stone-100 flex justify-between items-center">
              <p className="text-[11px] font-mono text-stone-500">
                🌱 Pro culinary tip: Wait ~13s to advance or close this order to clear tracking.
              </p>
              <button
                id="clear-tracking-btn"
                onClick={() => setCurrentOrder(null)}
                className="px-3 py-1.5 text-xs font-sans font-medium text-stone-500 hover:text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
              >
                Close Tracking Dashboard
              </button>
            </div>
          </div>
        )}

        {/* Tabbed Navigation Component */}
        <div id="tab-controls" className="flex items-center border-b border-stone-200 pb-1.5 gap-2 overflow-x-auto whitespace-nowrap mb-6 [&::-webkit-scrollbar]:hidden">
          <button
            id="tab-btn-menu"
            onClick={() => setActiveTab('menu')}
            className={`px-4 sm:px-6 py-3 font-sans text-sm font-bold tracking-tight rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'menu' 
                ? 'bg-[#1C1917] text-white shadow-sm' 
                : 'text-stone-600 hover:text-[#1C1917] hover:bg-stone-100'
            }`}
          >
            <Utensils className="w-4 h-4 text-amber-500" />
            Standard Gourmet Menu
          </button>
          
          <button
            id="tab-btn-planner"
            onClick={() => setActiveTab('planner')}
            className={`px-4 sm:px-6 py-3 font-sans text-sm font-bold tracking-tight rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'planner' 
                ? 'bg-[#1C1917] text-white shadow-sm' 
                : 'text-stone-600 hover:text-[#1C1917] hover:bg-stone-100'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            AI Dynamic Meal Planner
          </button>

          <button
            id="tab-btn-atelier"
            onClick={() => setActiveTab('atelier')}
            className={`px-4 sm:px-6 py-3 font-sans text-sm font-bold tracking-tight rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'atelier' 
                ? 'bg-[#1C1917] text-white shadow-sm' 
                : 'text-stone-600 hover:text-[#1C1917] hover:bg-stone-100'
            }`}
          >
            <ChefHat className="w-4.5 h-4.5 text-amber-500" />
            AI Chef Recipe Atelier
          </button>

          <button
            id="tab-btn-wishlist"
            onClick={() => setActiveTab('wishlist')}
            className={`px-4 sm:px-6 py-3 font-sans text-sm font-bold tracking-tight rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'wishlist' 
                ? 'bg-[#1C1917] text-white shadow-sm' 
                : 'text-stone-600 hover:text-[#1C1917] hover:bg-stone-100'
            }`}
          >
            <Heart className={`w-4 h-4 ${menu.some(item => favoriteIds[item.id]) ? 'text-red-500 fill-red-500 animate-pulse' : 'text-stone-500'}`} />
            <span>My Wishlist</span>
            {menu.filter(item => favoriteIds[item.id]).length > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-sans font-black px-1.5 py-0.5 rounded-full ml-1 min-w-[16px] h-4.5 flex items-center justify-center">
                {menu.filter(item => favoriteIds[item.id]).length}
              </span>
            )}
          </button>

          <button
            id="tab-btn-history"
            onClick={() => setActiveTab('history')}
            className={`px-4 sm:px-6 py-3 font-sans text-sm font-bold tracking-tight rounded-xl flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'history' 
                ? 'bg-[#1C1917] text-white shadow-sm' 
                : 'text-stone-600 hover:text-[#1C1917] hover:bg-stone-100'
            }`}
          >
            <History className="w-4 h-4 text-amber-500" />
            <span>Order History</span>
            {pastOrders.length > 0 && (
              <span className="bg-stone-500 text-white text-[10px] font-sans font-black px-1.5 py-0.5 rounded-full ml-1 min-w-[16px] h-4.5 flex items-center justify-center">
                {pastOrders.length}
              </span>
            )}
          </button>
        </div>

        {/* ==================== TAB 1 STATEMENT: STANDARD MENU ==================== */}
        {activeTab === 'menu' && (
          <div id="tab-menu-content">
            
            {/* Category Filter Pills */}
            <div id="menu-category-pills" className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden">
              {categories.map((cat) => (
                <button
                  id={`category-pill-${cat}`}
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold tracking-tight transition-all cursor-pointer border ${
                    selectedCategory === cat
                      ? 'bg-amber-100 text-amber-900 border-amber-300'
                      : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Menu Grid */}
            <div id="menu-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMenu.length === 0 ? (
                <div id="empty-menu-indicator" className="col-span-full py-16 text-center bg-white rounded-3xl border border-stone-200/60 p-6">
                  <Heart className="w-12 h-12 text-amber-400 mx-auto opacity-70 animate-pulse" />
                  <h4 className="font-sans font-bold text-stone-800 mt-4">No menu items under "{selectedCategory}" yet.</h4>
                  <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto text-center">
                    Use our **Cravebot Chat** or the **Custom Chef Atelier** to synthesize dynamic new dishes and populate this area!
                  </p>
                </div>
              ) : (
                filteredMenu.map((item) => {
                  const isFavorited = favoriteIds[item.id] || false;
                  // Dynamic icon styling purely from visual design
                  return (
                    <div 
                      key={item.id} 
                      id={`menu-card-${item.id}`}
                      className="group bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 hover:border-amber-400/80 transition-all shadow-xs hover:shadow-md flex flex-col justify-between overflow-hidden"
                    >
                      <div>
                        {/* Food Image */}
                        <div className="w-full h-44 rounded-xl overflow-hidden mb-4 relative bg-stone-100 border border-stone-100">
                          <img 
                            src={item.imageUrl || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80`} 
                            alt={item.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                            referrerPolicy="no-referrer"
                          />
                          {item.isAiGenerated && (
                            <span className="absolute top-2 left-2 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-900 text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1">
                              <Sparkles className="w-2.5 h-2.5 animate-pulse" /> AI Custom
                            </span>
                          )}
                        </div>

                        {/* Upper Card Metadata */}
                        <div className="flex justify-between items-start gap-4">
                          <span className="text-[10px] uppercase font-mono tracking-widest bg-stone-100 text-stone-600 font-bold px-2 py-0.5 rounded">
                            {item.category}
                          </span>
                          
                          {/* Favorite button */}
                          <div className="flex items-center gap-2">
                            {item.isAiGenerated && (
                              <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded flex items-center gap-1">
                                <Sparkles className="w-3 h-3 text-amber-500" /> AI Recipe
                              </span>
                            )}
                            <button 
                              id={`toggle-favorite-${item.id}`}
                              onClick={() => handleFavoriteToggle(item.id)}
                              className="p-1.5 hover:bg-stone-50 rounded-full text-stone-400 hover:text-red-500 transition-colors cursor-pointer"
                            >
                              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
                            </button>
                          </div>
                        </div>

                        {/* Title and Price */}
                        <div className="flex justify-between items-start mt-3">
                          <h4 className="font-sans font-bold text-base text-[#1C1917] leading-snug group-hover:text-amber-800 transition-colors">
                            {item.name}
                          </h4>
                          <span className="font-sans font-black text-base text-stone-900 shrink-0 ml-4 border-b border-amber-500/10">
                            ${item.price.toFixed(2)}
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-stone-500 leading-relaxed mt-2 line-clamp-3">
                          {item.description}
                        </p>

                        {/* Culinary tags */}
                        {item.tags && item.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-3">
                            {item.tags.map((tag) => (
                              <span 
                                key={tag} 
                                className="text-[9px] font-mono text-stone-500 bg-stone-50 border border-stone-200 px-1.5 py-0.5 rounded-sm uppercase tracking-wider font-semibold"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Footer Actions */}
                      <div className="flex items-center justify-between mt-5 pt-3.5 border-t border-stone-100">
                        {/* Calories Status */}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1 text-stone-500">
                            <Flame className="w-3.5 h-3.5 text-amber-600" />
                            <span className="text-[11px] font-mono">{item.calories} cal</span>
                          </div>
                          <div className="flex items-center gap-1 text-stone-500 border-l border-stone-200 pl-3">
                            <Clock className="w-3.5 h-3.5" />
                            <span className="text-[11px] font-mono">{item.prepTime}m</span>
                          </div>
                        </div>

                        {/* Add or count button */}
                        {(() => {
                          const cartItem = cart.find((x) => x.item.id === item.id);
                          const qty = cartItem ? cartItem.quantity : 0;
                          if (qty > 0) {
                            return (
                              <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl border border-stone-200">
                                <button
                                  id={`card-qty-dec-${item.id}`}
                                  onClick={(e) => { e.stopPropagation(); handleUpdateQty(item.id, -1); }}
                                  className="w-7 h-7 flex items-center justify-center hover:bg-white rounded-lg text-stone-600 hover:text-red-600 transition-all cursor-pointer border border-transparent hover:border-stone-200"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="font-sans font-extrabold text-xs px-2 text-stone-900 select-none min-w-[12px] text-center">
                                  {qty}
                                </span>
                                <button
                                  id={`card-qty-inc-${item.id}`}
                                  onClick={(e) => { e.stopPropagation(); handleAddToCart(item, 1); }}
                                  className="w-7 h-7 flex items-center justify-center hover:bg-white rounded-lg text-stone-600 hover:text-amber-800 transition-all cursor-pointer border border-transparent hover:border-stone-200"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          }
                          return (
                            <button
                              id={`add-to-cart-${item.id}`}
                              onClick={() => handleAddToCart(item)}
                              className="px-3.5 py-1.5 bg-stone-50 hover:bg-[#1C1917] hover:text-white text-[#1C1917] border border-stone-200 hover:border-stone-800 text-xs font-sans font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" /> Add
                            </button>
                          );
                        })()}
                      </div>

                    </div>
                  );
                })
              )}
            </div>

            {/* Micro FAQ or Prompt Suggestion */}
            <div id="ai-chat-prompt-banner" className="bg-stone-50 rounded-2xl border border-stone-200 p-5 mt-10 text-center max-w-2xl mx-auto">
              <span className="text-[11px] uppercase tracking-wider font-mono bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded font-bold">Chef Tip</span>
              <p className="text-xs text-stone-600 font-medium leading-relaxed mt-2">
                "Not finding exactly what you are craving? Simply slide open the **Cravebot Concierge** on the top right to invent a completely proprietary dish in sweet harmony with your thoughts!"
              </p>
            </div>

          </div>
        )}


        {/* ==================== TAB 2 STATEMENT: AI MEAL PLANNER ==================== */}
        {activeTab === 'planner' && (
          <div id="tab-planner-content" className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Input Form Column */}
            <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-amber-50 rounded-lg">
                  <Sparkles className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-base text-[#1C1917]">Crave Planner</h3>
                  <p className="text-[11px] text-stone-500">Custom curation in real time</p>
                </div>
              </div>

              <form onSubmit={handleGeneratePlan} id="meal-plan-form" className="space-y-4">
                {/* Diet */}
                <div>
                  <label htmlFor="planner-diet" className="block text-xs font-mono font-bold text-stone-500 uppercase tracking-wider mb-1.5">Diet Theme</label>
                  <select
                    id="planner-diet"
                    value={diet}
                    onChange={(e) => setDiet(e.target.value)}
                    className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
                  >
                    <option value="">No Special Restriction (Elite Omnivore)</option>
                    <option value="Vegan">Strict Vegan (Plant-Based Excellence)</option>
                    <option value="Keto">Ketogenic (High Fat, Low Carb)</option>
                    <option value="Paleo">Paleolithic (Unprocessed Primal)</option>
                    <option value="Gluten-Free">Gluten-Free Safe</option>
                    <option value="Halal">Premium Halal</option>
                    <option value="Low-Calorie">Light & Energizing</option>
                  </select>
                </div>

                {/* Calorie Ceiling */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label htmlFor="planner-calories" className="block text-xs font-mono font-bold text-[#57534E] uppercase tracking-wider">Calorie Target</label>
                    <span className="text-[11px] font-mono text-amber-700 font-bold">{calories} kCal max</span>
                  </div>
                  <input
                    id="planner-calories"
                    type="range"
                    min="300"
                    max="1200"
                    step="50"
                    value={calories}
                    onChange={(e) => setCalories(Number(e.target.value))}
                    className="w-full accent-[#1C1917] cursor-pointer"
                  />
                </div>

                {/* Vibe & Mood */}
                <div>
                  <label htmlFor="planner-mood" className="block text-xs font-mono font-bold text-[#57534E] uppercase tracking-wider mb-1.5">Your Current Mood & Energy</label>
                  <input
                    id="planner-mood"
                    type="text"
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                    placeholder="E.g. Exhausted and cold, or Seeking hyper spicy excitement!"
                    className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
                  />
                  <p className="text-[10px] text-[#A8A29E] mt-1 font-sans">
                    Our AI parses natural syntax to curate foods that elevate mental wellness!
                  </p>
                </div>

                {/* Allergies */}
                <div>
                  <label htmlFor="planner-allergies" className="block text-xs font-mono font-bold text-[#57534E] uppercase tracking-wider mb-1.5">Allergens to Avoid</label>
                  <input
                    id="planner-allergies"
                    type="text"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    placeholder="E.g. peanuts, dairy, shellfish (comma sep)"
                    className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>

                {/* Submit Panel */}
                <button
                  id="planner-submit-btn"
                  type="submit"
                  disabled={planLoading}
                  className="w-full py-3 bg-[#1C1917] hover:bg-stone-800 text-white rounded-xl text-xs font-sans font-bold flex items-center justify-center gap-2 tracking-wide cursor-pointer disabled:opacity-50"
                >
                  {planLoading ? (
                    <>
                      <Compass className="w-4 h-4 animate-spin text-amber-400" />
                      Weaving Culinary Telemetry...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                      Curate My Menu
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Results Column */}
            <div className="lg:col-span-2 space-y-5">
              
              {planError && (
                <div id="planner-error-alert" className="p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-semibold text-xs text-orange-800">Connection Standard</h5>
                    <p className="text-[11px] text-orange-700 leading-normal mt-0.5">{planError}</p>
                  </div>
                </div>
              )}

              {plannerResults.length === 0 ? (
                <div id="planner-empty-state" className="bg-white rounded-3xl border border-stone-200 p-8 text-center min-h-[350px] flex flex-col items-center justify-center">
                  <Compass className="w-12 h-12 text-stone-300 animate-spin" style={{ animationDuration: '4s' }} />
                  <h4 className="font-sans font-bold text-[#1C1917] mt-4">Awaiting Curation Instructions</h4>
                  <p className="text-xs text-stone-500 tracking-normal mt-1 max-w-sm">
                    Enter your diet targets, mood indicators, and restriction parameters, then click the curating button to produce your customized meals.
                  </p>
                </div>
              ) : (
                <div id="planner-results" className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-sans font-extrabold text-[#1C1917] text-sm uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500" /> Curated Dining Sets ({plannerResults.length})
                    </h4>
                    <span className="text-[10px] font-mono text-emerald-600 font-bold uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 opacity-90">
                      Validated Nutrients
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {plannerResults.map((item, index) => (
                      <div 
                        key={item.id || index} 
                        id={`planner-card-${index}`}
                        className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-200 shadow-xs hover:shadow-md hover:border-amber-400 transition-all flex flex-col justify-between"
                      >
                        <div>
                          {/* Planned Food Image */}
                          <div className="w-full h-36 rounded-xl overflow-hidden mb-4 relative bg-stone-100 border border-stone-100">
                            <img 
                              src={item.imageUrl || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80`} 
                              alt={item.name} 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <span className="absolute top-2 left-2 bg-emerald-600 text-white text-[8px] font-mono tracking-wider uppercase px-2 py-0.5 rounded-md shadow-xs">
                              Balanced Metrics
                            </span>
                          </div>

                          <div className="flex justify-between items-start gap-4">
                            <span className="text-[9px] font-mono bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded uppercase font-semibold">
                              AI Diet Custom
                            </span>
                            <span className="font-sans font-black text-sm text-amber-900">
                              ${item.price.toFixed(2)}
                            </span>
                          </div>

                          <h5 className="font-sans font-bold text-sm text-[#1C1917] mt-3 whitespace-normal">
                            {item.name}
                          </h5>
                          
                          <p className="text-stone-500 text-[11px] leading-relaxed mt-1.5">
                            {item.description}
                          </p>

                          {item.remarks && (
                            <div className="bg-stone-50 rounded-lg p-2.5 mt-3 border-l-2 border-amber-400 text-[10px] text-stone-600 italic">
                              "{item.remarks}"
                            </div>
                          )}

                          <div className="flex flex-wrap gap-1 mt-3">
                            {item.tags?.map((t: string) => (
                              <span key={t} className="text-[9px] font-mono bg-stone-50 text-stone-600 px-1.5 py-0.5 rounded border border-stone-200 uppercase">
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-4 pt-3 border-t border-stone-100">
                          <span className="text-[10px] font-mono text-stone-500 block">
                            🔥 {item.calories}Cal • 🕒 {item.prepTime}m
                          </span>
                          {(() => {
                            const cartItem = cart.find((x) => x.item.id === item.id);
                            const qty = cartItem ? cartItem.quantity : 0;
                            if (qty > 0) {
                              return (
                                <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-lg border border-stone-200">
                                  <button
                                    id={`card-qty-dec-${item.id || index}`}
                                    onClick={(e) => { e.stopPropagation(); handleUpdateQty(item.id, -1); }}
                                    className="w-6 h-6 flex items-center justify-center hover:bg-white rounded-md text-stone-600 hover:text-red-600 transition-all cursor-pointer border border-transparent hover:border-stone-200"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="font-sans font-extrabold text-xs px-1 text-stone-900 select-none min-w-[12px] text-center">
                                    {qty}
                                  </span>
                                  <button
                                    id={`card-qty-inc-${item.id || index}`}
                                    onClick={(e) => { e.stopPropagation(); handleAddToCart(item, 1); }}
                                    className="w-6 h-6 flex items-center justify-center hover:bg-white rounded-md text-stone-600 hover:text-amber-800 transition-all cursor-pointer border border-transparent hover:border-stone-200"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              );
                            }
                            return (
                              <button
                                id={`add-plan-item-${index}`}
                                onClick={() => handleAddAiPlanToCart(item)}
                                className="px-3 py-1 bg-[#1C1917] hover:bg-amber-600 text-white hover:text-[#1C1917] text-xs font-sans font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" /> Order
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="text-[10px] font-mono text-[#78716C] text-center mt-3">
                    ✔ Nutrients parsed by Gemini-3.5-flash with Michelin gourmet profile context.
                  </p>
                </div>
              )}

            </div>

          </div>
        )}


        {/* ==================== TAB 3 STATEMENT: AI CHEF ATELIER ==================== */}
        {activeTab === 'atelier' && (
          <div id="tab-atelier-content" className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Left form inputs column */}
            <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-stone-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-amber-50 rounded-lg">
                  <ChefHat className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-base text-[#1C1917]">Chef Atelier</h3>
                  <p className="text-[11px] text-stone-500">Seed-invent custom formulations</p>
                </div>
              </div>

              <form onSubmit={handleInventRecipe} id="recipe-builder-form" className="space-y-4">
                {/* Core Ingredients */}
                <div>
                  <label htmlFor="atelier-ingredients" className="block text-xs font-mono font-bold text-[#57534E] uppercase tracking-wider mb-1.5">Seed Ingredients</label>
                  <textarea
                    id="atelier-ingredients"
                    rows={3}
                    value={atelierIngredients}
                    onChange={(e) => setAtelierIngredients(e.target.value)}
                    placeholder="E.g. smoked salmon, dill, quail egg, capers"
                    className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                  <p className="text-[10px] text-[#A8A29E] mt-1 font-sans">
                    List what's in your house or specific ingredients you absolute wish to eat.
                  </p>

                  {/* Indian & Gourmet Preset Seeds */}
                  <div className="mt-2.5">
                    <span className="text-[9px] font-mono font-bold text-amber-800 block uppercase tracking-wider mb-1">
                      🇮🇳 Pure Indian Culinary Presets (Tap to Seed)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setAtelierIngredients('Paneer cubes, bell peppers, diced onions, kasoori methi, thick greek yogurt');
                          setAtelierStyle('Royal Indian Spices & Tandoor');
                        }}
                        className="px-2 py-1 text-[10px] font-sans font-medium bg-[#FAFAF9] hover:bg-amber-50 text-stone-700 hover:text-amber-900 border border-stone-200 rounded-lg cursor-pointer transition-colors flex items-center gap-1 select-none"
                      >
                        Paneer Tikka Seed
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAtelierIngredients('Saffron grains, long basmati rice, caramelized shallots, fresh organic mint, gold leaves, cardamom powder');
                          setAtelierStyle('Royal Indian Spices & Tandoor');
                        }}
                        className="px-2 py-1 text-[10px] font-sans font-medium bg-[#FAFAF9] hover:bg-amber-50 text-stone-700 hover:text-amber-900 border border-stone-200 rounded-lg cursor-pointer transition-colors flex items-center gap-1 select-none"
                      >
                        Shahi Biryani Grains
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAtelierIngredients('Boiled chickpeas (chole), roma tomato, ginger shards, sweet dates chutney, tangy chaat masala');
                          setAtelierStyle('Fiery Street Foods');
                        }}
                        className="px-2 py-1 text-[10px] font-sans font-medium bg-[#FAFAF9] hover:bg-amber-50 text-stone-700 hover:text-amber-900 border border-stone-200 rounded-lg cursor-pointer transition-colors flex items-center gap-1 select-none"
                      >
                        Mumbai Street Chaat
                      </button>
                    </div>
                  </div>
                </div>

                {/* Cuisine Style selection */}
                <div>
                  <label htmlFor="atelier-style" className="block text-xs font-mono font-bold text-[#57534E] uppercase tracking-wider mb-1.5">Cuisine Philosophy STYLE</label>
                  <select
                    id="atelier-style"
                    value={atelierStyle}
                    onChange={(e) => setAtelierStyle(e.target.value)}
                    className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-hidden focus:ring-1"
                  >
                    <option value="Royal Indian Spices & Tandoor">Royal Indian Spices (Aromatic, charred, slow-simmered)</option>
                    <option value="Molecular Gastronomy Fusion">Gastronomy Fusion (Deconstructed & Whipped)</option>
                    <option value="Italian Rustic Elegance">Rustic Italian (Classic hand-pulled reduction)</option>
                    <option value="Japanese Zen Minimalism">Japanese Zen (Delicate, fresh water balancing)</option>
                    <option value="Fiery Street Foods">Exotic Hot & Spicy (Rich capsaicins & crisps)</option>
                    <option value="Warm Cozy Comfort">Cozy Comfort Style (Thick stocks & brownings)</option>
                  </select>
                </div>

                {/* Constraints */}
                <div>
                  <label htmlFor="atelier-constraints" className="block text-xs font-mono font-bold text-[#57534E] uppercase tracking-wider mb-1.5">Special Limit or Requests</label>
                  <input
                    id="atelier-constraints"
                    type="text"
                    value={atelierConstraint}
                    onChange={(e) => setAtelierConstraint(e.target.value)}
                    placeholder="E.g. low-sodium, under 20 minutes, no dairy"
                    className="w-full text-stone-800 bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-hidden"
                  />
                </div>

                <button
                  id="atelier-submit-btn"
                  type="submit"
                  disabled={atelierLoading}
                  className="w-full py-3 bg-[#1C1917] hover:bg-stone-800 text-white rounded-xl text-xs font-sans font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {atelierLoading ? (
                    <>
                      <Compass className="w-4 h-4 animate-spin text-amber-500" />
                      Engineering Custom Recipe...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      Assemble Masterpiece Formulation
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right generated card results column */}
            <div className="lg:col-span-2 space-y-4">
              
              {atelierError && (
                <div id="atelier-error-box" className="p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-2 text-stone-700">
                  <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 shrink-0" />
                  <div>
                    <h5 className="font-semibold text-xs text-orange-850">Atelier Sync Option</h5>
                    <p className="text-[11px] text-orange-700 leading-normal mt-0.5">{atelierError}</p>
                  </div>
                </div>
              )}

              {!atelierRecipe ? (
                <div id="atelier-empty-state" className="bg-white rounded-3xl border border-stone-200 p-8 text-center min-h-[350px] flex flex-col items-center justify-center">
                  <ChefHat className="w-12 h-12 text-stone-300 animate-pulse" />
                  <h4 className="font-sans font-bold text-[#1C1917] mt-4">Atelier Forge is Unheated</h4>
                  <p className="text-xs text-stone-500 mt-1 max-w-sm">
                    Feed raw ingredients and philosophy inputs to watch the AI draft a complete structured recipe card, calculate calorie counts, and package it for order checkout!
                  </p>
                </div>
              ) : (
                <div id="atelier-card" className="bg-white border-2 border-amber-400 shadow-md rounded-3xl p-6 sm:p-8 relative overflow-hidden">
                  
                  {/* Atelier Chef Banner */}
                  <div className="w-full h-44 rounded-2xl overflow-hidden mb-5 relative bg-stone-100 border border-stone-200">
                    <img 
                      src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=700&q=80" 
                      alt="Artisan Chef Kitchen Space" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  </div>

                  {/* Visual corner ribbon */}
                  <div className="absolute top-0 right-0 bg-amber-400 text-[#1C1917] hover:bg-[#1C1917] px-8 py-1.5 rounded-bl-3xl font-mono text-[9px] font-bold tracking-widest uppercase text-center select-none shadow-xs">
                    ★ GOURMET PATENT
                  </div>

                  <div>
                    <p className="text-[10px] font-mono tracking-widest font-black text-amber-900 uppercase">
                      Formula invented in real time
                    </p>
                    <h3 className="font-sans font-black text-xl sm:text-2xl text-[#1C1917] mt-1.5 tracking-tight">
                      {atelierRecipe.recipeName}
                    </h3>
                    <p className="text-[#57534E] text-xs leading-relaxed mt-2.5 font-medium max-w-xl">
                      {atelierRecipe.description}
                    </p>
                  </div>

                  {/* Culinary Metrics Grid */}
                  <div className="grid grid-cols-3 gap-3 my-5 py-3 border-y border-stone-100">
                    <div className="text-center">
                      <span className="text-[10px] font-mono text-stone-500 block uppercase">Calories</span>
                      <span className="font-sans font-extrabold text-sm text-[#1C1917]">{atelierRecipe.calories} cal</span>
                    </div>
                    <div className="text-center border-x border-stone-100">
                      <span className="text-[10px] font-mono text-stone-500 block uppercase">Prep Time</span>
                      <span className="font-sans font-extrabold text-sm text-[#1C1917]">{atelierRecipe.prepTime} min</span>
                    </div>
                    <div className="text-center">
                      <span className="text-[10px] font-mono text-stone-500 block uppercase">Est. Value</span>
                      <span className="font-sans font-black text-sm text-[#1C1917] text-amber-800">${(atelierRecipe.price || 17.50).toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Curated steps */}
                  <div>
                    <h5 className="text-[11px] font-mono font-bold text-stone-500 uppercase tracking-widest mb-2.5">Atelier Culinary Blueprint</h5>
                    <ol className="list-decimal pl-4.5 space-y-2">
                      {atelierRecipe.instructions?.map((step: string, sIdx: number) => (
                        <li key={sIdx} className="text-xs text-stone-700 leading-relaxed font-sans">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Chef secret advice */}
                  {atelierRecipe.secretChefTip && (
                    <div className="bg-amber-50/50 border border-amber-200/80 rounded-2xl p-4 mt-5">
                      <h6 className="text-[11px] font-mono font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-spin" style={{ animationDuration: '3s' }} />
                        Exclusive Secret Chef Tip
                      </h6>
                      <p className="text-xs text-stone-700 italic leading-relaxed mt-1">
                        "{atelierRecipe.secretChefTip}"
                      </p>
                    </div>
                  )}

                  {/* Atelier checkout handler */}
                  <div className="flex items-center justify-between gap-4 mt-6 pt-5 border-t border-stone-100">
                    <div className="flex flex-wrap gap-1">
                      {atelierRecipe.tags?.map((t: string) => (
                        <span key={t} className="text-[9px] font-mono bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded border border-stone-200 font-bold uppercase">
                          {t}
                        </span>
                      ))}
                    </div>

                    <button
                      id="order-atelier-btn"
                      onClick={handleAddAtelierToCart}
                      className="px-5 py-3 bg-[#1C1917] hover:bg-amber-600 text-white hover:text-[#1C1917] font-sans font-black text-xs rounded-xl tracking-tight transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" /> Cook & Order This for ${(atelierRecipe.price || 17.50).toFixed(2)}
                    </button>
                  </div>

                </div>
              )}

            </div>

          </div>
        )}

        {/* ==================== TAB 4 STATEMENT: WISHLIST ==================== */}
        {activeTab === 'wishlist' && (
          <div id="tab-wishlist-content" className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div>
                <h3 className="font-sans font-black text-lg text-[#1C1917] flex items-center gap-2">
                  <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                  Your Gourmet Wishlist
                </h3>
                <p className="text-xs text-stone-500 mt-1">Direct access to your curated lifetime culinary choices</p>
              </div>
              <span className="text-xs font-mono bg-stone-100 text-stone-750 px-3 py-1 rounded-full font-bold border border-stone-200">
                {menu.filter(item => favoriteIds[item.id]).length} Saved Items
              </span>
            </div>

            {menu.filter(item => favoriteIds[item.id]).length === 0 ? (
              <div id="empty-wishlist-indicator" className="py-20 text-center bg-white rounded-3xl border border-stone-200/60 p-8 max-w-lg mx-auto shadow-xs">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto text-red-500 mb-4 animate-bounce">
                  <Heart className="w-8 h-8" />
                </div>
                <h4 className="font-sans font-bold text-stone-900 text-sm">Your Wishlist is Empty</h4>
                <p className="text-xs text-stone-500 mt-2 leading-relaxed">
                  Tap the heart icon (<Heart className="w-3.5 h-3.5 inline mx-0.5 text-stone-400" />) on any fine cuisine inside the Standard Gourmet Menu or those cooked up by Cravebot Concierge to save them for quick reference.
                </p>
                <button
                  id="go-back-to-menu-btn"
                  onClick={() => setActiveTab('menu')}
                  className="mt-6 px-5 py-2.5 bg-[#1C1917] hover:bg-stone-800 text-white rounded-xl text-xs font-sans font-bold transition-colors cursor-pointer"
                >
                  Explore Standard Gourmet Menu
                </button>
              </div>
            ) : (
              <div id="wishlist-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menu.filter(item => favoriteIds[item.id]).map((item) => {
                  const isFavorited = favoriteIds[item.id] || false;
                  return (
                    <div 
                      key={item.id} 
                      id={`wishlist-card-${item.id}`}
                      className="group bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 hover:border-amber-400/80 transition-all shadow-xs hover:shadow-md flex flex-col justify-between overflow-hidden animate-fade-in"
                    >
                      <div>
                        {/* Food Image */}
                        <div className="w-full h-40 rounded-xl overflow-hidden mb-4 relative bg-stone-100 border border-stone-100">
                          <img 
                            src={item.imageUrl || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80`} 
                            alt={item.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                            referrerPolicy="no-referrer"
                          />
                          {item.isAiGenerated && (
                            <span className="absolute top-2 left-2 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-900 text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1">
                              <Sparkles className="w-2.5 h-2.5" /> AI Custom
                            </span>
                          )}
                        </div>

                        {/* Upper Card Metadata */}
                        <div className="flex justify-between items-start gap-4">
                          <span className="text-[10px] uppercase font-mono tracking-widest bg-stone-100 text-stone-600 font-bold px-2 py-0.5 rounded">
                            {item.category}
                          </span>
                          
                          <button 
                            id={`wishlist-toggle-fav-${item.id}`}
                            onClick={() => handleFavoriteToggle(item.id)}
                            className="p-1.5 hover:bg-stone-50 rounded-full text-stone-400 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
                          </button>
                        </div>

                        {/* Title and Price */}
                        <div className="flex justify-between items-start mt-3">
                          <h4 className="font-sans font-bold text-base text-[#1C1917] leading-snug group-hover:text-amber-800 transition-colors">
                            {item.name}
                          </h4>
                          <span className="font-sans font-black text-base text-stone-900 shrink-0 ml-4 border-b border-amber-500/10">
                            ${item.price.toFixed(2)}
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-stone-500 leading-relaxed mt-2 line-clamp-2">
                          {item.description}
                        </p>
                      </div>

                      {/* Footer Actions */}
                      <div className="flex items-center justify-between mt-5 pt-3.5 border-t border-stone-100">
                        {/* Calories Status */}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1 text-stone-500">
                            <Flame className="w-3.5 h-3.5 text-amber-600" />
                            <span className="text-[11px] font-mono">{item.calories} cal</span>
                          </div>
                          <div className="flex items-center gap-1 text-stone-500 border-l border-stone-200 pl-3">
                            <Clock className="w-3.5 h-3.5" />
                            <span className="text-[11px] font-mono">{item.prepTime}m</span>
                          </div>
                        </div>

                        {/* Add/qty trigger button in wishlist */}
                        {(() => {
                          const cartItem = cart.find((x) => x.item.id === item.id);
                          const qty = cartItem ? cartItem.quantity : 0;
                          if (qty > 0) {
                            return (
                              <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl border border-stone-200">
                                <button
                                  id={`wishlist-qty-dec-${item.id}`}
                                  onClick={(e) => { e.stopPropagation(); handleUpdateQty(item.id, -1); }}
                                  className="w-7 h-7 flex items-center justify-center hover:bg-white rounded-lg text-stone-600 hover:text-red-600 transition-all cursor-pointer border border-transparent hover:border-stone-200"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="font-sans font-extrabold text-xs px-2 text-stone-900 select-none min-w-[12px] text-center">
                                  {qty}
                                </span>
                                <button
                                  id={`wishlist-qty-inc-${item.id}`}
                                  onClick={(e) => { e.stopPropagation(); handleAddToCart(item, 1); }}
                                  className="w-7 h-7 flex items-center justify-center hover:bg-white rounded-lg text-stone-600 hover:text-amber-800 transition-all cursor-pointer border border-transparent hover:border-stone-200"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          }
                          return (
                            <button
                              id={`wishlist-add-to-cart-${item.id}`}
                              onClick={() => handleAddToCart(item)}
                              className="px-3.5 py-1.5 bg-stone-50 hover:bg-[#1C1917] hover:text-white text-[#1C1917] border border-stone-200 hover:border-stone-800 text-xs font-sans font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" /> Add
                            </button>
                          );
                        })()}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 5 STATEMENT: ORDER HISTORY ==================== */}
        {activeTab === 'history' && (
          <div id="tab-history-content" className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div>
                <h3 className="font-sans font-black text-lg text-[#1C1917] flex items-center gap-2">
                  <History className="w-5 h-5 text-amber-600" />
                  Your Gourmet Order History
                </h3>
                <p className="text-xs text-stone-500 mt-1">Review past orders, status logs, and order your favorites again instantly</p>
              </div>
              <span className="text-xs font-mono bg-stone-100 text-stone-750 px-3 py-1 rounded-full font-bold border border-stone-200">
                {pastOrders.length} Lifetime Orders
              </span>
            </div>

            {pastOrders.length === 0 ? (
              <div id="empty-history-indicator" className="py-20 text-center bg-white rounded-3xl border border-stone-200/60 p-8 max-w-lg mx-auto shadow-xs">
                <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-600 mb-4 animate-bounce">
                  <Receipt className="w-8 h-8 animate-pulse" />
                </div>
                <h4 className="font-sans font-bold text-stone-900 text-sm">No Orders Placed Yet</h4>
                <p className="text-xs text-stone-500 mt-2 leading-relaxed">
                  Once you place orders through our confirming checkout system, your culinary journey logs will appear here for simple reordering!
                </p>
                <button
                  id="go-back-to-menu-from-history-btn"
                  onClick={() => setActiveTab('menu')}
                  className="mt-6 px-5 py-2.5 bg-[#1C1917] hover:bg-stone-800 text-white rounded-xl text-xs font-sans font-bold transition-colors cursor-pointer"
                >
                  Browse Culinary Menu
                </button>
              </div>
            ) : (
              <div id="history-list" className="space-y-6 max-w-4xl mx-auto">
                {pastOrders.map((order) => {
                  const isActive = order.status !== 'delivered';
                  return (
                    <div 
                      key={order.id} 
                      id={`history-card-${order.id}`}
                      className="bg-white rounded-2xl border border-stone-200 shadow-xs hover:border-amber-400/55 transition-all overflow-hidden p-5 sm:p-6 animate-fade-in"
                    >
                      {/* Card Header metadata */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-500">
                            Order Key:
                          </span>
                          <span className="text-xs font-mono font-black text-amber-850 py-0.5 px-2 bg-amber-50 border border-amber-200/50 rounded-md">
                            {order.id}
                          </span>
                          <span className="text-[11px] text-stone-400 font-mono">• {order.timestamp}</span>
                        </div>

                        {/* Status Badge */}
                        <div className="flex items-center gap-2">
                          {order.status === 'received' && (
                            <span className="px-2.5 py-1 text-[10px] font-bold font-sans uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 rounded-lg flex items-center gap-1">
                              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" /> Received
                            </span>
                          )}
                          {order.status === 'preparing' && (
                            <span className="px-2.5 py-1 text-[10px] font-bold font-sans uppercase tracking-wider bg-orange-50 text-orange-800 border border-orange-200 rounded-lg flex items-center gap-1">
                              <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" /> Kitchen Preparing
                            </span>
                          )}
                          {order.status === 'dispatched' && (
                            <span className="px-2.5 py-1 text-[10px] font-bold font-sans uppercase tracking-wider bg-sky-50 text-sky-850 border border-sky-200 rounded-lg flex items-center gap-1">
                              <Bike className="w-3.5 h-3.5 text-sky-600 animate-bounce" /> Courier En Route
                            </span>
                          )}
                          {order.status === 'delivered' && (
                            <span className="px-2.5 py-1 text-[10px] font-bold font-sans uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg flex items-center gap-1">
                              <Check className="w-3.5 h-3.5 text-emerald-600" /> Served & Ready
                            </span>
                          )}

                          {isActive && (
                            <button
                              id={`track-active-order-${order.id}`}
                              onClick={() => {
                                setCurrentOrder(order);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                triggerAlert('info', `Now tracking Order ${order.id} live on your dashboard!`);
                              }}
                              className="text-[10px] font-sans font-bold bg-[#1C1917] hover:bg-stone-850 text-white rounded-lg px-2.5 py-1 transition-colors cursor-pointer select-none"
                            >
                              Track Live
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Items in the Order */}
                      <div className="py-4 space-y-3.5">
                        {order.items.map((cartItem, cIdx) => (
                          <div 
                            key={`${order.id}-item-${cartItem.item.id}-${cIdx}`}
                            className="flex items-center justify-between gap-4 py-1"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-stone-100 border border-stone-100">
                                <img
                                  src={cartItem.item.imageUrl || 'https://images.unsplash.com/photo-1546272987-2051f2e911c1?auto=format&fit=crop&w=200&q=80'}
                                  alt={cartItem.item.name}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <div className="min-w-0">
                                <h5 className="font-sans font-bold text-xs text-stone-900 truncate">
                                  {cartItem.item.name}
                                </h5>
                                <div className="flex flex-wrap gap-1.5 mt-0.5 items-center">
                                  <span className="text-[10px] text-stone-500 font-mono">
                                    Qty: <span className="font-sans font-bold text-stone-800">{cartItem.quantity}</span>
                                  </span>
                                  <span className="text-[10px] text-stone-400 font-mono">•</span>
                                  <span className="text-[10px] text-stone-600 font-sans">
                                    ${(cartItem.item.price).toFixed(2)} each
                                  </span>
                                  {cartItem.removedIngredients && cartItem.removedIngredients.length > 0 && (
                                    <span className="text-[9px] font-mono text-red-650 bg-red-55 border border-red-100 px-1.5 py-0.5 rounded uppercase font-bold shrink-0">
                                      No {cartItem.removedIngredients.join(', ')}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <span className="font-sans font-extrabold text-xs text-stone-800 shrink-0">
                              ${(cartItem.item.price * cartItem.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Summary Breakdown & Reorder Action */}
                      <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-stone-50/50 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 p-4 sm:p-5 mt-2 rounded-b-2xl">
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
                          <span className="text-stone-500 font-sans">
                            Subtotal: <span className="font-mono font-bold text-stone-800">${order.subtotal.toFixed(2)}</span>
                          </span>
                          <span className="text-stone-500 font-sans">
                            Fee & Tax: <span className="font-mono font-bold text-stone-800">${(order.deliveryFee + order.tax).toFixed(2)}</span>
                          </span>
                          <span className="text-stone-900 font-sans font-bold text-sm bg-amber-50 px-2 py-0.5 rounded border border-amber-200/40 animate-pulse">
                            Total: <span className="font-mono font-extrabold text-amber-800">${order.total.toFixed(2)}</span>
                          </span>
                        </div>

                        {/* Reorder Button */}
                        <button
                          id={`reorder-btn-${order.id}`}
                          onClick={() => handleReorder(order)}
                          className="px-4 py-2 bg-[#1C1917] hover:bg-amber-600 text-white hover:text-[#1C1917] rounded-xl text-xs font-sans font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Order Again</span>
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </main>

      {/* ==================== CART PANEL SIDE DRAWER ==================== */}
      <div 
        id="shopping-cart-drawer"
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col border-l border-stone-200 transition-transform duration-300 ease-in-out ${
          cartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-600" />
            <span className="font-sans font-bold text-[#1C1917] text-base">Your Gourmet Selection</span>
          </div>
          <button 
            id="close-cart"
            className="p-1 text-stone-400 hover:text-stone-700 rounded-full cursor-pointer" 
            onClick={() => setCartOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List of Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50">
          {cart.length === 0 ? (
            <div id="cart-empty-guidance" className="py-20 text-center space-y-3">
              <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto" />
              <h4 className="font-sans font-bold text-stone-800 text-sm">Your gourmet palette is empty</h4>
              <p className="text-xs text-stone-500 max-w-xs mx-auto">
                Explore our **Standard Gourmet Menu**, ask Cravebot for pairings, or formulate seed recipes in the **Chef Atelier** to begin!
              </p>
            </div>
          ) : (
            cart.map((cartItem) => {
              const itemTotal = cartItem.item.price * cartItem.quantity;
              return (
                <div 
                  key={cartItem.item.id} 
                  id={`cart-row-${cartItem.item.id}`}
                  className="bg-white rounded-xl p-3 border border-stone-200/80 shadow-xs flex flex-col gap-2.5"
                >
                  <div className="flex gap-3">
                    {/* Thumbnail Image */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-stone-100 border border-stone-100">
                      <img 
                        src={cartItem.item.imageUrl || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=150&q=80`} 
                        alt={cartItem.item.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <span className="text-[9px] uppercase font-mono tracking-widest bg-stone-100 text-[#57534E] px-1.5 py-0.5 rounded">
                        {cartItem.item.category}
                      </span>
                      <h5 className="font-sans font-bold text-xs text-[#1C1917] mt-1.5 truncate">{cartItem.item.name}</h5>
                      <p className="text-[11px] text-stone-500 font-mono mt-0.5">${cartItem.item.price.toFixed(2)} each</p>
                      
                      {/* Item Notes input */}
                      <input
                        id={`notes-input-${cartItem.item.id}`}
                        type="text"
                        placeholder="Chef instructions: eg. extra hot, dressing separate"
                        value={instructions[cartItem.item.id] || ''}
                        onChange={(e) => setInstructions(prev => ({ ...prev, [cartItem.item.id]: e.target.value }))}
                        className="w-full text-[10px] text-stone-700 mt-2 bg-stone-50 border border-stone-200 rounded px-1.5 py-1 focus:outline-hidden"
                      />
                    </div>

                    <div className="flex flex-col justify-between items-end shrink-0">
                      <button 
                        id={`cart-remove-${cartItem.item.id}`}
                        onClick={() => handleRemoveFromCart(cartItem.item.id)}
                        className="text-stone-400 hover:text-red-500 p-1 rounded-full cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="flex items-center gap-2 mt-4 bg-stone-100 rounded-lg p-1">
                        <button 
                          id={`cart-qty-dec-${cartItem.item.id}`}
                          onClick={() => handleUpdateQty(cartItem.item.id, -1)} 
                          className="p-1 hover:bg-white rounded text-stone-600 transition-all"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-sans font-bold text-xs px-1 select-none">{cartItem.quantity}</span>
                        <button 
                          id={`cart-qty-inc-${cartItem.item.id}`}
                          onClick={() => handleUpdateQty(cartItem.item.id, 1)} 
                          className="p-1 hover:bg-white rounded text-stone-600 transition-all"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-sans font-black text-xs text-stone-900 mt-2">${itemTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Interactive Ingredient Customizer */}
                  {(() => {
                    const ingredients = getIngredients(cartItem.item);
                    const isExpanded = !!expandedCustomize[cartItem.item.id];
                    const removedCount = (cartItem.removedIngredients || []).length;
                    
                    return (
                      <div className="pt-2 border-t border-stone-100">
                        {/* Elegant toggle action line */}
                        <div className="flex items-center justify-between">
                          <button
                            id={`btn-customize-toggle-${cartItem.item.id}`}
                            onClick={() => {
                              setExpandedCustomize(prev => ({
                                ...prev,
                                [cartItem.item.id]: !prev[cartItem.item.id]
                              }));
                            }}
                            className="text-[11px] font-sans font-extrabold text-amber-800 hover:text-amber-950 transition-colors flex items-center gap-1 cursor-pointer select-none py-1 px-1.5 hover:bg-amber-50 rounded-lg border border-transparent hover:border-amber-200/50"
                          >
                            <SlidersHorizontal className="w-3 h-3 text-amber-600" />
                            <span>Customize Ingredients {removedCount > 0 ? `(${removedCount} excluded)` : ''}</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3 h-3 text-stone-500" />
                            ) : (
                              <ChevronDown className="w-3 h-3 text-stone-500" />
                            )}
                          </button>

                          {removedCount > 0 && !isExpanded && (
                            <span className="text-[9px] font-mono text-red-600 bg-red-50 border border-red-200/50 px-2 py-0.5 rounded font-extrabold truncate max-w-[155px]">
                              No {cartItem.removedIngredients?.join(', ')}
                            </span>
                          )}
                        </div>

                        {/* Expandable Panel */}
                        {isExpanded && (
                          <div className="mt-2 text-stone-700 bg-stone-50/70 p-2.5 rounded-xl border border-stone-200/60 transition-all duration-300">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
                                <ChefHat className="w-3.5 h-3.5" /> Tap to exclude options:
                              </span>
                              <span className="text-[9px] text-[#A8A29E] font-sans">Kitchen will adapt recipe</span>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {ingredients.map((ing) => {
                                const isRemoved = (cartItem.removedIngredients || []).includes(ing);
                                return (
                                  <button
                                    key={ing}
                                    id={`toggle-ing-${cartItem.item.id}-${ing.replace(/\s+/g, '-').toLowerCase()}`}
                                    onClick={() => handleToggleIngredient(cartItem.item.id, ing)}
                                    className={`px-2 py-0.5 rounded text-[10px] font-sans font-medium transition-all flex items-center gap-0.5 cursor-pointer border select-none ${
                                      isRemoved 
                                        ? 'bg-red-50 border-red-200 text-red-600 line-through'
                                        : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-100 hover:text-[#1C1917]'
                                    }`}
                                  >
                                    {isRemoved ? '✕ ' : ''}{ing}
                                  </button>
                                );
                              })}
                            </div>
                            {removedCount > 0 && (
                              <div className="text-[9px] font-mono text-amber-700 font-bold mt-2 flex items-center gap-1 bg-amber-50/60 px-2 py-1.5 rounded border border-amber-200/30">
                                <span className="font-sans shrink-0 text-red-600 font-extrabold">Exclusion Directive:</span> 
                                <span className="truncate uppercase font-black">OMIT {cartItem.removedIngredients?.join(', ')}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              );
            })
          )}
        </div>

        {/* Cost Summary & Checkout Form */}
        <div className="p-4 border-t border-stone-200 bg-white space-y-3.5 shadow-md">
          <div className="text-xs uppercase font-mono tracking-wider text-stone-500 font-bold">Checkout Coordinates</div>
          
          {/* Receiver Name */}
          <div>
            <label htmlFor="receiver-name-input" className="block text-[10px] text-stone-500 uppercase font-mono">Recipient Name</label>
            <input
              id="receiver-name-input"
              type="text"
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
              placeholder="Your VIP dining moniker"
              className="w-full text-stone-800 border border-stone-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 mt-1"
            />
          </div>

          <div className="space-y-1.5 text-xs pt-1.5 border-t border-stone-100">
            <div className="flex justify-between text-[#57534E]">
              <span>Cart Subtotal</span>
              <span className="font-mono text-stone-800">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#57534E]">
              <span>Gourmet Delivery Fee</span>
              <span className="font-mono text-stone-800">
                {deliveryFee === 0 ? (
                  <span className="text-emerald-600 font-bold font-mono">FREE (Premium VIP)</span>
                ) : (
                  `$${deliveryFee.toFixed(2)}`
                )}
              </span>
            </div>
            <div className="flex justify-between text-[#57534E]">
              <span>Estimated Sales Tax (8.85%)</span>
              <span className="font-mono text-stone-800">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm font-bold pt-2 border-t border-dashed border-stone-200">
              <span className="text-[#1C1917]">Ultimate Total</span>
              <span className="font-mono text-amber-900 text-base">${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            id="cart-checkout-btn"
            onClick={handlePlaceOrder}
            disabled={cart.length === 0 || isSubmittingOrder}
            className="w-full py-3.5 bg-[#1C1917] hover:bg-stone-800 text-white hover:text-amber-400 font-sans font-black text-xs tracking-wider uppercase rounded-xl transition-all cursor-pointer shadow-md disabled:opacity-40 disabled:cursor-not-allowed text-center flex items-center justify-center gap-2"
          >
            {isSubmittingOrder ? (
              <>
                <Compass className="w-4 h-4 animate-spin" /> Transmitting Digital Assets...
              </>
            ) : (
              <>
                Confirm Gourmet Dispatch Order • ${total.toFixed(2)}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Backdrop for Cart Drawer */}
      {cartOpen && (
        <div 
          onClick={() => setCartOpen(false)}
          id="cart-backdrop"
          className="fixed inset-0 bg-black/40 z-40 transition-opacity backdrop-blur-xs"
        />
      )}

      {/* Cravebot Chat Bot Sidebar Panel */}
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
