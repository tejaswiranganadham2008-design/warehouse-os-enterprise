import React from 'react';
import { 
  Clock, 
  MapPin, 
  Truck, 
  AlertTriangle, 
  Package
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { CustomerOrder } from '../../types/order';
import { Badge } from '../common/Badge';

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: CustomerOrder | null;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  isOpen,
  onClose,
  order,
}) => {
  if (!order) return null;

  const priorityBadge = {
    CRITICAL: 'critical' as const,
    HIGH: 'danger' as const,
    NORMAL: 'info' as const,
    LOW: 'neutral' as const,
  }[order.priority];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Order Breakdown: ${order.orderNumber}`}
      description={`Customer: ${order.customerName} • Tier: ${order.customerTier}`}
      maxWidth="lg"
    >
      <div className="space-y-4">
        
        {/* Top Status & SLA Banner */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant={priorityBadge}>
                {order.priority} PRIORITY
              </Badge>
              <span className="text-xs font-mono font-semibold text-blue-400">
                Status: {order.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              SLA Deadline: {new Date(order.slaDeadline).toLocaleString()}
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-slate-500 uppercase block">Total Value</span>
            <span className="text-xl font-bold font-mono text-emerald-400">
              ${order.totalAmount.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Carrier & Destination Details */}
        <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
          <div>
            <span className="text-slate-500 block uppercase text-[10px]">Shipping Carrier</span>
            <span className="font-semibold text-white flex items-center gap-1 mt-0.5">
              <Truck className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
              {order.shippingCarrier}
            </span>
            {order.trackingNumber && (
              <span className="font-mono text-[10px] text-slate-400 block mt-0.5">
                Tracking: {order.trackingNumber}
              </span>
            )}
          </div>
          <div>
            <span className="text-slate-500 block uppercase text-[10px]">Destination Hub</span>
            <span className="font-semibold text-white flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              {order.destinationCity}
            </span>
          </div>
        </div>

        {/* Notes / SLA Penalty Warning if any */}
        {order.notes && (
          <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <span>{order.notes}</span>
          </div>
        )}

        {/* Line Items Table */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Package className="w-4 h-4 text-blue-400" aria-hidden="true" />
            Order Line Items ({order.items.length})
          </h4>

          <div className="space-y-2">
            {order.items.map((item, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-blue-400">{item.skuCode}</span>
                    <span className="text-white font-medium">{item.name}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Unit Price: ${item.unitPrice} • Required: {item.quantity} units
                  </span>
                </div>

                <div className="text-right font-mono">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-300">
                      Allocated: <span className="font-bold text-white">{item.allocatedUnits}/{item.quantity}</span>
                    </span>
                    {item.isShortage ? (
                      <span className="text-[10px] font-bold text-rose-400 bg-rose-500/20 px-1.5 py-0.5 rounded">Shortage</span>
                    ) : (
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-1.5 py-0.5 rounded">Allocated</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </Modal>
  );
};
