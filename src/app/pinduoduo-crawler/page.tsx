'use client';

import { useState } from 'react';
import { toast } from 'react-toastify';

interface ProductResult {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  sales: number;
  rating: number;
  reviews: number;
  shop: string;
  location: string;
  images: string[];
  category: string;
  tags: string[];
  discount?: string;
  shipping: string;
  crawledAt: string;
}

interface ProgressLog {
  message: string;
  count: number;
  timestamp: string;
}

export default function PinduoduoCrawlerPage() {
  const [keywords, setKeywords] = useState('');
  const [category, setCategory] = useState('all');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('sales');
  const [maxResults, setMaxResults] = useState(20);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ProductResult[]>([]);
  const [progressLogs, setProgressLogs] = useState<ProgressLog[]>([]);
  const [currentStatus, setCurrentStatus] = useState<string>('');
  const [currentCount, setCurrentCount] = useState<number>(0);

  const categories = [
    { value: 'all', label: '全部类别' },
    { value: 'electronics', label: '数码电器' },
    { value: 'fashion', label: '服装鞋包' },
    { value: 'home', label: '家居用品' },
    { value: 'beauty', label: '美妆护肤' },
    { value: 'food', label: '食品生鲜' },
    { value: 'sports', label: '运动户外' },
    { value: 'toys', label: '母婴玩具' },
    { value: 'books', label: '图书文娱' },
  ];

  const sortOptions = [
    { value: 'sales', label: '销量优先' },
    { value: 'price_low', label: '价格从低到高' },
    { value: 'price_high', label: '价格从高到低' },
    { value: 'rating', label: '评分优先' },
    { value: 'new', label: '最新商品' },
  ];

  const handleCrawl = async () => {
    setLoading(true);
    setResults([]);
    setProgressLogs([]);
    setCurrentStatus('正在连接拼多多爬虫服务...');
    setCurrentCount(0);

    try {
      // 使用WebSocket进行实时爬取
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.hostname}:8001/ws/pinduoduo-crawl`;
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('拼多多爬虫WebSocket连接已建立');
        setCurrentStatus('已连接到拼多多爬虫服务，开始爬取...');
        
        // 发送爬取参数
        ws.send(JSON.stringify({
          keywords: keywords.trim() || '热门商品',
          category: category,
          price_range: priceRange,
          sort_by: sortBy,
          max_results: maxResults
        }));
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log('收到拼多多爬虫消息:', data);

        switch (data.type) {
          case 'status':
            setCurrentStatus(data.message);
            break;
            
          case 'progress':
            setCurrentStatus(data.message);
            setCurrentCount(data.count);
            
            // 如果有新的商品项目，立即添加到结果中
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
            toast.success(`爬取完成！共获得 ${data.total} 个商品`);
            setLoading(false);
            ws.close();
            break;
            
          case 'error':
            toast.error(data.message);
            setCurrentStatus('爬取失败');
            setLoading(false);
            ws.close();
            break;
        }
      };

      ws.onerror = (error) => {
        console.error('拼多多爬虫WebSocket错误:', error);
        toast.error('连接失败，尝试使用普通模式');
        setLoading(false);
        
        // 回退到HTTP API
        fallbackToCrawlAPI();
      };

      ws.onclose = () => {
        console.log('拼多多爬虫WebSocket连接已关闭');
        if (loading) {
          setLoading(false);
        }
      };

    } catch (error: any) {
      console.error('拼多多爬虫WebSocket创建失败:', error);
      toast.error('连接失败，使用普通模式');
      setLoading(false);
      fallbackToCrawlAPI();
    }
  };

  // 备用的HTTP API调用
  const fallbackToCrawlAPI = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/pinduoduo-crawler/crawl', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          keywords: keywords.trim() || '热门商品',
          category: category,
          price_range: priceRange,
          sort_by: sortBy,
          max_results: maxResults,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '爬取失败');
      }

      const data = await response.json();
      setResults(data.results);
      setCurrentStatus(`爬取完成！共获取 ${data.results.length} 个商品`);
      toast.success(`成功爬取 ${data.results.length} 个商品`);
    } catch (error: any) {
      toast.error(error.message || '爬取失败，请重试');
      setCurrentStatus('爬取失败');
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
    const filename = `pinduoduo_products_${timestamp}`;
    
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
      const headers = ['商品标题', '价格', '原价', '销量', '评分', '评价数', '店铺', '发货地', '类别', '爬取时间'];
      
      const csvContent = [
        headers.join(','),
        ...results.map(item => [
          `"${item.title.replace(/"/g, '""')}"`,
          item.price,
          item.originalPrice || '',
          item.sales,
          item.rating,
          item.reviews,
          `"${item.shop.replace(/"/g, '""')}"`,
          `"${item.location}"`,
          `"${item.category}"`,
          `"${item.crawledAt}"`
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

  const formatPrice = (price: number) => {
    return `¥${price.toFixed(2)}`;
  };

  const formatSales = (sales: number) => {
    if (sales >= 10000) {
      return `${(sales / 10000).toFixed(1)}万`;
    }
    return sales.toString();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">拼多多商品爬虫</h1>
          <p className="text-lg text-gray-600">智能爬取拼多多商品信息，支持多维度搜索和实时数据获取</p>
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              ⚠️ 本工具仅用于学习和演示目的，生成的是模拟数据，不涉及真实的网站爬取
            </p>
          </div>
        </div>

        {/* 爬取配置区域 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">爬取配置</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                搜索关键词
              </label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="例如: 手机、服装、零食等"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="mt-2">
                <p className="text-xs text-gray-500 mb-1">热门关键词:</p>
                <div className="flex flex-wrap gap-1">
                  {['手机', '服装', '零食', '家居', '化妆品', '数码'].map((suggestion) => (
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
                商品类别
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
                最大结果数
              </label>
              <input
                type="number"
                value={maxResults}
                onChange={(e) => setMaxResults(Number(e.target.value))}
                min="10"
                max="100"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleCrawl}
              disabled={loading}
              className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? '爬取中...' : '开始爬取商品'}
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
            <h2 className="text-xl font-semibold mb-4">实时爬取进度</h2>
            
            {/* 当前状态 */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-medium text-red-600">
                  {currentStatus || '准备中...'}
                </span>
                <span className="text-lg font-bold text-green-600">
                  已获取: {currentCount} 个商品
                </span>
              </div>
              
              {/* 进度条 */}
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-red-600 h-3 rounded-full transition-all duration-300"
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

            {/* 实时商品预览 */}
            {results.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <h3 className="font-medium mb-3 text-gray-700">
                  实时获取的商品 (已获取 {results.length} 个):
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
                      <div className="text-xs text-red-500 font-medium">
                        {formatPrice(item.price)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 详细进度日志 */}
            {progressLogs.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-4 max-h-32 overflow-y-auto">
                <h3 className="font-medium mb-2 text-gray-700">详细进度日志:</h3>
                <div className="space-y-1">
                  {progressLogs.slice(-10).map((log, index) => (
                    <div key={index} className="text-sm flex justify-between items-center">
                      <span className="text-gray-600">{log.message}</span>
                      <span className="text-green-600 font-medium">{log.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 结果展示区域 */}
        {results.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">
                爬取结果 ({results.length} 个商品)
              </h2>
              <div className="text-sm text-gray-500">
                点击商品可查看详情，价格仅供参考
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {results.map((item) => (
                <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                  {/* 商品图片 */}
                  <div className="mb-3">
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
                  </div>

                  <h3 className="font-medium text-sm mb-2 line-clamp-2 h-10">
                    {item.title}
                  </h3>
                  
                  {/* 价格信息 */}
                  <div className="mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-red-600 font-bold text-lg">
                        {formatPrice(item.price)}
                      </span>
                      {item.originalPrice && item.originalPrice > item.price && (
                        <span className="text-gray-400 line-through text-sm">
                          {formatPrice(item.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 商品信息 */}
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
                  </div>

                  {/* 店铺信息 */}
                  <div className="text-xs text-gray-500 mb-3">
                    <div>店铺: {item.shop}</div>
                    <div>发货: {item.location}</div>
                    <div>运费: {item.shipping}</div>
                  </div>

                  {/* 标签 */}
                  {item.tags.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-1">
                      {item.tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* 操作按钮 */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => window.open(`https://mobile.yangkeduo.com/goods.html?goods_id=${item.id}`, '_blank')}
                      className="flex-1 px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
                    >
                      查看商品
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 使用说明 */}
        <div className="bg-red-50 rounded-lg p-6 mt-8">
          <h2 className="text-xl font-semibold mb-4 text-red-900">使用说明</h2>
          <div className="text-red-800 space-y-2">
            <p>• <strong>智能搜索</strong>: 支持关键词搜索，自动匹配相关商品</p>
            <p>• <strong>多维筛选</strong>: 支持类别、价格范围、排序方式等多种筛选条件</p>
            <p>• <strong>实时进度</strong>: 显示当前爬取进度和已获取的商品数量</p>
            <p>• <strong>数据导出</strong>: 支持JSON和CSV格式导出，方便数据分析</p>
            <p>• <strong>商品详情</strong>: 包含价格、销量、评分、店铺等完整信息</p>
            <p>• <strong>模拟数据</strong>: 本工具生成模拟数据，用于学习和演示目的</p>
            <p>• <strong>合规说明</strong>: 不涉及真实网站爬取，符合法律法规要求</p>
          </div>
        </div>
      </div>
    </div>
  );
}