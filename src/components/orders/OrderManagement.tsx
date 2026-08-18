import React, { useState } from 'react';
import { 
  ShoppingCart, 
  Search, 
  Eye, 
  Play
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';
import { CustomerOrder, FulfillmentStatus, OrderPriority } from '../../types/order';
import { Badge } from '../common/Badge';
import { WaveAllocationModal } from './WaveAllocationModal';
import { OrderDetailModal } from './OrderDetailModal';

export const OrderManagement: React.FC = () => {
  const { orders } = useWarehouse();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | FulfillmentStatus>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | OrderPriority>('ALL');

  const [selectedOrder, setSelectedOrder] = useState<CustomerOrder | null>(null);
  const [isWaveModalOpen, setIsWaveModalOpen] = useState(false);

  const filteredOrders = orders.filter(o => {
    const matchesSearch = 
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.destinationCity.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || o.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getPriorityBadge = (priority: OrderPriority) => {
    switch (priority) {
      case 'CRITICAL':
        return <Badge variant="critical" size="sm" pulse>Critical</Badge>;
      case 'HIGH':
        return <Badge variant="danger" size="sm">High</Badge>;
      case 'NORMAL':
        return <Badge variant="info" size="sm">Normal</Badge>;
      case 'LOW':
        return <Badge variant="neutral" size="sm">Low</Badge>;
    }
  };

  const getStatusBadge = (status: FulfillmentStatus) => {
    switch (status) {
      case 'SHIPPED':
        return <Badge variant="success" size="sm">Shipped</Badge>;
      case 'DELAYED':
        return <Badge variant="critical" size="sm" pulse>Delayed</Badge>;
      case 'PACKED':
      case 'STAGED':
        return <Badge variant="info" size="sm">Staged</Badge>;
      case 'PICKING':
      case 'ALLOCATED':
        return <Badge variant="purple" size="sm">Picking</Badge>;
      case 'PENDING':
        return <Badge variant="neutral" size="sm">Pending</Badge>;
      case 'ON_HOLD':
        return <Badge variant="warning" size="sm">On Hold</Badge>;
    }
  };

  return (
    <section aria-labelledby="orders-heading" className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
            <ShoppingCart className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 id="orders-heading" className="text-xl font-bold text-white tracking-tight">
              Order Fulfillment Pipeline & Allocation Waves
            </h1>
            <p className="text-xs text-slate-400">
              Real-time customer dispatch queues, SLA penalty monitoring, and automated wave allocation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsWaveModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-500/25 transition-all focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Run Wave Allocation</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order #, customer, city..."
            aria-label="Search orders by number, customer name, or destination"
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* Status & Priority Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            aria-label="Filter orders by fulfillment status"
            className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="ALLOCATED">Allocated</option>
            <option value="PICKING">Picking</option>
            <option value="PACKED">Packed</option>
            <option value="STAGED">Staged</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELAYED">Delayed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as any)}
            aria-label="Filter orders by priority tier"
            className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="ALL">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="NORMAL">Normal</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold">
              <tr>
                <th scope="col" className="p-3.5">Order Number</th>
                <th scope="col" className="p-3.5">Customer & Tier</th>
                <th scope="col" className="p-3.5">Priority</th>
                <th scope="col" className="p-3.5">Status</th>
                <th scope="col" className="p-3.5">Carrier & Destination</th>
                <th scope="col" className="p-3.5 text-right">Order Value</th>
                <th scope="col" className="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No orders matching criteria found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-800/40 transition-colors">
                    
                    {/* Order # */}
                    <td className="p-3.5 font-mono font-bold text-blue-400">
                      {order.orderNumber}
                    </td>

                    {/* Customer */}
                    <td className="p-3.5">
                      <span className="font-semibold text-white block">{order.customerName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{order.customerTier}</span>
                    </td>

                    {/* Priority */}
                    <td className="p-3.5">
                      {getPriorityBadge(order.priority)}
                    </td>

                    {/* Status */}
                    <td className="p-3.5">
                      {getStatusBadge(order.status)}
                    </td>

                    {/* Carrier & Dest */}
                    <td className="p-3.5 text-slate-300">
                      <span>{order.shippingCarrier}</span>
                      <span className="text-[10px] text-slate-500 block">{order.destinationCity}</span>
                    </td>

                    {/* Amount */}
                    <td className="p-3.5 text-right font-mono font-bold text-emerald-400">
                      ${order.totalAmount.toLocaleString()}
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        aria-label={`View order details for ${order.orderNumber}`}
                        className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                        title="View Order Details"
                      >
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Wave Allocation Modal */}
      <WaveAllocationModal
        isOpen={isWaveModalOpen}
        onClose={() => setIsWaveModalOpen(false)}
      />

      {/* Order Detail Modal */}
      <OrderDetailModal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
      />

    </section>
  );
};
