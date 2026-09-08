import { Bike, Check, Clock, Utensils, MapPin, X, ShieldCheck } from 'lucide-react';
import { Order } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface OrderTrackerProps {
  currentOrder: Order;
  orderTrackingStep: number;
  onClose: () => void;
}

export default function OrderTracker({
  currentOrder,
  orderTrackingStep,
  onClose,
}: OrderTrackerProps) {
  const { t, getDishName } = useLanguage();

  const steps = [
    {
      key: 'received',
      title: t.stepReceivedTitle,
      desc: t.stepReceivedDesc,
    },
    {
      key: 'preparing',
      title: t.stepPreparingTitle,
      desc: t.stepPreparingDesc,
    },
    {
      key: 'dispatched',
      title: t.stepDispatchedTitle,
      desc: t.stepDispatchedDesc,
    },
    {
      key: 'delivered',
      title: t.stepDeliveredTitle,
      desc: t.stepDeliveredDesc,
    },
  ];

  return (
    <div
      id="active-order-tracking"
      className="bg-white border-2 border-amber-400 rounded-3xl p-5 sm:p-7 mb-8 shadow-md relative"
    >
      {/* Header with Order ID & Close button */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-stone-100">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 bg-amber-100 text-amber-950 rounded-md font-mono text-xs font-black border border-amber-300">
              {t.orderNumber} #{currentOrder.id}
            </span>
            <span className="text-xs font-mono text-stone-500 uppercase tracking-wider">
              {t.placedAt} {currentOrder.timestamp}
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-sm border border-emerald-200">
              {t.liveOrderTracker}
            </span>
          </div>

          <h3 className="font-sans font-black text-xl text-[#1C1917] mt-1.5">
            {t.liveOrderTracker}
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-left md:text-right">
            <span className="text-[11px] font-mono text-stone-500 uppercase block">Est. Arrival Time</span>
            <span className="text-2xl font-black text-amber-600 font-sans tracking-tight block">
              ~{currentOrder.estimatedDeliveryTime} {t.mins}
            </span>
          </div>
          <button
            id="close-tracker-top"
            onClick={onClose}
            className="p-1.5 hover:bg-stone-100 rounded-full text-stone-400 hover:text-stone-700 cursor-pointer"
            title="Minimize tracking banner"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Visual 4-Step Timeline */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
        {steps.map((st, idx) => {
          const isActive = idx === orderTrackingStep;
          const isCompleted = idx < orderTrackingStep || currentOrder.status === 'delivered';

          return (
            <div
              key={st.key}
              id={`tracker-step-${st.key}`}
              className={`p-4 rounded-2xl border transition-all ${
                isActive
                  ? 'border-amber-400 bg-amber-50/60 shadow-xs'
                  : isCompleted
                  ? 'border-emerald-300 bg-emerald-50/30 text-stone-800'
                  : 'border-stone-200 bg-stone-50/40 text-stone-400'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isActive
                      ? 'bg-amber-500 text-stone-950 font-black animate-pulse'
                      : 'bg-stone-200 text-stone-500'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : idx + 1}
                </div>

                <div>
                  <h5 className={`font-sans font-bold text-xs ${isActive ? 'text-amber-900' : isCompleted ? 'text-emerald-900' : 'text-stone-500'}`}>
                    {st.title}
                  </h5>
                  <p className="text-[11px] text-stone-500 leading-snug mt-1">
                    {st.desc}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Courier Profile & OTP Badge */}
      <div className="bg-[#FAF9F6] border border-stone-200 rounded-2xl p-4 mt-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center text-amber-900 border border-amber-300 shrink-0">
            <Bike className="w-6 h-6 text-amber-800" />
          </div>
          <div>
            <h4 className="font-sans font-bold text-sm text-[#1C1917] flex items-center gap-2">
              <span>Vikram Singh • {t.deliveryPartner}</span>
              <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">
                ✓ Verified
              </span>
            </h4>
            <p className="text-xs text-stone-600 mt-0.5">
              {t.deliveryBike} • {t.otpLabel}: <strong className="font-mono bg-amber-100 text-amber-950 px-1.5 py-0.5 rounded text-xs">4821</strong>
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right text-xs">
          <span className="text-stone-500 block">{t.deliveryDestination}:</span>
          <p className="font-bold text-stone-900 truncate max-w-xs flex items-center gap-1">
            <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
            {currentOrder.deliveryAddress}
          </p>
        </div>
      </div>

      {/* Summary of Items in the Active Order */}
      <div className="mt-4 p-4 border border-stone-200 rounded-2xl bg-stone-50/60 space-y-2">
        <h5 className="font-sans font-bold text-xs uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
          <Utensils className="w-3.5 h-3.5 text-amber-600" />
          <span>{t.items}</span>
        </h5>

        <div className="divide-y divide-stone-200/80">
          {currentOrder.items.map((cartItem, idx) => (
            <div key={idx} className="py-2 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-amber-900">{cartItem.quantity}x</span>
                <span className="font-bold text-stone-900">{getDishName(cartItem.item)}</span>
                {cartItem.removedIngredients && cartItem.removedIngredients.length > 0 && (
                  <span className="text-[10px] font-mono font-bold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded">
                    NO {cartItem.removedIngredients.join(', ')}
                  </span>
                )}
                {cartItem.notes && (
                  <span className="text-[11px] text-stone-600 italic">
                    (Note: "{cartItem.notes}")
                  </span>
                )}
              </div>
              <span className="font-mono font-bold text-stone-900">
                ₹{cartItem.item.price * cartItem.quantity}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer controls */}
      <div className="mt-4 pt-3 border-t border-stone-100 flex flex-wrap justify-between items-center gap-2 text-xs">
        <p className="text-stone-500 font-mono text-[11px]">
          Live tracking status
        </p>
        <button
          id="dismiss-tracker-bottom"
          onClick={onClose}
          className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg font-medium transition-colors cursor-pointer"
        >
          {t.dismissTracker}
        </button>
      </div>
    </div>
  );
}
