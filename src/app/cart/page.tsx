'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

interface CartItem {
  product_id: string;
  product_type: string;
  title: string;
  price: number;
  quantity: number;
  image_url: string;
  author?: string;
  format?: string;
  subtotal: number;
}

interface CartData {
  success: boolean;
  items: CartItem[];
  total_amount: number;
  total_items: number;
}

export default function CartPage() {
  const [cartData, setCartData] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string>('');
  const [isClient, setIsClient] = useState(false);

  // 初始化用户ID
  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined') {
      let storedUserId = localStorage.getItem('temp_user_id');
      if (!storedUserId) {
        storedUserId = 'user_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('temp_user_id', storedUserId);
      }
      setUserId(storedUserId);
    }
  }, []);

  useEffect(() => {
    if (userId) {
      loadCart();
    }
  }, [userId]);

  const loadCart = async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    
    try {
      console.log('Loading cart for user:', userId);
      const response = await fetch(`/api/shopping/cart/${userId}`);
      console.log('Cart API response status:', response.status);
      
      const data = await response.json();
      console.log('Cart API response data:', data);
      
      if (data.success) {
        setCartData(data);
        console.log('Cart loaded successfully:', data.items.length, 'items');
      } else {
        toast.error('加载购物车失败: ' + data.message);
        console.error('Cart load failed:', data.message);
      }
    } catch (error) {
      toast.error('加载购物车失败');
      console.error('Load cart error:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId: string, newQuantity: number) => {
    try {
      const response = await fetch('/api/shopping/cart/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          product_id: productId,
          quantity: newQuantity
        })
      });

      const data = await response.json();
      if (data.success) {
        await loadCart(); // 重新加载购物车
        toast.success('数量已更新');
      } else {
        toast.error('更新失败');
      }
    } catch (error) {
      toast.error('更新失败');
    }
  };

  const removeItem = async (productId: string) => {
    try {
      const response = await fetch(`/api/shopping/cart/${userId}/${productId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      if (data.success) {
        await loadCart();
        toast.success('商品已移除');
      } else {
        toast.error('移除失败');
      }
    } catch (error) {
      toast.error('移除失败');
    }
  };

  const createOrder = async () => {
    try {
      const response = await fetch('/api/shopping/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          payment_method: 'alipay'
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success('订单创建成功！');
        // 跳转到支付页面
        window.location.href = `/payment/${data.order_id}`;
      } else {
        toast.error(data.message || '创建订单失败');
      }
    } catch (error) {
      toast.error('创建订单失败');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">加载购物车中...</p>
        </div>
      </div>
    );
  }

  if (!cartData || cartData.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="w-full">
          <div className="text-center py-16">
            <div className="mb-8">
              <svg className="mx-auto h-24 w-24 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.5 6M7 13l-1.5-6m0 0L4 5M7 13h10m0 0l1.5 6M17 13l1.5 6" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">购物车为空</h1>
            <p className="text-lg text-gray-600 mb-8">还没有添加任何商品到购物车</p>
            <div className="space-y-4">
              <a 
                href="/math-solutions-shop" 
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                去选购数学解析
              </a>
              <br />
              <a 
                href="/pinduoduo-crawler" 
                className="inline-block px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                去选购商品
              </a>
            </div>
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
          <div className="max-w-7xl mx-auto px-4 py-6">
            <h1 className="text-3xl font-bold text-gray-900">购物车</h1>
            <p className="mt-2 text-gray-600">共 {cartData.total_items} 件商品</p>
            {isClient && <p className="text-xs text-gray-400">用户ID: {userId}</p>}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="lg:grid lg:grid-cols-3 lg:gap-8">
            {/* 购物车商品列表 */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-medium text-gray-900">商品列表</h2>
                </div>
                
                <div className="divide-y divide-gray-200">
                  {cartData.items.map((item) => (
                    <div key={item.product_id} className="p-6">
                      <div className="flex items-start space-x-4">
                        {/* 商品图片 */}
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-20 h-20 object-cover rounded-md"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0zNS4zMzMzIDQwSDQ0LjY2NjdNMzUuMzMzMyA0MEw0MCAzNS4zMzMzTDQ0IDQwTDQ4IDM1TDUzIDQwTTY1IDU1SDQ1TDQwIDUwIiBzdHJva2U9IiM5QjlCOUIiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+Cjwvc3ZnPgo=';
                          }}
                        />
                        
                        {/* 商品信息 */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-medium text-gray-900 line-clamp-2">
                            {item.title}
                          </h3>
                          {item.author && (
                            <p className="mt-1 text-sm text-gray-500">作者: {item.author}</p>
                          )}
                          {item.format && (
                            <p className="text-sm text-gray-500">格式: {item.format}</p>
                          )}
                          <p className="mt-2 text-lg font-bold text-blue-600">
                            ¥{item.price.toFixed(2)}
                          </p>
                        </div>
                        
                        {/* 数量控制 */}
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                          >
                            -
                          </button>
                          <span className="text-lg font-medium w-8 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                          >
                            +
                          </button>
                        </div>
                        
                        {/* 小计和删除 */}
                        <div className="text-right">
                          <p className="text-lg font-bold text-gray-900">
                            ¥{item.subtotal.toFixed(2)}
                          </p>
                          <button
                            onClick={() => removeItem(item.product_id)}
                            className="mt-2 text-sm text-red-600 hover:text-red-800"
                          >
                            删除
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 订单摘要 */}
            <div className="mt-8 lg:mt-0">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-6">订单摘要</h2>
                
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">商品数量</span>
                    <span className="font-medium">{cartData.total_items} 件</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">商品小计</span>
                    <span className="font-medium">¥{cartData.total_amount.toFixed(2)}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">运费</span>
                    <span className="font-medium text-green-600">免费</span>
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="flex justify-between">
                      <span className="text-lg font-medium text-gray-900">总计</span>
                      <span className="text-xl font-bold text-blue-600">
                        ¥{cartData.total_amount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={createOrder}
                  className="w-full mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-lg"
                >
                  立即结算
                </button>
                
                <div className="mt-4 text-center">
                  <a 
                    href="/math-solutions-shop"
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    继续购物
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}