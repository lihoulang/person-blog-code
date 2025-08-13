'use client';

import { useState, useEffect } from 'react';

export default function DebugCartPage() {
  const [userId, setUserId] = useState<string>('');
  const [cartData, setCartData] = useState<any>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  useEffect(() => {
    // 获取当前用户ID
    if (typeof window !== 'undefined') {
      let storedUserId = localStorage.getItem('temp_user_id');
      if (!storedUserId) {
        storedUserId = 'debug_user_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('temp_user_id', storedUserId);
        addLog(`创建新用户ID: ${storedUserId}`);
      } else {
        addLog(`使用已存在用户ID: ${storedUserId}`);
      }
      setUserId(storedUserId);
    }
  }, []);

  const loadCart = async () => {
    if (!userId) return;
    
    try {
      addLog(`开始加载购物车，用户ID: ${userId}`);
      const response = await fetch(`/api/shopping/cart/${userId}`);
      addLog(`购物车API响应状态: ${response.status}`);
      
      const data = await response.json();
      addLog(`购物车数据: ${JSON.stringify(data)}`);
      setCartData(data);
    } catch (error) {
      addLog(`加载购物车失败: ${error}`);
    }
  };

  const addTestItem = async () => {
    if (!userId) return;

    const testItem = {
      user_id: userId,
      product_id: 'debug_test_' + Date.now(),
      product_type: 'math_solution',
      title: '调试测试商品 - ' + new Date().toLocaleTimeString(),
      price: 19.99,
      quantity: 1,
      image_url: 'https://via.placeholder.com/300x400/FF6B6B/FFFFFF?text=DEBUG',
      author: '调试教授',
      format: 'PDF调试版'
    };

    try {
      addLog(`开始添加商品到购物车: ${JSON.stringify(testItem)}`);
      
      const response = await fetch('/api/shopping/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testItem),
      });

      addLog(`添加商品API响应状态: ${response.status}`);
      
      const result = await response.json();
      addLog(`添加商品结果: ${JSON.stringify(result)}`);
      
      if (result.success) {
        addLog('✅ 商品添加成功，重新加载购物车');
        await loadCart();
      } else {
        addLog(`❌ 商品添加失败: ${result.message}`);
      }
    } catch (error) {
      addLog(`添加商品异常: ${error}`);
    }
  };

  const clearCart = async () => {
    if (!userId || !cartData?.items) return;

    try {
      addLog('开始清空购物车');
      for (const item of cartData.items) {
        const response = await fetch(`/api/shopping/cart/${userId}/${item.product_id}`, {
          method: 'DELETE'
        });
        addLog(`删除商品 ${item.product_id}: ${response.status}`);
      }
      await loadCart();
    } catch (error) {
      addLog(`清空购物车失败: ${error}`);
    }
  };

  const resetUserId = () => {
    localStorage.removeItem('temp_user_id');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">购物车调试页面</h1>
        
        {/* 用户信息 */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">用户信息</h2>
          <p><strong>当前用户ID:</strong> {userId || '未设置'}</p>
          <div className="mt-4 space-x-2">
            <button
              onClick={resetUserId}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              重置用户ID
            </button>
          </div>
        </div>

        {/* 购物车操作 */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">购物车操作</h2>
          <div className="space-x-2 mb-4">
            <button
              onClick={loadCart}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              加载购物车
            </button>
            <button
              onClick={addTestItem}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              添加测试商品
            </button>
            <button
              onClick={clearCart}
              className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700"
            >
              清空购物车
            </button>
          </div>
          
          {cartData && (
            <div className="bg-gray-50 p-4 rounded">
              <h3 className="font-medium mb-2">购物车状态:</h3>
              <pre className="text-sm overflow-auto">
                {JSON.stringify(cartData, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* 操作日志 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">操作日志</h2>
          <div className="bg-black text-green-400 p-4 rounded font-mono text-sm h-64 overflow-y-auto">
            {logs.map((log, index) => (
              <div key={index} className="mb-1">{log}</div>
            ))}
          </div>
          <button
            onClick={() => setLogs([])}
            className="mt-2 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            清空日志
          </button>
        </div>

        {/* 快捷链接 */}
        <div className="mt-6 space-x-4">
          <a href="/math-solutions-shop" className="text-blue-600 hover:underline">
            返回数学解析商店
          </a>
          <a href="/cart" className="text-blue-600 hover:underline">
            前往购物车页面
          </a>
        </div>
      </div>
    </div>
  );
}