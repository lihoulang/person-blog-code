'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

interface OrderItem {
  product_id: string;
  title: string;
  price: number;
  quantity: number;
  subtotal: number;
  image_url: string;
  author?: string;
  format?: string;
}

interface OrderData {
  order_id: string;
  user_id: string;
  items: OrderItem[];
  total_amount: number;
  status: string;
  payment_method: string;
  created_at: string;
  paid_at?: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderData | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      // 使用模拟用户ID，实际项目中应该从用户认证系统获取
      const userId = 'user_' + Math.random().toString(36).substr(2, 9);
      const response = await fetch(`/api/shopping/orders/user/${userId}`);
      const data = await response.json();
      
      if (data.success) {
        setOrders(data.orders || []);
      } else {
        toast.error('加载订单失败');
      }
    } catch (error) {
      toast.error('加载订单失败');
      console.error('Load orders error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">待支付</span>;
      case 'paid':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">已支付</span>;
      case 'cancelled':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">已取消</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  const getPaymentMethodName = (method: string) => {
    switch (method) {
      case 'alipay': return '支付宝';
      case 'wechat': return '微信支付';
      case 'credit_card': return '信用卡';
      default: return method;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-6xl mx-auto px-4 py-6">
            <h1 className="text-3xl font-bold text-gray-900">我的订单</h1>
          </div>
        </div>
        
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">加载订单中...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 页面标题 */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">我的订单</h1>
          <p className="mt-2 text-gray-600">查看您的购买历史和订单状态</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">暂无订单</h3>
            <p className="text-gray-600 mb-6">您还没有任何订单，去购买一些商品吧！</p>
            <div className="space-x-4">
              <a
                href="/math-solutions-shop"
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                去购物
              </a>
              <a
                href="/cart"
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                查看购物车
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.order_id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                {/* 订单头部 */}
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center space-x-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900">订单号：{order.order_id}</p>
                        <p className="text-sm text-gray-500">
                          下单时间：{new Date(order.created_at).toLocaleString('zh-CN')}
                        </p>
                      </div>
                      {getStatusBadge(order.status)}
                    </div>
                    <div className="mt-4 sm:mt-0 text-right">
                      <p className="text-lg font-bold text-gray-900">¥{order.total_amount.toFixed(2)}</p>
                      <p className="text-sm text-gray-500">{getPaymentMethodName(order.payment_method)}</p>
                    </div>
                  </div>
                </div>

                {/* 商品列表 */}
                <div className="px-6 py-4">
                  <div className="space-y-3">
                    {order.items.slice(0, 3).map((item) => (
                      <div key={item.product_id} className="flex items-center space-x-4">
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-12 h-12 object-cover rounded-md"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yOCAzMkgzNk0yOCAzMkwzMiAyOEwzNiAzMkw0MCAyOEw0NCAzMk01MiA0NEgzNkwzMiA0MCIgc3Ryb2tlPSIjOUI5QjlCIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K';
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
                          {item.author && <p className="text-xs text-gray-500">作者: {item.author}</p>}
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">¥{item.price.toFixed(2)} × {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                    
                    {order.items.length > 3 && (
                      <p className="text-sm text-gray-500 text-center py-2">
                        还有 {order.items.length - 3} 件商品...
                      </p>
                    )}
                  </div>
                </div>

                {/* 订单操作 */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-3 sm:space-y-0">
                    <div className="text-sm text-gray-600">
                      共 {order.items.length} 件商品
                      {order.paid_at && (
                        <span className="ml-4">
                          支付时间：{new Date(order.paid_at).toLocaleString('zh-CN')}
                        </span>
                      )}
                    </div>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => setSelectedOrder(selectedOrder?.order_id === order.order_id ? null : order)}
                        className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                      >
                        {selectedOrder?.order_id === order.order_id ? '收起详情' : '查看详情'}
                      </button>
                      
                      {order.status === 'pending' && (
                        <a
                          href={`/payment/${order.order_id}`}
                          className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                          去支付
                        </a>
                      )}
                      
                      {order.status === 'paid' && (
                        <a
                          href={`/payment/success/${order.order_id}`}
                          className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                        >
                          查看详情
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* 详细信息展开 */}
                {selectedOrder?.order_id === order.order_id && (
                  <div className="px-6 py-4 border-t border-gray-200 bg-white">
                    <h4 className="text-sm font-medium text-gray-900 mb-4">订单详情</h4>
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.product_id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="w-16 h-16 object-cover rounded-md"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yOCAzMkgzNk0yOCAzMkwzMiAyOEwzNiAzMkw0MCAyOEw0NCAzMk01MiA0NEgzNkwzMiA0MCIgc3Ryb2tlPSIjOUI5QjlCIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K';
                            }}
                          />
                          <div className="flex-1">
                            <h5 className="text-sm font-medium text-gray-900">{item.title}</h5>
                            {item.author && <p className="text-xs text-gray-500">作者: {item.author}</p>}
                            {item.format && <p className="text-xs text-gray-500">格式: {item.format}</p>}
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-600">¥{item.price.toFixed(2)} × {item.quantity}</p>
                            <p className="text-sm font-medium text-gray-900">¥{item.subtotal.toFixed(2)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}