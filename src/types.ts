export interface FoodItem {
  id: string;
  name: string;
  price: number;
  description: string;
  category: 'Burgers' | 'Pizzas' | 'Bowls' | 'Salads' | 'Desserts' | 'AI Custom';
  calories: number;
  rating: number;
  prepTime: number; // in minutes
  tags: string[];
  imageUrl?: string;
  isAiGenerated?: boolean;
  ingredients?: string[]; // list of active ingredients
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
