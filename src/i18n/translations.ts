export type Language = 'en' | 'hi';

export interface Translations {
  appName: string;
  appTagline: string;
  navMenu: string;
  navPlanner: string;
  navAtelier: string;
  navWishlist: string;
  navHistory: string;
  pureVegOnly: string;
  pureVegActive: string;
  searchPlaceholder: string;
  allDishes: string;
  deliveringTo: string;
  useGps: string;
  locating: string;
  askChef: string;
  cart: string;
  thali: string;
  items: string;
  item: string;
  veg: string;
  nonVeg: string;
  bestseller: string;
  aiSpecial: string;
  add: string;
  serves: string;
  mins: string;
  kcal: string;
  ingredients: string;
  customize: string;
  rating: string;
  quickAdd: string;
  
  // Hero section
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroBtnPlan: string;
  heroBtnAtelier: string;
  heroDeliveryTime: string;
  heroFreshGuarantee: string;
  
  // Categories mapping
  categories: Record<string, string>;
  
  // Spice levels
  spiceLevels: Record<string, string>;
  
  // Wishlist
  wishlistTitle: string;
  wishlistSubtitle: string;
  savedDishes: string;
  addAllToCart: string;
  emptyWishlistTitle: string;
  emptyWishlistDesc: string;
  exploreMenu: string;
  
  // Order history
  historyTitle: string;
  historySubtitle: string;
  totalOrders: string;
  lastOrderSpotlight: string;
  repeatOrderBtn: string;
  deliveredTo: string;
  paymentMode: string;
  orderNumber: string;
  placedOn: string;
  pastOrdersList: string;
  noOrdersTitle: string;
  noOrdersDesc: string;
  browseMenu: string;
  orderTotal: string;
  repeatItem: string;
  trackLive: string;
  
  // Cart Drawer
  cartTitle: string;
  clearCart: string;
  emptyCartTitle: string;
  emptyCartDesc: string;
  deliveryDestination: string;
  recipientName: string;
  recipientNamePlaceholder: string;
  kitchenDirectives: string;
  kitchenDirectivesSubtitle: string;
  directives: {
    lessSpicy: string;
    extraSpicy: string;
    jain: string;
    extraChutney: string;
    packFoil: string;
    mildKids: string;
  };
  excludeIngredients: string;
  excludeNotice: string;
  paymentMethod: string;
  paymentUpi: string;
  paymentCod: string;
  paymentCard: string;
  billSummary: string;
  subtotal: string;
  deliveryFee: string;
  free: string;
  taxes: string;
  totalPayable: string;
  placeOrderBtn: string;
  placingOrder: string;
  hygieneGuarantee: string;
  
  // Order Tracker
  liveOrderTracker: string;
  placedAt: string;
  stepReceivedTitle: string;
  stepReceivedDesc: string;
  stepPreparingTitle: string;
  stepPreparingDesc: string;
  stepDispatchedTitle: string;
  stepDispatchedDesc: string;
  stepDeliveredTitle: string;
  stepDeliveredDesc: string;
  deliveryPartner: string;
  deliveryBike: string;
  otpLabel: string;
  dismissTracker: string;
  
  // AI Planner
  plannerTitle: string;
  plannerDesc: string;
  dietLabel: string;
  diets: {
    veg: string;
    nonVeg: string;
    highProtein: string;
    keto: string;
  };
  caloriesLabel: string;
  moodLabel: string;
  allergiesLabel: string;
  allergiesPlaceholder: string;
  generatePlanBtn: string;
  generatingPlan: string;
  curatedCourseTitle: string;
  addAllPlannedBtn: string;
  
  // AI Atelier
  atelierTitle: string;
  atelierDesc: string;
  ingredientsLabel: string;
  ingredientsPlaceholder: string;
  styleLabel: string;
  constraintsLabel: string;
  constraintsPlaceholder: string;
  inventRecipeBtn: string;
  inventingRecipe: string;
  addCustomToCart: string;
  chefTips: string;
  
  // Concierge Chat
  conciergeName: string;
  conciergeSubtitle: string;
  conciergeGreeting: string;
  chatPlaceholder: string;
  quickSuggestions: string[];
  addToCartChat: string;
  alreadyInCart: string;
  
