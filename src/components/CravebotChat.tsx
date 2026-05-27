import { useState, useRef, useEffect, FormEvent } from 'react';
import { MessageSquare, Send, X, Sparkles, Plus, Check } from 'lucide-react';
import { FoodItem, ChatMessage } from '../types';

interface CravebotChatProps {
  isOpen: boolean;
  onClose: () => void;
  onAddFood: (item: FoodItem) => void;
  menuItems: FoodItem[];
  cartItemsCount: number;
}

export default function CravebotChat({ isOpen, onClose, onAddFood, menuItems, cartItemsCount }: CravebotChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      sender: 'assistant',
      text: "Bonjour! I am **Cravebot**, your bespoke AI Gourmet concierge. ✨\n\nTell me: what flavors are you seeking today? I can suggest pairings, filter our menu for diets, or even **craft a completely custom recipe** for you to order right now!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [addedItemIds, setAddedItemIds] = useState<Record<string, boolean>>({});

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      });

      if (!response.ok) {
        throw new Error('Server connection issue');
      }

      const data = await response.json();
      
      const suggestedItems: FoodItem[] = [];

      // Resolve standard menu items
      if (data.suggestedItemIds && Array.isArray(data.suggestedItemIds)) {
        data.suggestedItemIds.forEach((id: string) => {
          const match = menuItems.find((item) => item.id === id);
          if (match) suggestedItems.push(match);
        });
      }

      // Resolve custom invented item
      if (data.suggestedCustomItem) {
        const customItem: FoodItem = {
          id: `ai-chat-custom-${Date.now()}`,
          name: data.suggestedCustomItem.name,
          price: Number(data.suggestedCustomItem.price) || 15.90,
          description: data.suggestedCustomItem.description,
          category: 'AI Custom',
          calories: Number(data.suggestedCustomItem.calories) || 500,
          rating: 4.9,
          prepTime: Number(data.suggestedCustomItem.prepTime) || 15,
          tags: data.suggestedCustomItem.tags || ['Custom', 'AI Chef'],
          ingredients: data.suggestedCustomItem.ingredients || ['Fresh Seasonings', 'Special Herbs', 'Chef Selection Oils'],
          isAiGenerated: true,
        };
        suggestedItems.push(customItem);
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedItems: suggestedItems.length > 0 ? suggestedItems : undefined,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: `*Chef's Note:* I hit a bump in the kitchen! Please ensure your **GEMINI_API_KEY** is configured in the Secrets panel, or try again.\n\n*(Error detail: ${err.message})*`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const triggerAdd = (item: FoodItem) => {
    onAddFood(item);
    setAddedItemIds((prev) => ({ ...prev, [item.id]: true }));
    // Reset added check after 2 seconds
    setTimeout(() => {
      setAddedItemIds((prev) => ({ ...prev, [item.id]: false }));
    }, 2000);
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/35 z-40 transition-opacity backdrop-blur-xs" 
          onClick={onClose}
          id="chat-backdrop"
        />
      )}

      {/* Sidebar Panel */}
      <div 
        id="cravebot-panel"
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-[#FAFAF9] shadow-2xl z-50 flex flex-col border-l border-[#E7E5E4] transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div id="chat-header" className="p-4 border-b border-[#E7E5E4] flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-50 rounded-full border border-amber-200">
              <Sparkles className="w-5 h-5 text-amber-600 animate-pulse" />
            </div>
            <div>
              <h3 className="font-sans font-semibold text-[#1C1917] tracking-tight text-base flex items-center gap-1.5">
                Cravebot Concierge
              </h3>
              <p className="text-[11px] font-mono text-emerald-600 font-medium tracking-wider uppercase">● Culinary expert online</p>
            </div>
          </div>
          <button 
            id="close-chat"
            className="p-1.5 hover:bg-stone-100 rounded-full text-stone-500 transition-colors" 
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages list */}
        <div id="chat-body" className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FAF9F6]">
          {messages.map((message) => {
            const isUser = message.sender === 'user';
            return (
              <div 
                key={message.id} 
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                id={`msg-container-${message.id}`}
              >
                <div 
                  className={`max-w-[85%] rounded-2xl p-3.5 shadow-xs border ${
                    isUser 
                      ? 'bg-[#1C1917] text-white border-[#1C1917] rounded-tr-none' 
                      : 'bg-white text-[#1C1917] border-[#E7E5E4] rounded-tl-none'
                  }`}
                >
                  <div className="text-sm font-sans leading-relaxed whitespace-pre-line prose prose-sm prose-stone">
                    {/* Render minimal markdown formats safely */}
                    {message.text.split('**').map((chunk, idx) => {
                      if (idx % 2 === 1) {
                        return <strong key={idx} className="font-semibold text-amber-600">{chunk}</strong>;
                      }
                      return chunk;
                    })}
                  </div>
                  
                  <span className="text-[10px] font-mono opacity-60 block text-right mt-1.5 mt-1">
                    {message.timestamp}
                  </span>
                </div>

                {/* Suggested items in card attachment style */}
                {message.suggestedItems && (
                  <div id="ai-suggestions-list" className="mt-2 w-full max-w-[85%] space-y-2">
                    <p className="text-[11px] font-mono text-stone-500 uppercase tracking-wider font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" /> Chef Recommends:
                    </p>
                    {message.suggestedItems.map((item) => (
                      <div 
                        key={item.id} 
                        id={`suggested-card-${item.id}`}
                        className="bg-white rounded-xl p-3 border border-amber-200/60 shadow-xs hover:border-amber-400 transition-all flex gap-3"
                      >
                        {/* Little food image thumb in chat */}
                        <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-stone-100 border border-stone-100">
                          <img 
                            src={item.imageUrl || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=150&q=80`} 
                            alt={item.name} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start gap-1">
                            <h4 className="font-sans font-semibold text-xs text-[#1C1917] truncate">{item.name}</h4>
                            <span className="font-mono text-xs font-bold text-amber-700 shrink-0">${item.price.toFixed(2)}</span>
                          </div>
                          <p className="text-[11px] text-stone-500 line-clamp-2 mt-0.5">{item.description}</p>
                          
                          <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-stone-100">
                            <span className="text-[10px] font-mono bg-stone-100 text-stone-600 px-1 py-0.5 rounded">
                              {item.calories} kCal • {item.prepTime}m
                            </span>
                            
                            <button
                              id={`add-suggested-${item.id}`}
                              onClick={() => triggerAdd(item)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-sans font-medium flex items-center gap-0.5 transition-all ${
                                addedItemIds[item.id]
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-amber-600 hover:bg-amber-700 text-white'
                              }`}
                            >
                              {addedItemIds[item.id] ? (
                                <>
                                  <Check className="w-2.5 h-2.5" /> Added
                                </>
                              ) : (
                                <>
                                  <Plus className="w-2.5 h-2.5" /> Add
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {isTyping && (
            <div id="typing-bubble" className="flex items-start">
              <div className="bg-white rounded-2xl rounded-tl-none p-3.5 shadow-xs border border-[#E7E5E4] flex items-center gap-1">
                <span className="w-2 h-2 bg-stone-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-stone-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-stone-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Footer form inputs */}
        <form onSubmit={handleSendMessage} id="chat-input-form" className="p-3 border-t border-[#E7E5E4] bg-white flex gap-2">
          <input
            id="chat-text-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="E.g., Low-calorie vegan salads, or surprise me!"
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 bg-stone-50 text-stone-800"
          />
          <button
            id="submit-chat-msg"
            type="submit"
            disabled={!input.trim() || isTyping}
            className="p-2.5 bg-[#1C1917] hover:bg-stone-800 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>
    </>
  );
}
