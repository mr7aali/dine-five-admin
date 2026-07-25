import React from 'react';
import { X, Store } from 'lucide-react';
import { useGetOrderDetailsQuery } from '../../redux/features/dashboardApi';
import { Badge } from '../ui/Badge';
import { format } from 'date-fns';
import { PageLoader } from '../ui/PageLoader';

interface OrderModalProps {
  orderId: string | null;
  onClose: () => void;
}

export function OrderModal({ orderId, onClose }: OrderModalProps) {
  const { data: orderData, isLoading, isError } = useGetOrderDetailsQuery(orderId, {
    skip: !orderId
  });

  if (!orderId) return null;

  const getStatusVariant = (status: string) => {
    status = status.toLowerCase();
    if (status === 'completed' || status === 'order delivered') return 'success';
    if (status === 'pending' || status === 'preparing' || status === 'order placed') return 'warning';
    if (status === 'cancelled') return 'error';
    return 'info';
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Order Details</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          {isLoading ? (
            <div className="flex justify-center items-center py-12"><PageLoader /></div>
          ) : isError || !orderData?.success || (!orderData?.order && !orderData?.data) ? (
            <div className="text-center py-8 text-gray-500">
                <p className="font-semibold text-lg">Order not found</p>
                <p className="text-sm">Unable to fetch details for #{orderId}</p>
            </div>
          ) : (() => {
            const order = orderData.order || orderData.data;
            return (
            <div className="space-y-6">
               <div className="flex justify-between items-start bg-gray-50 p-4 rounded-xl">
                  <div>
                    <p className="font-bold text-gray-900 text-lg">#{order.orderId}</p>
                    <p className="text-sm text-gray-500 mt-1">
                        {format(new Date(order.createdAt), 'MMM dd, yyyy \u2022 hh:mm a')}
                    </p>
                  </div>
                  <Badge variant={getStatusVariant(order.status)} className="capitalize px-3 py-1">
                    {order.status}
                  </Badge>
               </div>
               
               <div className="flex items-center gap-3 p-4 border border-gray-100 rounded-xl">
                  <div className="h-10 w-10 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center">
                    <Store className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{order?.restaurant?.name || 'Restaurant'}</p>
                    <p className="text-sm text-gray-500 line-clamp-1">{order?.restaurant?.address || 'Address not provided'}</p>
                  </div>
               </div>

               <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 uppercase tracking-wider text-xs">Items</h3>
                  {order?.items?.map((item: any, i: number) => (
                    <div key={i} className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg bg-orange-50 text-[#E4983A] font-bold flex items-center justify-center text-sm">
                            {item.quantity}x
                        </div>
                        <div>
                            <p className="font-medium text-gray-900">{item.name}</p>
                            <p className="text-xs text-gray-500">${item.pricePerItem?.toFixed(2)} each</p>
                        </div>
                      </div>
                      <span className="font-bold text-gray-900">${item.totalPrice?.toFixed(2)}</span>
                    </div>
                  ))}
               </div>
               
               <div className="bg-gray-50 p-6 rounded-xl space-y-3">
                  <div className="flex justify-between text-gray-600 text-sm">
                    <span>Subtotal</span>
                    <span>${order?.pricing?.subtotal?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 text-sm">
                    <span>State Tax</span>
                    <span>${order?.pricing?.stateTax?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 text-sm">
                    <span>City Tax</span>
                    <span>${order?.pricing?.cityTax?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 text-sm">
                    <span>Platform Fee</span>
                    <span>${order?.pricing?.platformFee?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-3 border-t border-gray-200 text-gray-900 mt-2">
                    <span>Total</span>
                    <span className="text-[#E4983A]">${order?.pricing?.total?.toFixed(2) || '0.00'}</span>
                  </div>
               </div>
            </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