  // Notification messages
  addedToCartMsg: string;
  removedFromCartMsg: string;
  addedToWishlistMsg: string;
  removedFromWishlistMsg: string;
  reorderedMsg: string;
  orderPlacedMsg: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    appName: 'DAWAT',
    appTagline: 'Gourmet Kitchen • Authentic Dum Biryani & Tandoor',
    navMenu: 'Menu',
    navPlanner: 'AI Meal Planner',
    navAtelier: 'Recipe Atelier',
    navWishlist: 'Wishlist',
    navHistory: 'Order History',
    pureVegOnly: 'Pure Veg Only',
    pureVegActive: 'Pure Veg Active',
    searchPlaceholder: 'Search dishes, dum biryani, curries, tandoor...',
    allDishes: 'All Dishes',
    deliveringTo: 'Delivering to',
    useGps: 'Live GPS',
    locating: 'Locating...',
    askChef: 'Ask AI Chef',
    cart: 'Cart',
    thali: 'Cart',
    items: 'items',
    item: 'item',
    veg: 'Veg',
    nonVeg: 'Non-Veg',
    bestseller: 'Bestseller',
    aiSpecial: 'AI Special',
    add: 'Add',
    serves: 'Serves',
    mins: 'mins',
    kcal: 'kcal',
    ingredients: 'Ingredients',
    customize: 'Customize',
    rating: 'Rating',
    quickAdd: 'Quick Add',
    
    heroBadge: 'Royal Heritage Recipes • AI-Powered Gourmet Kitchen',
    heroTitle: 'Experience Authentic Gourmet Dining',
    heroSubtitle: 'Slow coal-cooked Awadhi dum biryanis, 24-hour simmered Dal Makhani, fresh clay-tandoor flatbreads, and custom dishes crafted by artificial intelligence.',
    heroBtnPlan: 'Plan Meal with AI',
    heroBtnAtelier: 'Invent Custom Recipe',
    heroDeliveryTime: 'Average Delivery: 28 mins',
    heroFreshGuarantee: '100% Desi Ghee & Farm-Fresh Ingredients',
    
    categories: {
      'All': 'All',
      'Biryani & Rice': 'Biryani & Rice',
      'Curries & Dal': 'Curries & Dal',
      'Tandoor & Starters': 'Tandoor & Starters',
      'Street Food & Chaat': 'Street Food & Chaat',
      'Desi Pizzas & Burgers': 'Pizzas & Burgers',
      'Indian Breads': 'Breads & Naan',
      'Mithai & Desserts': 'Desserts & Sweets',
      'Beverages': 'Beverages',
      'AI Custom': 'Custom Recipe',
    },
    
    spiceLevels: {
      'Mild': 'Mild',
      'Medium': '🌶️ Medium',
      'Spicy': '🌶️🌶️ Spicy',
      'Desi Teekha': '🌶️🌶️🌶️ Extra Spicy',
    },
    
    wishlistTitle: 'Gourmet Wishlist',
    wishlistSubtitle: 'Your saved culinary specialties, thalis, and chef creations',
    savedDishes: 'Saved Dishes',
    addAllToCart: 'Add All to Cart',
    emptyWishlistTitle: 'Your Wishlist is Empty',
    emptyWishlistDesc: 'Save dishes here using the heart icon on any card to order them easily later.',
    exploreMenu: 'Explore Menu',
    
    historyTitle: 'Order History',
    historySubtitle: 'Review your past meals, delivery receipts, and reorder in one click',
    totalOrders: 'Total Orders',
    lastOrderSpotlight: 'Last Order Placed',
    repeatOrderBtn: 'Repeat This Order',
    deliveredTo: 'Delivered To',
    paymentMode: 'Payment Mode',
    orderNumber: 'Order',
    placedOn: 'Placed on',
    pastOrdersList: 'Past Orders Archive',
    noOrdersTitle: 'No Orders Placed Yet',
    noOrdersDesc: 'Your culinary journey with Dawat begins here. Place your first order to track it!',
    browseMenu: 'Browse Menu',
    orderTotal: 'Total',
    repeatItem: 'Reorder',
    trackLive: 'Track Order',
    
