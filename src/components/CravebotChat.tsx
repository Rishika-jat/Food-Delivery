import { useState, useRef, useEffect, FormEvent } from 'react';
import { Send, X, Sparkles, Plus, Check, ChefHat } from 'lucide-react';
import { FoodItem, ChatMessage } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface CravebotChatProps {
  isOpen: boolean;
  onClose: () => void;
  onAddFood: (item: FoodItem) => void;
  menuItems: FoodItem[];
  cartItemsCount: number;
}

export default function CravebotChat({ isOpen, onClose, onAddFood, menuItems, cartItemsCount: _cartItemsCount }: CravebotChatProps) {
  const { t, getDishName, getDishDescription } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'init',
      sender: 'assistant',
      text: t.conciergeGreeting,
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

  const sendQuery = async (queryText: string) => {
    if (!queryText.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: queryText,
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
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${response.status}`);
      }

      const data = await response.json();
      const suggestedItems: FoodItem[] = [];

      // Resolve standard menu items
      if (data.suggestedItemIds && Array.isArray(data.suggestedItemIds)) {
        data.suggestedItemIds.forEach((id: string) => {
          const match = menuItems.find((item) => item.id === id);
          if (match && !suggestedItems.some(x => x.id === match.id)) {
            suggestedItems.push(match);
          }
        });
      }

      // Resolve custom invented item
      if (data.suggestedCustomItem) {
        const customItem: FoodItem = {
          id: `ai-chat-custom-${Date.now()}`,
          name: data.suggestedCustomItem.name,
          price: Number(data.suggestedCustomItem.price) || 299,
          description: data.suggestedCustomItem.description,
          category: 'AI Custom',
          calories: Number(data.suggestedCustomItem.calories) || 550,
          rating: 4.95,
          prepTime: Number(data.suggestedCustomItem.prepTime) || 16,
          tags: data.suggestedCustomItem.tags || ['Custom Rasoi', 'Chef Special'],
          ingredients: data.suggestedCustomItem.ingredients || ['Fresh Spices', 'Pure Desi Ghee', 'Chef Choice Herbs'],
          isAiGenerated: true,
          isVegetarian: true,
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
          text: `🙏 Unable to communicate with AI Assistant.\n\n*(Detail: ${err.message})*`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    sendQuery(input);
  };

  const triggerAdd = (item: FoodItem) => {
    onAddFood(item);
    setAddedItemIds((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedItemIds((prev) => ({ ...prev, [item.id]: false }));
    }, 2000);
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-40 transition-opacity backdrop-blur-xs" 
          onClick={onClose}
          id="chat-backdrop"
        />
      )}

      {/* Sidebar Panel */}
      <div 
        id="cravebot-panel"
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-[#FAF9F6] shadow-2xl z-50 flex flex-col border-l border-stone-200 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div id="chat-header" className="p-4 border-b border-stone-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-300 text-amber-800">
              <ChefHat className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-[#1C1917] tracking-tight text-base flex items-center gap-1.5">
                {t.conciergeName}
              </h3>
              <p className="text-[11px] font-mono text-emerald-700 font-semibold tracking-wider flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                {t.conciergeSubtitle}
              </p>
            </div>
          </div>
          <button 
            id="close-chat"
            className="p-1.5 hover:bg-stone-100 rounded-full text-stone-500 hover:text-stone-800 transition-colors" 
            onClick={onClose}
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-4 py-2 bg-stone-50 border-b border-stone-200 overflow-x-auto whitespace-nowrap flex gap-1.5 [&::-webkit-scrollbar]:hidden">
          {t.quickSuggestions.map((sug, i) => (
            <button
              key={i}
              onClick={() => sendQuery(sug)}
              disabled={isTyping}
              className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white hover:bg-amber-100 text-stone-700 hover:text-amber-900 border border-stone-200 transition-all cursor-pointer shrink-0 disabled:opacity-50"
            >
              {sug}
            </button>
          ))}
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
                  className={`max-w-[88%] rounded-2xl p-3.5 shadow-xs border ${
                    isUser 
                      ? 'bg-[#1C1917] text-white border-[#1C1917] rounded-tr-none' 
                      : 'bg-white text-[#1C1917] border-stone-200 rounded-tl-none'
                  }`}
                >
                  <div className="text-sm font-sans leading-relaxed whitespace-pre-line">
                    {message.text.split('**').map((chunk, idx) => {
                      if (idx % 2 === 1) {
                        return <strong key={idx} className="font-bold text-amber-700">{chunk}</strong>;
                      }
                      return chunk;
                    })}
                  </div>
                  
                  <span className="text-[10px] font-mono opacity-55 block text-right mt-1.5">
                    {message.timestamp}
                  </span>
                </div>

                {/* Suggested items in card attachment style */}
                {message.suggestedItems && (
                  <div id="ai-suggestions-list" className="mt-2.5 w-full max-w-[88%] space-y-2">
                    <p className="text-[10px] font-mono text-stone-600 uppercase tracking-wider font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-600" /> {t.curatedCourseTitle}:
                    </p>
                    {message.suggestedItems.map((item) => (
                      <div 
                        key={item.id} 
                        id={`suggested-card-${item.id}`}
                        className="bg-white rounded-xl p-3 border border-amber-200 shadow-xs hover:border-amber-400 transition-all flex gap-3"
                      >
                        {/* Food image thumb in chat */}
                        <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-stone-100 border border-stone-200 relative">
                          <img 
                            src={item.imageUrl || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=150&q=80`} 
                            alt={item.name} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          {item.isVegetarian !== undefined && (
                            <div className="absolute top-1 left-1 bg-white/90 p-0.5 rounded-xs shadow-xs">
                              <div className={`w-2.5 h-2.5 rounded-full ${item.isVegetarian ? 'bg-emerald-600' : 'bg-red-700'}`} />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start gap-1">
                            <h4 className="font-sans font-bold text-xs text-[#1C1917] truncate">{getDishName(item)}</h4>
                            <span className="font-mono text-xs font-black text-amber-900 shrink-0">₹{item.price}</span>
                          </div>
                          <p className="text-[11px] text-stone-500 line-clamp-2 mt-0.5">{getDishDescription(item)}</p>
                          
                          <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-stone-100">
                            <span className="text-[10px] font-mono bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded">
                              {item.calories} {t.kcal} • {item.prepTime}{t.mins}
                            </span>
                            
                            <button
                              id={`add-suggested-${item.id}`}
                              onClick={() => triggerAdd(item)}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-sans font-bold flex items-center gap-0.5 transition-all cursor-pointer ${
                                addedItemIds[item.id]
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-amber-500 hover:bg-amber-600 text-stone-950 shadow-xs'
                              }`}
                            >
                              {addedItemIds[item.id] ? (
                                <>
                                  <Check className="w-3 h-3" /> {t.alreadyInCart}
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3 h-3" /> {t.addToCartChat}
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
              <div className="bg-white rounded-2xl rounded-tl-none p-3 shadow-xs border border-stone-200 flex items-center gap-1.5">
                <ChefHat className="w-4 h-4 text-amber-600 animate-spin" />
                <span className="text-xs font-medium text-stone-500">{t.conciergeName}...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Footer form inputs */}
        <form onSubmit={handleSendMessage} id="chat-input-form" className="p-3 border-t border-stone-200 bg-white flex gap-2">
          <input
            id="chat-text-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.chatPlaceholder}
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 bg-stone-50 text-stone-800 placeholder:text-stone-400"
          />
          <button
            id="submit-chat-msg"
            type="submit"
            disabled={!input.trim() || isTyping}
            className="p-2.5 bg-[#1C1917] hover:bg-stone-800 text-white rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>
    </>
  );
}
