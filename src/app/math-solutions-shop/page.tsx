'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

interface MathSolutionProduct {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  sales: number;
  rating: number;
  reviews: number;
  author: string;
  institution: string;
  images: string[];
  category: string;
  tags: string[];
  discount?: string;
  format: string;
  pages: number;
  year: string;
  difficulty: string;
  includes: string[];
  createdAt: string;
}

interface ProgressLog {
  message: string;
  count: number;
  timestamp: string;
}

export default function MathSolutionsShopPage() {
  const [keywords, setKeywords] = useState('');
  const [category, setCategory] = useState('all');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [year, setYear] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [sortBy, setSortBy] = useState('sales');
  const [maxResults, setMaxResults] = useState(20);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<MathSolutionProduct[]>([]);
  
  // 清理函数，确保初始状态正确
  useEffect(() => {
    console.log('页面初始化，商品数量:', results.length);
    // 确保初始状态为空
    if (results.length > 0) {
      console.warn('检测到初始商品数据，正在清理...');
      setResults([]);
    }
  }, []);
  const [progressLogs, setProgressLogs] = useState<ProgressLog[]>([]);
  const [currentStatus, setCurrentStatus] = useState<string>('');
  const [currentCount, setCurrentCount] = useState<number>(0);
  const [cartCount, setCartCount] = useState<number>(0);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [isClient, setIsClient] = useState(false);

  // 初始化用户ID
  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined') {
      let userId = localStorage.getItem('temp_user_id');
      if (!userId) {
        userId = 'user_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('temp_user_id', userId);
      }
      setCurrentUserId(userId);
    }
  }, []);

  // 获取当前用户ID
  const getCurrentUserId = () => {
    return currentUserId || 'temp_user_123';
  };

  // 添加测试商品到购物车
  const addTestItemToCart = async () => {
    try {
      const userId = getCurrentUserId();
      console.log('Adding test item to cart for user:', userId);
      
      const testItem = {
        user_id: userId,
        product_id: 'test_math_' + Date.now(),
        product_type: 'math_solution',
        title: '2024年考研数学一真题解析（测试商品）',
        price: 39.99,
        quantity: 1,
        image_url: 'https://via.placeholder.com/300x400/4F46E5/FFFFFF?text=数学解析',
        author: '测试教授',
        format: 'PDF + 视频解析'
      };

      console.log('Test item data:', testItem);

      const response = await fetch('/api/shopping/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testItem),
      });

      console.log('Add to cart response status:', response.status);
      
      const data = await response.json();
      console.log('Add to cart response data:', data);
      
      if (data.success) {
        toast.success('测试商品已添加到购物车！');
        setCartCount(data.total_items || cartCount + 1);
        console.log('Cart count updated to:', data.total_items);
      } else {
        toast.error(data.message || '添加失败');
        console.error('Add to cart failed:', data.message);
      }
    } catch (error) {
      toast.error('添加失败，请重试');
      console.error('Add to cart error:', error);
    }
  };

  const categories = [
    { value: 'all', label: '全部类别' },
    { value: 'math1', label: '数学一' },
    { value: 'math2', label: '数学二' },
    { value: 'math3', label: '数学三' },
    { value: 'linear_algebra', label: '线性代数' },
    { value: 'probability', label: '概率论与数理统计' },
    { value: 'calculus', label: '高等数学' },
    { value: 'real_analysis', label: '数学分析' },
  ];

  const years = [
    { value: 'all', label: '全部年份' },
    { value: '2024', label: '2024年' },
    { value: '2023', label: '2023年' },
    { value: '2022', label: '2022年' },
    { value: '2021', label: '2021年' },
    { value: '2020', label: '2020年' },
    { value: '2019', label: '2019年' },
    { value: '2018', label: '2018年' },
  ];

  const difficulties = [
    { value: 'all', label: '全部难度' },
    { value: 'basic', label: '基础' },
    { value: 'intermediate', label: '中等' },
    { value: 'advanced', label: '困难' },
    { value: 'expert', label: '超难' },
  ];

  const sortOptions = [
    { value: 'sales', label: '销量优先' },
    { value: 'price_low', label: '价格从低到高' },
    { value: 'price_high', label: '价格从高到低' },
    { value: 'rating', label: '评分优先' },
    { value: 'new', label: '最新发布' },
  ];

  const handleSearch = async () => {
    setLoading(true);
    setResults([]);
    setProgressLogs([]);
    setCurrentStatus('正在搜索考研数学真题解析...');
    setCurrentCount(0);

    try {
      // 使用WebSocket进行实时搜索
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.hostname}:8001/ws/math-solutions-search`;
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('数学真题解析WebSocket连接已建立');
        setCurrentStatus('已连接到数学真题解析服务，开始搜索...');
        
        // 发送搜索参数
        ws.send(JSON.stringify({
          keywords: keywords.trim() || '考研数学',
          category: category,
          price_range: priceRange,
          year: year,
          difficulty: difficulty,
          sort_by: sortBy,
          max_results: maxResults
        }));
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log('收到数学真题解析消息:', data);

        switch (data.type) {
          case 'status':
            setCurrentStatus(data.message);
            break;
            
          case 'progress':
            setCurrentStatus(data.message);
            setCurrentCount(data.count);
            
            // 如果有新的解析产品，立即添加到结果中
            if (data.new_item) {
              setResults(prev => [...prev, data.new_item]);
              
              // 添加进度日志
              setProgressLogs(prev => [...prev, {
                message: data.message,
                count: data.count,
                timestamp: new Date().toISOString()
              }]);
            }
            break;
            
          case 'complete':
            setCurrentStatus(data.message);
            setCurrentCount(data.total);
            toast.success(`搜索完成！共找到 ${data.total} 个真题解析`);
            setLoading(false);
            ws.close();
            break;
            
          case 'error':
            toast.error(data.message);
            setCurrentStatus('搜索失败');
            setLoading(false);
            ws.close();
            break;
        }
      };

      ws.onerror = (error) => {
        console.error('数学真题解析WebSocket错误:', error);
        toast.error('连接失败，尝试使用普通模式');
        setLoading(false);
        
        // 回退到HTTP API
        fallbackToSearchAPI();
      };

      ws.onclose = () => {
        console.log('数学真题解析WebSocket连接已关闭');
        if (loading) {
          setLoading(false);
        }
      };

    } catch (error: any) {
      console.error('数学真题解析WebSocket创建失败:', error);
      toast.error('连接失败，使用普通模式');
      setLoading(false);
      fallbackToSearchAPI();
    }
  };

  // 备用的HTTP API调用
  const fallbackToSearchAPI = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/math-solutions-shop/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          keywords: keywords.trim() || '考研数学',
          category: category,
          price_range: priceRange,
          year: year,
          difficulty: difficulty,
          sort_by: sortBy,
          max_results: maxResults,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '搜索失败');
      }

      const data = await response.json();
      setResults(data.results);
      setCurrentStatus(`搜索完成！共找到 ${data.results.length} 个真题解析`);
      toast.success(`成功找到 ${data.results.length} 个真题解析`);
    } catch (error: any) {
      toast.error(error.message || '搜索失败，请重试');
      setCurrentStatus('搜索失败');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = (format: 'json' | 'csv') => {
    if (results.length === 0) {
      toast.error('没有可导出的数据');
      return;
    }

    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `math_solutions_${timestamp}`;
    
    if (format === 'json') {
      const blob = new Blob([JSON.stringify(results, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const headers = ['标题', '价格', '原价', '销量', '评分', '评价数', '作者', '机构', '年份', '难度', '页数', '格式'];
      
      const csvContent = [
        headers.join(','),
        ...results.map(item => [
          `"${item.title.replace(/"/g, '""')}"`,
          item.price,
          item.originalPrice || '',
          item.sales,
          item.rating,
          item.reviews,
          `"${item.author.replace(/"/g, '""')}"`,
          `"${item.institution}"`,
          `"${item.year}"`,
          `"${item.difficulty}"`,
          item.pages,
          `"${item.format}"`
        ].join(','))
      ].join('\n');

      const blob = new Blob(['\ufeff' + csvContent], {
        type: 'text/csv;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }

    toast.success(`数据已导出为 ${format.toUpperCase()} 格式`);
  };

  const handleAddToCart = async (item: MathSolutionProduct) => {
    try {
      const userId = getCurrentUserId();
      
      const response = await fetch('/api/shopping/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          product_id: item.id,
          product_type: 'math_solution',
          title: item.title,
          price: item.price,
          quantity: 1,
          image_url: item.images[0],
          author: item.author,
          format: item.format
        }),
      });

      if (!response.ok) {
        throw new Error('添加到购物车失败');
      }

      const data = await response.json();
      
      if (data.success) {
        toast.success(data.message || '已添加到购物车');
        setCartCount(data.total_items || cartCount + 1);
      } else {
        toast.error(data.message || '添加到购物车失败');
      }

    } catch (error: any) {
      toast.error('添加到购物车失败，请重试');
      console.error('Add to cart error:', error);
    }
  };

  const formatPrice = (price: number) => {
    return `¥${price.toFixed(2)}`;
  };

  const formatSales = (sales: number) => {
    if (sales >= 1000) {
      return `${(sales / 1000).toFixed(1)}k`;
    }
    return sales.toString();
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case '基础': return 'text-green-600 bg-green-100';
      case '中等': return 'text-yellow-600 bg-yellow-100';
      case '困难': return 'text-orange-600 bg-orange-100';
      case '超难': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">考研数学真题解析</h1>
          <p className="text-lg text-gray-600">精选考研数学真题详细解析，助力考研成功</p>
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              📚 提供历年考研数学真题的详细解析，包含解题思路、关键步骤和易错点分析
            </p>
          </div>
        </div>

        {/* 当前状态显示 */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-800">📊 当前状态</h3>
              <p className="text-xs text-gray-600">
                商品数量: {results.length} | 
                搜索状态: {loading ? '搜索中...' : '待搜索'} | 
                {isClient && `用户ID: ${getCurrentUserId()}`}
              </p>
            </div>
            {results.length > 0 && (
              <button
                onClick={() => setResults([])}
                className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700"
              >
                清空结果
              </button>
            )}
          </div>
        </div>

        {/* 测试购物车功能 */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex flex-col space-y-3">
            <div>
              <h3 className="text-sm font-medium text-yellow-800">🛒 购物车功能测试</h3>
              {isClient && <p className="text-xs text-yellow-700">当前用户ID: {getCurrentUserId()}</p>}
              <p className="text-xs text-yellow-700">添加测试商品到购物车，然后前往购物车页面进行结算测试</p>
            </div>
            <div className="flex space-x-2 flex-wrap gap-2">
              <button
                onClick={addTestItemToCart}
                className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors text-sm"
              >
                ➕ 添加测试商品
              </button>
              <a
                href="/cart"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
              >
                🛒 前往购物车 {cartCount > 0 && `(${cartCount})`}
              </a>
              <a
                href="/debug-cart"
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm"
              >
                🔧 调试页面
              </a>
            </div>
          </div>
        </div>

        {/* 搜索配置区域 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">搜索筛选</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                搜索关键词
              </label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="例如: 线性代数、高等数学、概率论等"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="mt-2">
                <p className="text-xs text-gray-500 mb-1">热门搜索:</p>
                <div className="flex flex-wrap gap-1">
                  {['数学一', '线性代数', '概率论', '数学分析', '高等数学', '历年真题'].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setKeywords(suggestion)}
                      className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                数学类别
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                年份
              </label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {years.map((yr) => (
                  <option key={yr.value} value={yr.value}>
                    {yr.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                难度等级
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {difficulties.map((diff) => (
                  <option key={diff.value} value={diff.value}>
                    {diff.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                价格范围 (元)
              </label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange({...priceRange, min: e.target.value})}
                  placeholder="最低价"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="py-2 text-gray-500">-</span>
                <input
                  type="number"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({...priceRange, max: e.target.value})}
                  placeholder="最高价"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                排序方式
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? '搜索中...' : '开始搜索解析'}
            </button>

            {results.length > 0 && (
              <>
                <button
                  onClick={() => handleExport('json')}
                  className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                >
                  导出 JSON
                </button>

                <button
                  onClick={() => handleExport('csv')}
                  className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
                >
                  导出 CSV
                </button>
              </>
            )}
          </div>
        </div>

        {/* 实时进度显示区域 */}
        {loading && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">实时搜索进度</h2>
            
            {/* 当前状态 */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-medium text-blue-600">
                  {currentStatus || '准备中...'}
                </span>
                <span className="text-lg font-bold text-green-600">
                  已找到: {currentCount} 个解析
                </span>
              </div>
              
              {/* 进度条 */}
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${Math.min((currentCount / maxResults) * 100, 100)}%` 
                  }}
                ></div>
              </div>
              <div className="text-sm text-gray-500 mt-1">
                进度: {Math.round(Math.min((currentCount / maxResults) * 100, 100))}% 
                ({currentCount}/{maxResults})
              </div>
            </div>

            {/* 实时解析预览 */}
            {results.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <h3 className="font-medium mb-3 text-gray-700">
                  实时找到的解析 (已找到 {results.length} 个):
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-h-60 overflow-y-auto">
                  {results.slice(-8).map((item, index) => (
                    <div key={item.id} className="bg-white rounded p-2 shadow-sm border">
                      <img 
                        src={item.images[0]} 
                        alt={item.title}
                        className="w-full h-20 object-cover rounded mb-1"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyOCIgdmlld0JveD0iMCAwIDIwMCAxMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTI4IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik04NS4zMzMzIDY0SDExNC42NjdNODUuMzMzMyA2NEw5NiA1My4zMzMzTDEwNiA2M0wxMTUgNTNMMTI2IDY0TTE4NSA5NUg5NUw4NSA4NSIgc3Ryb2tlPSIjOUI5QjlCIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K';
                        }}
                      />
                      <div className="text-xs text-gray-600 truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-blue-500 font-medium">
                        {formatPrice(item.price)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 空状态提示 */}
        {!loading && results.length === 0 && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="mb-6">
              <svg className="mx-auto h-24 w-24 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">暂无商品数据</h3>
            <p className="text-gray-600 mb-6">
              请使用上方的搜索功能来查找考研数学真题解析。<br />
              输入关键词（如"数学一"、"线性代数"等）并点击搜索按钮开始。
            </p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setKeywords('数学一')}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                搜索数学一
              </button>
              <button
                onClick={() => setKeywords('线性代数')}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                搜索线性代数
              </button>
            </div>
          </div>
        )}

        {/* 结果展示区域 */}
        {results.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">
                搜索结果 ({results.length} 个真题解析)
              </h2>
              <div className="text-sm text-gray-500">
                点击查看详情，支持在线预览和下载
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {results.map((item) => (
                <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                  {/* 解析封面 */}
                  <div className="mb-3 relative">
                    <img 
                      src={item.images[0]} 
                      alt={item.title}
                      className="w-full h-48 object-cover rounded-md"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE5MiIgdmlld0JveD0iMCAwIDIwMCAxOTIiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTkyIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik04NS4zMzMzIDk2SDExNC42NjdNODUuMzMzMyA5Nkw5NiA4NS4zMzMzTDEwNiA5NUwxMTUgODVMMTI2IDk2TTE4NSAxMjdIOTVMODUgMTE3IiBzdHJva2U9IiM5QjlCOUIiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+Cjwvc3ZnPgo=';
                      }}
                    />
                    {item.discount && (
                      <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs">
                        {item.discount}
                      </div>
                    )}
                    <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs ${getDifficultyColor(item.difficulty)}`}>
                      {item.difficulty}
                    </div>
                  </div>

                  <h3 className="font-medium text-sm mb-2 line-clamp-2 h-10">
                    {item.title}
                  </h3>
                  
                  {/* 价格信息 */}
                  <div className="mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-blue-600 font-bold text-lg">
                        {formatPrice(item.price)}
                      </span>
                      {item.originalPrice && item.originalPrice > item.price && (
                        <span className="text-gray-400 line-through text-sm">
                          {formatPrice(item.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 解析信息 */}
                  <div className="text-sm text-gray-600 mb-3 space-y-1">
                    <div className="flex justify-between">
                      <span>销量:</span>
                      <span className="font-medium">{formatSales(item.sales)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>评分:</span>
                      <span className="font-medium text-orange-500">{item.rating}分</span>
                    </div>
                    <div className="flex justify-between">
                      <span>评价:</span>
                      <span>{item.reviews}条</span>
                    </div>
                    <div className="flex justify-between">
                      <span>页数:</span>
                      <span>{item.pages}页</span>
                    </div>
                  </div>

                  {/* 作者信息 */}
                  <div className="text-xs text-gray-500 mb-3">
                    <div>作者: {item.author}</div>
                    <div>机构: {item.institution}</div>
                    <div>年份: {item.year} | 格式: {item.format}</div>
                  </div>

                  {/* 标签 */}
                  {item.tags.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-1">
                      {item.tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* 包含内容 */}
                  <div className="mb-3">
                    <div className="text-xs text-gray-500 mb-1">包含内容:</div>
                    <div className="text-xs text-gray-600">
                      {item.includes.slice(0, 2).join('、')}
                      {item.includes.length > 2 && '...'}
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => window.open(`/math-solutions/${item.id}`, '_blank')}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                    >
                      查看详情
                    </button>
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="px-3 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors text-sm"
                    >
                      加入购物车
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 使用说明 */}
        <div className="bg-blue-50 rounded-lg p-6 mt-8">
          <h2 className="text-xl font-semibold mb-4 text-blue-900">使用说明</h2>
          <div className="text-blue-800 space-y-2">
            <p>• <strong>精选内容</strong>: 提供历年考研数学真题的详细解析和解题思路</p>
            <p>• <strong>分类筛选</strong>: 支持按数学类别、年份、难度等多维度筛选</p>
            <p>• <strong>专业解析</strong>: 由资深数学教师和考研专家编写，质量保证</p>
            <p>• <strong>多种格式</strong>: 支持PDF、Word等多种格式，方便学习和打印</p>
            <p>• <strong>详细说明</strong>: 包含解题步骤、关键知识点和易错点分析</p>
            <p>• <strong>实时更新</strong>: 定期更新最新年份的真题解析</p>
            <p>• <strong>学习助手</strong>: 帮助考研学子高效备考，提升解题能力</p>
          </div>
        </div>
      </div>
    </div>
  );
}