    cartTitle: 'Your Food Cart',
    clearCart: 'Clear Cart',
    emptyCartTitle: 'Your Cart is Empty',
    emptyCartDesc: 'Add delicious dum biryani, curries, or snacks from our menu to begin your feast!',
    deliveryDestination: 'Delivery Address',
    recipientName: 'Recipient Name',
    recipientNamePlaceholder: 'Enter your name',
    kitchenDirectives: 'Kitchen Directives & Taste Preferences',
    kitchenDirectivesSubtitle: 'Select instructions for our chefs to customize your food',
    directives: {
      lessSpicy: 'Less Spicy',
      extraSpicy: 'Extra Spicy',
      jain: 'Jain: No Onion, No Garlic',
      extraChutney: 'Extra Mint Chutney & Pickled Onions',
      packFoil: 'Pack Breads Separately in Foil',
      mildKids: 'Keep Gravy & Rice Mild for Children',
    },
    excludeIngredients: 'Exclude Ingredients',
    excludeNotice: 'Click an ingredient to remove it from this preparation',
    paymentMethod: 'Payment Method',
    paymentUpi: 'UPI (Google Pay, PhonePe, Paytm, QR)',
    paymentCod: 'Cash on Delivery (Pay upon Arrival)',
    paymentCard: 'Credit / Debit Card',
    billSummary: 'Bill Summary',
    subtotal: 'Item Total',
    deliveryFee: 'Delivery Fee',
    free: 'FREE',
    taxes: 'Taxes & Restaurant Charges (5% GST)',
    totalPayable: 'Total Payable',
    placeOrderBtn: 'Place Order',
    placingOrder: 'Relaying to Kitchen...',
    hygieneGuarantee: 'Prepared in a 100% hygienic temperature-controlled kitchen',
    
    liveOrderTracker: 'Live Order Tracker',
    placedAt: 'Placed at',
    stepReceivedTitle: 'Order Confirmed',
    stepReceivedDesc: 'Order received at kitchen. Spices and fresh ingredients inspected.',
    stepPreparingTitle: 'Cooking in Kitchen',
    stepPreparingDesc: 'Chefs slow-simmering with pure desi ghee and handi dum.',
    stepDispatchedTitle: 'Out for Delivery',
    stepDispatchedDesc: 'Packed in heat-sealed thermal box. Delivery rider is en route.',
    stepDeliveredTitle: 'Delivered Successfully',
    stepDeliveredDesc: 'Hot and fresh food delivered to your doorstep. Enjoy your meal!',
    deliveryPartner: 'Delivery Partner',
    deliveryBike: 'TVS Apache • Thermal Insulated Carrier',
    otpLabel: 'Share OTP with Delivery Partner',
    dismissTracker: 'Dismiss Tracker',
    
    plannerTitle: 'AI Gourmet Meal Planner',
    plannerDesc: 'Tell our culinary AI your diet, target calories, and mood to generate a balanced meal.',
    dietLabel: 'Dietary Preference',
    diets: {
      veg: 'Pure Vegetarian',
      nonVeg: 'Non-Vegetarian',
      highProtein: 'High Protein',
      keto: 'Low Carb / Keto',
    },
    caloriesLabel: 'Target Calories (kcal)',
    moodLabel: 'Cuisine Style & Mood',
    allergiesLabel: 'Allergies & Exclusions',
    allergiesPlaceholder: 'e.g., Peanuts, excess oil, dairy, gluten...',
    generatePlanBtn: 'Generate Meal Plan',
    generatingPlan: 'Consulting AI Chef...',
    curatedCourseTitle: 'AI Curated Meal Course',
    addAllPlannedBtn: 'Add All to Cart',
    
    atelierTitle: 'Custom Recipe Atelier',
    atelierDesc: 'Have specific ingredients in mind? Enter them below to have our AI chef invent a custom recipe and add it to your cart.',
    ingredientsLabel: 'Available Ingredients',
    ingredientsPlaceholder: 'e.g., Fresh Paneer, bell peppers, fenugreek leaves, desi ghee, tomato puree...',
    styleLabel: 'Cooking Style',
    constraintsLabel: 'Dietary Constraints',
    constraintsPlaceholder: 'e.g., Mild spice, no refined flour, extra gravy...',
    inventRecipeBtn: 'Invent Custom Recipe',
    inventingRecipe: 'Formulating Recipe...',
    addCustomToCart: 'Add Custom Dish to Cart',
    chefTips: "Chef's Secret Technique",
    
