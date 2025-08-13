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

export default function PaymentSuccessPage({ params }: { params: { orderId: string } }) {
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, []);

  const loadOrder = async () => {
    try {
      const response = await fetch(`/api/shopping/orders/${params.orderId}`);
      const data = await response.json();
      
      if (data.success) {
        setOrderData(data.order);
      } else {
        toast.error('订单不存在');
      }
    } catch (error) {
      toast.error('加载订单失败');
      console.error('Load order error:', error);
    } finally {
      setLoading(false);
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">加载订单中...</p>
        </div>
      </div>
    );
  }

  if (!orderData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">订单不存在</h1>
          <a href="/cart" className="text-blue-600 hover:text-blue-800">返回购物车</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {/* 成功提示 */}
        <div className="bg-green-50 border-b border-green-200">
          <div className="max-w-4xl mx-auto px-4 py-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">支付成功</h1>
            <p className="text-lg text-gray-600">恭喜您，订单已支付完成！</p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-medium text-gray-900 mb-6">订单信息</h2>
            
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">订单号</dt>
                    <dd className="text-sm text-gray-900 font-mono">{orderData.order_id}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">支付方式</dt>
                    <dd className="text-sm text-gray-900">{getPaymentMethodName(orderData.payment_method)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">支付时间</dt>
                    <dd className="text-sm text-gray-900">
                      {orderData.paid_at ? new Date(orderData.paid_at).toLocaleString('zh-CN') : '刚刚'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">订单状态</dt>
                    <dd className="text-sm">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        已支付
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
              
              <div>
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">订单总额</dt>
                    <dd className="text-2xl font-bold text-gray-900">¥{orderData.total_amount.toFixed(2)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">商品数量</dt>
                    <dd className="text-sm text-gray-900">{orderData.items.length} 件商品</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* 商品列表 */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">商品详情</h3>
              <div className="space-y-4">
                {orderData.items.map((item) => (
                  <div key={item.product_id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-16 h-16 object-cover rounded-md"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yOCAzMkgzNk0yOCAzMkwzMiAyOEwzNiAzMkw0MCAyOEw0NCAzMk01MiA0NEgzNkwzMiA0MCIgc3Ryb2tlPSIjOUI5QjlCIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K';
                      }}
                    />
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900 line-clamp-2">{item.title}</h4>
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
          </div>

          {/* 操作按钮 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="text-center space-y-4">
              <h3 className="text-lg font-medium text-gray-900">下一步操作</h3>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="/orders"
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  查看所有订单
                </a>
                <a
                  href="/math-solutions-shop"
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  继续购物
                </a>
                <button
                  onClick={() => window.print()}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  打印订单
                </button>
              </div>
            </div>
          </div>

          {/* 提示信息 */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <svg className="w-5 h-5 text-blue-600 mt-0.5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">温馨提示：</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>这是模拟支付系统，未产生真实费用</li>
                  <li>您的订单信息已保存，可在"我的订单"中查看</li>
                  <li>如有问题，请联系客服</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}