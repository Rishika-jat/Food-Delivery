import { History, Receipt, RefreshCw, Bike, Check, Clock, Utensils, MapPin, ArrowRight, ShieldCheck } from 'lucide-react';
import { Order } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface OrderHistoryViewProps {
  orders: Order[];
  onReorder: (order: Order) => void;
  onTrackOrder: (order: Order) => void;
  onExploreMenu: () => void;
}

export default function OrderHistoryView({
  orders,
  onReorder,
  onTrackOrder,
  onExploreMenu,
}: OrderHistoryViewProps) {
  const { t, getDishName } = useLanguage();
  const lastOrder = orders.length > 0 ? orders[0] : null;

  return (
    <div id="order-history-view" className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-stone-200 gap-2">
        <div>
          <h3 className="font-sans font-black text-xl text-[#1C1917] flex items-center gap-2">
            <History className="w-5 h-5 text-amber-600" />
            <span>{t.historyTitle}</span>
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            {t.historySubtitle}
          </p>
        </div>

        <span className="text-xs font-mono bg-stone-100 text-stone-800 px-3 py-1 rounded-full font-bold border border-stone-200 self-start sm:self-auto">
          {orders.length} {t.totalOrders}
        </span>
      </div>

      {orders.length === 0 ? (
        <div id="empty-orders-indicator" className="py-16 text-center bg-white rounded-3xl border border-stone-200 p-8 max-w-lg mx-auto shadow-xs">
          <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-600 mb-4 animate-bounce">
            <Receipt className="w-8 h-8" />
          </div>
          <h4 className="font-sans font-bold text-stone-900 text-base">{t.noOrdersTitle}</h4>
          <p className="text-xs text-stone-500 mt-2 leading-relaxed">
            {t.noOrdersDesc}
          </p>
          <button
            id="explore-menu-from-history"
            onClick={onExploreMenu}
            className="mt-6 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-stone-950 rounded-xl text-xs font-sans font-bold transition-all cursor-pointer shadow-xs flex items-center gap-1.5 mx-auto"
          >
            <Utensils className="w-4 h-4" />
            <span>{t.browseMenu}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Prominent "Last Order" Highlight Card */}
          {lastOrder && (
            <div id="last-order-spotlight" className="bg-gradient-to-br from-amber-500/10 via-amber-100/30 to-stone-50 border-2 border-amber-400 rounded-3xl p-5 sm:p-7 shadow-md relative overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-amber-300/60">
                <div className="flex items-center gap-2">
                  <span className="bg-amber-500 text-stone-950 text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded-sm shadow-xs">
                    ★ {t.lastOrderSpotlight}
                  </span>
                  <span className="font-mono text-xs font-bold text-stone-800">
                    ID: {lastOrder.id}
                  </span>
                  <span className="text-xs text-stone-500 font-mono">• {lastOrder.timestamp}</span>
                </div>

                <div className="flex items-center gap-2">
                  {lastOrder.status !== 'delivered' && (
                    <button
                      id="track-last-order-btn"
                      onClick={() => onTrackOrder(lastOrder)}
                      className="px-3 py-1 bg-[#1C1917] hover:bg-stone-800 text-amber-400 text-xs font-sans font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Bike className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
                      <span>{t.trackLive}</span>
                    </button>
                  )}
                  <button
                    id="reorder-last-order-btn"
                    onClick={() => onReorder(lastOrder)}
                    className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-sans font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t.repeatOrderBtn} (₹{lastOrder.total})</span>
                  </button>
                </div>
              </div>

              {/* Status and Courier details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4 py-3 bg-white/80 rounded-xl px-4 border border-amber-200">
                <div>
                  <span className="text-[10px] font-mono text-stone-500 uppercase block">{t.orderNumber} Status</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {lastOrder.status === 'delivered' ? (
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> {t.stepDeliveredTitle}
                      </span>
                    ) : lastOrder.status === 'dispatched' ? (
                      <span className="text-xs font-bold text-sky-700 flex items-center gap-1">
                        <Bike className="w-3.5 h-3.5 animate-bounce" /> {t.stepDispatchedTitle}
                      </span>
                    ) : lastOrder.status === 'preparing' ? (
                      <span className="text-xs font-bold text-orange-700 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 animate-spin" /> {t.stepPreparingTitle}
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-amber-800 flex items-center gap-1">
                        <Utensils className="w-3.5 h-3.5" /> {t.stepReceivedTitle}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono text-stone-500 uppercase block">{t.deliveredTo}</span>
                  <p className="text-xs font-semibold text-stone-800 truncate mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                    {lastOrder.deliveryAddress}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] font-mono text-stone-500 uppercase block">{t.paymentMode}</span>
                  <p className="text-xs font-bold text-stone-900 mt-0.5 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    {lastOrder.paymentMethod || 'UPI'}
                  </p>
                </div>
              </div>

              {/* Items in the last order */}
              <div className="space-y-2">
                <span className="text-[11px] font-mono font-bold text-stone-700 uppercase tracking-wider block">
                  {t.items}:
                </span>
                <div className="bg-white rounded-xl p-3 border border-stone-200 divide-y divide-stone-100">
                  {lastOrder.items.map((cartItem, idx) => (
                    <div key={idx} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`w-3 h-3 border flex items-center justify-center p-0.5 rounded-xs shrink-0 ${cartItem.item.isVegetarian ?? true ? 'border-emerald-600' : 'border-red-700'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${cartItem.item.isVegetarian ?? true ? 'bg-emerald-600' : 'bg-red-700'}`} />
                        </div>
                        <span className="font-mono text-xs font-bold text-amber-900">{cartItem.quantity}x</span>
                        <div className="min-w-0">
                          <span className="font-sans font-bold text-xs text-stone-900 truncate block">
                            {getDishName(cartItem.item)}
                          </span>
                          {cartItem.notes && (
                            <span className="text-[10px] text-stone-500 italic block">
                              Note: {cartItem.notes}
                            </span>
                          )}
                          {cartItem.removedIngredients && cartItem.removedIngredients.length > 0 && (
                            <span className="text-[9px] font-mono text-red-700 bg-red-50 px-1 py-0.5 rounded font-bold block">
                              No {cartItem.removedIngredients.join(', ')}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="font-mono text-xs font-black text-stone-900 shrink-0">
                        ₹{cartItem.item.price * cartItem.quantity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total footer */}
              <div className="flex justify-between items-center mt-3 pt-3 border-t border-amber-200 text-xs">
                <span className="text-stone-600 font-medium">
                  {t.totalPayable}:
                </span>
                <span className="font-mono font-black text-sm text-stone-900 bg-white px-2 py-0.5 rounded border border-amber-300">
                  ₹{lastOrder.total}
                </span>
              </div>
            </div>
          )}

          {/* Past Orders List */}
          <div className="space-y-4 pt-2">
            <h4 className="font-sans font-bold text-sm uppercase tracking-wider text-stone-700">
              {t.pastOrdersList} ({orders.length})
            </h4>

            {orders.map((order, orderIdx) => {
              return (
                <div
                  key={order.id || orderIdx}
                  id={`history-item-${order.id}`}
                  className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs hover:border-amber-400 transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-100">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        #{order.id}
                      </span>
                      <span className="text-xs text-stone-500 font-mono">• {order.timestamp}</span>
                      <span className="text-xs font-medium text-stone-600">({order.items.length} {t.items})</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-black text-stone-950">
                        ₹{order.total}
                      </span>
                      <button
                        id={`reorder-btn-${order.id}`}
                        onClick={() => onReorder(order)}
                        className="px-3 py-1 bg-stone-100 hover:bg-amber-500 hover:text-stone-950 text-stone-800 text-xs font-sans font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border border-stone-200"
                        title="Reorder items into cart"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>{t.repeatItem}</span>
                      </button>
                    </div>
                  </div>

                  {/* Summary of dishes */}
                  <div className="space-y-1.5">
                    {order.items.map((cartItem, cIdx) => (
                      <div key={cIdx} className="flex items-center justify-between text-xs text-stone-700">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono font-bold text-stone-500">{cartItem.quantity}x</span>
                          <span className="font-medium truncate">{getDishName(cartItem.item)}</span>
                          {cartItem.removedIngredients && cartItem.removedIngredients.length > 0 && (
                            <span className="text-[9px] font-mono text-red-600 bg-red-50 px-1 py-0.5 rounded">
                              No {cartItem.removedIngredients.join(', ')}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-stone-900 shrink-0">
                          ₹{cartItem.item.price * cartItem.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Location footer */}
                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
                    <span className="flex items-center gap-1 truncate max-w-sm">
                      <MapPin className="w-3 h-3 text-stone-400 shrink-0" />
                      {t.deliveredTo}: {order.deliveryAddress}
                    </span>
                    <span className="font-mono">{order.paymentMethod || 'UPI'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
