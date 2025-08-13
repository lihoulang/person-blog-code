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

export default function PaymentPage({ params }: { params: { orderId: string } }) {
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('alipay');
  const [processing, setProcessing] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);

  useEffect(() => {
    loadOrder();
  }, []);

  const loadOrder = async () => {
    try {
      const response = await fetch(`/api/shopping/orders/${params.orderId}`);
      const data = await response.json();
      
      if (data.success) {
        setOrderData(data.order);
        setPaymentMethod(data.order.payment_method);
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

  const generateQRCode = async () => {
    try {
      const response = await fetch('/api/shopping/payment/qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_id: params.orderId,
          payment_method: paymentMethod
        })
      });

      const data = await response.json();
      if (data.success) {
        setQrCode(data.qr_image_url);
      } else {
        toast.error('生成二维码失败');
      }
    } catch (error) {
      toast.error('生成二维码失败');
    }
  };

  const processPayment = async () => {
    setProcessing(true);
    try {
      const response = await fetch('/api/shopping/payment/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_id: params.orderId,
          payment_method: paymentMethod
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('支付成功！');
        // 重新加载订单状态
        await loadOrder();
        // 跳转到成功页面
        setTimeout(() => {
          window.location.href = `/payment/success/${params.orderId}`;
        }, 2000);
      } else {
        toast.error(data.message || '支付失败');
      }
    } catch (error) {
      toast.error('支付处理失败');
    } finally {
      setProcessing(false);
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

  if (orderData.status === 'paid') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">支付成功</h1>
          <p className="text-gray-600 mb-6">订单 {orderData.order_id} 已支付完成</p>
          <div className="space-x-4">
            <a href="/orders" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              查看订单
            </a>
            <a href="/math-solutions-shop" className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              继续购物
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {/* 页面标题 */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-4xl mx-auto px-4 py-6">
            <h1 className="text-3xl font-bold text-gray-900">订单支付</h1>
            <p className="mt-2 text-gray-600">订单号: {orderData.order_id}</p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* 订单信息 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-medium text-gray-900 mb-6">订单详情</h2>
              
              <div className="space-y-4">
                {orderData.items.map((item) => (
                  <div key={item.product_id} className="flex items-center space-x-4 pb-4 border-b border-gray-200">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-16 h-16 object-cover rounded-md"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yOCAzMkgzNk0yOCAzMkwzMiAyOEwzNiAzMkw0MCAyOEw0NCAzMk01MiA0NEgzNkwzMiA0MCIgc3Ryb2tlPSIjOUI5QjlCIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K';
                      }}
                    />
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-gray-900 line-clamp-2">{item.title}</h3>
                      {item.author && <p className="text-xs text-gray-500">作者: {item.author}</p>}
                      <p className="text-sm text-gray-600">数量: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">¥{item.subtotal.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex justify-between text-lg font-bold text-gray-900">
                  <span>总计</span>
                  <span>¥{orderData.total_amount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* 支付方式 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-medium text-gray-900 mb-6">选择支付方式</h2>
              
              <div className="space-y-4">
                {/* 支付宝 */}
                <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="payment"
                    value="alipay"
                    checked={paymentMethod === 'alipay'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <div className="ml-3 flex items-center">
                    <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center mr-3">
                      <span className="text-white text-sm font-bold">支</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">支付宝</p>
                      <p className="text-sm text-gray-500">使用支付宝余额、银行卡支付</p>
                    </div>
                  </div>
                </label>

                {/* 微信支付 */}
                <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="payment"
                    value="wechat"
                    checked={paymentMethod === 'wechat'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <div className="ml-3 flex items-center">
                    <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center mr-3">
                      <span className="text-white text-sm font-bold">微</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">微信支付</p>
                      <p className="text-sm text-gray-500">使用微信余额、银行卡支付</p>
                    </div>
                  </div>
                </label>

                {/* 信用卡 */}
                <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="payment"
                    value="credit_card"
                    checked={paymentMethod === 'credit_card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <div className="ml-3 flex items-center">
                    <div className="w-8 h-8 bg-gray-700 rounded flex items-center justify-center mr-3">
                      <span className="text-white text-sm font-bold">卡</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">信用卡支付</p>
                      <p className="text-sm text-gray-500">支持Visa、MasterCard等</p>
                    </div>
                  </div>
                </label>
              </div>

              {/* 二维码支付 */}
              {(paymentMethod === 'alipay' || paymentMethod === 'wechat') && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">扫码支付</h3>
                  {qrCode ? (
                    <div className="text-center">
                      <img src={qrCode} alt="支付二维码" className="w-48 h-48 mx-auto border rounded-lg" />
                      <p className="mt-2 text-sm text-gray-600">
                        请使用{paymentMethod === 'alipay' ? '支付宝' : '微信'}扫描二维码完成支付
                      </p>
                    </div>
                  ) : (
                    <button
                      onClick={generateQRCode}
                      className="w-full py-2 px-4 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
                    >
                      生成二维码
                    </button>
                  )}
                </div>
              )}

              {/* 支付按钮 */}
              <div className="mt-6 space-y-3">
                <button
                  onClick={processPayment}
                  disabled={processing}
                  className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-lg"
                >
                  {processing ? '处理中...' : `立即支付 ¥${orderData.total_amount.toFixed(2)}`}
                </button>
                
                <p className="text-xs text-gray-500 text-center">
                  ⚠️ 这是模拟支付，不会产生真实费用
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}