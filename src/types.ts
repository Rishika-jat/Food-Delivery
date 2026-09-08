export type FoodCategory = 
  | 'Biryani & Rice' 
  | 'Curries & Dal' 
  | 'Tandoor & Starters' 
  | 'Street Food & Chaat' 
  | 'Desi Pizzas & Burgers' 
  | 'Indian Breads' 
  | 'Mithai & Desserts' 
  | 'Beverages' 
  | 'AI Custom'
  | string;

export interface FoodItem {
  id: string;
  name: string;
  hindiName?: string;
  price: number;
  description: string;
  hindiDescription?: string;
  category: FoodCategory;
  calories: number;
  rating: number;
  prepTime: number; // in minutes
  tags: string[];
  imageUrl?: string;
  isAiGenerated?: boolean;
  ingredients?: string[]; // list of active ingredients
  isVegetarian?: boolean; // true = Green Veg mark, false = Red Non-Veg mark
  spiceLevel?: 'Mild' | 'Medium' | 'Spicy' | 'Desi Teekha';
  bestseller?: boolean;
  portionSize?: string;
}

export type OrderStatus = 'received' | 'preparing' | 'dispatched' | 'delivered';

export interface OrderStatusStep {
  status: OrderStatus;
  label: string;
  timestamp: string;
  completed: boolean;
}

export interface CartItem {
  item: FoodItem;
  quantity: number;
  notes?: string;
  removedIngredients?: string[]; // list of excluded ingredients by the user
}

export interface Order {
  id: string;
  items: CartItem[];
  status: OrderStatus;
  statusHistory: OrderStatusStep[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  timestamp: string;
  estimatedDeliveryTime: number; // minutes from timestamp
  deliveryAddress: string;
  receiverName: string;
  paymentMethod: string;
}

export interface UserPreferences {
  diet: string;
  calories: number;
  mood: string;
  allergies: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedItems?: FoodItem[];
}