    conciergeName: 'AI Culinary Concierge',
    conciergeSubtitle: 'Ask for dish recommendations, spice levels, or dietary advice',
    conciergeGreeting: 'Namaste & Welcome! I am your culinary concierge at Dawat. Craving fragrant dum biryani, slow-cooked Dal Makhani, pure vegetarian thalis, or something spicy? Tell me what you would like to eat!',
    chatPlaceholder: 'Ask about dishes, spice levels, pairings...',
    quickSuggestions: [
      'Royal Vegetarian Heritage Thali',
      'Hyderabadi Dum Biryani with Raita',
      'Dal Makhani & Garlic Naan',
      'Late Night Street Chaat',
      'High Protein Balanced Meal',
    ],
    addToCartChat: 'Add to Cart',
    alreadyInCart: 'In Cart',
    
    addedToCartMsg: 'Added to your cart',
    removedFromCartMsg: 'Dish removed from your cart',
    addedToWishlistMsg: 'Added to your wishlist',
    removedFromWishlistMsg: 'Removed from wishlist',
    reorderedMsg: 'Previous order loaded into your cart',
    orderPlacedMsg: 'Order placed successfully! Kitchen has begun preparation.',
  },
  
  hi: {
    appName: 'दावत',
    appTagline: 'शाही रसोई • प्रामाणिक दम बिरयानी व तंदूर',
    navMenu: 'मेन्यू',
    navPlanner: 'भोजन योजना',
    navAtelier: 'रेसिपी बनाएं',
    navWishlist: 'पसंदीदा',
    navHistory: 'ऑर्डर इतिहास',
    pureVegOnly: 'केवल शाकाहारी',
    pureVegActive: 'केवल शाकाहारी सक्रिय',
    searchPlaceholder: 'व्यंजन, दम बिरयानी, करी, तंदूर खोजें...',
    allDishes: 'सभी व्यंजन',
    deliveringTo: 'डिलीवरी स्थान',
    useGps: 'लाइव जीपीएस',
    locating: 'स्थान खोज रहे हैं...',
    askChef: 'एआई शेफ से पूछें',
    cart: 'थाली',
    thali: 'थाली',
    items: 'व्यंजन',
    item: 'व्यंजन',
    veg: 'शाकाहारी',
    nonVeg: 'मांसाहारी',
    bestseller: 'बेस्टसेलर',
    aiSpecial: 'एआई विशेष',
    add: 'जोड़ें',
    serves: 'लोगों के लिए',
    mins: 'मिनट',
    kcal: 'कैलोरी',
    ingredients: 'सामग्री',
    customize: 'अनुकूलित करें',
    rating: 'रेटिंग',
    quickAdd: 'तुरंत जोड़ें',
    
    heroBadge: 'शाही विरासत के स्वाद • एआई संचालित रसोई',
    heroTitle: 'शाही खान-पान का अनोखा अनुभव',
    heroSubtitle: 'कोयले के दम पर पकी अवधी दम बिरयानी, 24 घंटे पकी दाल मखनी, मिट्टी के तंदूर की रोटियां और कृत्रिम बुद्धिमत्ता (एआई) द्वारा तैयार विशेष रेसिपीज।',
    heroBtnPlan: 'एआई से भोजन योजना बनाएं',
    heroBtnAtelier: 'अपनी पसंद की रेसिपी बनाएं',
    heroDeliveryTime: 'औसत डिलीवरी समय: 28 मिनट',
    heroFreshGuarantee: '100% शुद्ध देसी घी व ताज़ा सामग्री',
    
    categories: {
      'All': 'सभी',
      'Biryani & Rice': 'बिरयानी और चावल',
      'Curries & Dal': 'शाही करी और दाल',
      'Tandoor & Starters': 'तंदूर और स्टार्टर्स',
      'Street Food & Chaat': 'स्ट्रीट फूड व चाट',
      'Desi Pizzas & Burgers': 'देसी पिज़्ज़ा व बर्गर',
      'Indian Breads': 'रोटी और नान',
      'Mithai & Desserts': 'मिठाई व डेज़र्ट',
      'Beverages': 'पेय पदार्थ',
      'AI Custom': 'कस्टम रेसिपी',
    },
    
    spiceLevels: {
      'Mild': 'हल्का तीखा',
      'Medium': '🌶️ मध्यम',
      'Spicy': '🌶️🌶️ तीखा',
      'Desi Teekha': '🌶️🌶️🌶️ देसी तीखा',
    },
    
    wishlistTitle: 'पसंदीदा व्यंजन',
    wishlistSubtitle: 'आपके द्वारा सहेजे गए पसंदीदा व्यंजन, शाही थालियां और शेफ की खास पेशकश',
    savedDishes: 'सहेजे गए व्यंजन',
    addAllToCart: 'सभी थाली में जोड़ें',
    emptyWishlistTitle: 'आपकी पसंदीदा सूची खाली है',
    emptyWishlistDesc: 'किसी भी व्यंजन को दिल के निशान पर क्लिक करके यहां सहेजें और आसानी से दोबारा ऑर्डर करें।',
    exploreMenu: 'मेन्यू देखें',
    
    historyTitle: 'ऑर्डर इतिहास',
    historySubtitle: 'अपने पिछले ऑर्डर्स देखें और एक क्लिक में दोबारा मंगाएं',
    totalOrders: 'कुल ऑर्डर्स',
    lastOrderSpotlight: 'पिछला किया गया ऑर्डर',
    repeatOrderBtn: 'यही ऑर्डर दोहराएं',
    deliveredTo: 'डिलीवरी का पता',
    paymentMode: 'भुगतान माध्यम',
    orderNumber: 'ऑर्डर',
    placedOn: 'ऑर्डर समय',
    pastOrdersList: 'पुराने ऑर्डर्स का रिकॉर्ड',
    noOrdersTitle: 'अभी तक कोई ऑर्डर नहीं हुआ',
    noOrdersDesc: 'दावत के साथ अपनी स्वादिष्ट यात्रा शुरू करें। पहला ऑर्डर दें!',
    browseMenu: 'मेन्यू देखें',
    orderTotal: 'कुल योग',
    repeatItem: 'दोबारा मंगाएं',
    trackLive: 'ट्रैक करें',
    
    cartTitle: 'आपकी भोजन थाली',
    clearCart: 'थाली खाली करें',
    emptyCartTitle: 'आपकी थाली खाली है',
    emptyCartDesc: 'शाही दावत शुरू करने के लिए मेन्यू से स्वादिष्ट व्यंजन थाली में जोड़ें!',
    deliveryDestination: 'डिलीवरी का पता',
    recipientName: 'प्राप्तकर्ता का नाम',
    recipientNamePlaceholder: 'अपना नाम दर्ज करें',
    kitchenDirectives: 'रसोई के विशेष निर्देश व स्वाद पसंद',
    kitchenDirectivesSubtitle: 'हमारे शेफ के लिए विशेष निर्देश चुनें',
    directives: {
      lessSpicy: 'कम तीखा रखें',
      extraSpicy: 'अधिक तीखा रखें',
      jain: 'जैन: बिना प्याज व लहसुन',
      extraChutney: 'अतिरिक्त पुदीना चटनी व सिरका प्याज',
      packFoil: 'रोटियां अलग फॉयल में पैक करें',
      mildKids: 'बच्चों के लिए हल्का रखें',
    },
    excludeIngredients: 'सामग्री हटाएं',
    excludeNotice: 'व्यंजन से हटाने के लिए सामग्री पर टैप करें',
    paymentMethod: 'भुगतान का माध्यम',
    paymentUpi: 'यूपीआई (Google Pay, PhonePe, Paytm, QR)',
    paymentCod: 'कैश ऑन डिलीवरी (डिलीवरी के समय भुगतान)',
    paymentCard: 'क्रेडिट / डेबिट कार्ड',
    billSummary: 'बिल का विवरण',
    subtotal: 'व्यंजन मूल्य',
    deliveryFee: 'डिलीवरी शुल्क',
    free: 'मुफ्त',
    taxes: 'टैक्स (जीएसटी 5%)',
    totalPayable: 'कुल देय राशि',
    placeOrderBtn: 'ऑर्डर कन्फर्म करें',
    placingOrder: 'रसोई को ऑर्डर भेज रहे हैं...',
    hygieneGuarantee: '100% स्वच्छ व तापमान नियंत्रित रसोई में तैयार',
    
    liveOrderTracker: 'लाइव ऑर्डर ट्रैकिंग',
    placedAt: 'ऑर्डर समय:',
    stepReceivedTitle: 'ऑर्डर स्वीकार हुआ',
    stepReceivedDesc: 'रसोई में ऑर्डर प्राप्त हुआ। ताज़ा सामग्री की जांच की गई।',
    stepPreparingTitle: 'रसोई में तैयारी जारी',
    stepPreparingDesc: 'शेफ शुद्ध देसी घी और हांडी दम से भोजन तैयार कर रहे हैं।',
    stepDispatchedTitle: 'डिलीवरी के लिए रवाना',
    stepDispatchedDesc: 'इंसुलेटेड थर्मल बॉक्स में सुरक्षित पैक। राइडर रास्ते में है।',
    stepDeliveredTitle: 'सफलतापूर्वक डिलीवर हुआ',
    stepDeliveredDesc: 'ताज़ा और गर्म खाना आपके द्वार पहुंच गया। दावत का आनंद लें!',
    deliveryPartner: 'डिलीवरी राइडर',
    deliveryBike: 'टीवीएस अपाचे • थर्मल इंसुलेटेड बॉक्स',
    otpLabel: 'डिलीवरी पार्टनर को ओटीपी बताएं',
    dismissTracker: 'ट्रैकर बंद करें',
    
    plannerTitle: 'एआई भोजन योजना',
    plannerDesc: 'अपनी डाइट, कैलोरी और पसंद बताएं, एआई आपके लिए संतुलित भोजन योजना तैयार करेगा।',
    dietLabel: 'भोजन प्रकार (डाइट)',
    diets: {
      veg: 'शुद्ध शाकाहारी',
      nonVeg: 'मांसाहारी',
      highProtein: 'हाई प्रोटीन',
      keto: 'कम कार्ब्स / कीटो',
    },
    caloriesLabel: 'लक्षित कैलोरी (kcal)',
    moodLabel: 'स्वाद व मूड',
    allergiesLabel: 'एलर्जी / परहेज',
    allergiesPlaceholder: 'जैसे मूंगफली, ज्यादा तेल, डेयरी, ग्लूटेन...',
    generatePlanBtn: 'भोजन योजना तैयार करें',
    generatingPlan: 'एआई शेफ सलाह ले रहे हैं...',
    curatedCourseTitle: 'एआई द्वारा अनुशंसित भोजन',
    addAllPlannedBtn: 'सभी थाली में जोड़ें',
    
    atelierTitle: 'कस्टम रेसिपी बनाएं',
    atelierDesc: 'मनपसंद सामग्री दर्ज करें, हमारा एआई शेफ आपके लिए नई रेसिपी तैयार करेगा।',
    ingredientsLabel: 'उपलब्ध सामग्री',
    ingredientsPlaceholder: 'जैसे ताज़ा पनीर, शिमला मिर्च, कसूरी मेथी, देसी घी, टमाटर प्यूरी...',
    styleLabel: 'पकाने की शैली',
    constraintsLabel: 'विशेष निर्देश',
    constraintsPlaceholder: 'जैसे कम तीखा, बिना मैदा, अतिरिक्त तरी...',
    inventRecipeBtn: 'नई रेसिपी तैयार करें',
    inventingRecipe: 'रेसिपी तैयार हो रही है...',
    addCustomToCart: 'इस रेसिपी को थाली में जोड़ें',
    chefTips: 'शेफ की गुप्त तकनीक',
    
    conciergeName: 'उस्ताद बावर्ची - एआई सहायक',
    conciergeSubtitle: 'व्यंजनों के मेल, तीखेपन या पसंदीदा भोजन की सिफारिश पूछें',
    conciergeGreeting: 'नमस्ते! मैं उस्ताद बावर्ची हूँ, दावत में आपका एआई सहायक। क्या आप दम बिरयानी, दाल मखनी, शुद्ध शाकाहारी थाली या कुछ खास तीखा खाना चाहते हैं? मुझे बताएं!',
    chatPlaceholder: 'व्यंजन, तीखेपन या सिफारिशों के बारे में पूछें...',
    quickSuggestions: [
      'महाराजा शाकाहारी थाली',
      'हैदराबादी दम बिरयानी व रायता',
      'दाल मखनी और गार्लिक नान',
      'स्ट्रीट फूड व चाट',
      'हाई प्रोटीन संतुलित भोजन',
    ],
    addToCartChat: 'थाली में जोड़ें',
    alreadyInCart: 'थाली में है',
    
    addedToCartMsg: 'थाली में जोड़ा गया',
    removedFromCartMsg: 'थाली से व्यंजन हटाया गया',
    addedToWishlistMsg: 'पसंदीदा सूची में जोड़ा गया',
    removedFromWishlistMsg: 'पसंदीदा सूची से हटाया गया',
    reorderedMsg: 'पिछला ऑर्डर थाली में लोड किया गया',
    orderPlacedMsg: 'ऑर्डर सफलतापूर्वक दर्ज हुआ! रसोई में तैयारी शुरू हो गई है।',
  },
};
