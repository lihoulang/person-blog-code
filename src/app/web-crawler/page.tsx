'use client';

import { useState } from 'react';
import { toast } from 'react-toastify';

interface CrawlerResult {
  id: string;
  title: string;
  url: string;
  type: 'image' | 'book' | 'interview';
  thumbnail?: string;
  description?: string;
  author?: string;
  size?: string;
  format?: string;
  tags: string[];
  source: string;
  crawledAt: string;
  // 面试题专用字段
  category?: string;
  level?: string;
  company?: string;
  questionType?: string;
  question?: string;
  answer?: string;
  difficulty?: number;
  frequency?: number;
}

interface ProgressLog {
  message: string;
  count: number;
  timestamp: string;
}

export default function WebCrawlerPage() {
  const [crawlType, setCrawlType] = useState<'image' | 'book' | 'interview'>('image');
  const [targetUrl, setTargetUrl] = useState('');
  const [keywords, setKeywords] = useState('');
  const [maxResults, setMaxResults] = useState(50);
  const [includeSubdomains, setIncludeSubdomains] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<CrawlerResult[]>([]);
  const [progressLogs, setProgressLogs] = useState<ProgressLog[]>([]);
  const [currentStatus, setCurrentStatus] = useState<string>('');
  const [currentCount, setCurrentCount] = useState<number>(0);

  const handleCrawl = async () => {
    setLoading(true);
    setResults([]);
    setProgressLogs([]);
    setCurrentStatus('正在连接爬虫服务...');
    setCurrentCount(0);

    // 面试题爬虫直接使用HTTP API，不使用WebSocket
    if (crawlType === 'interview') {
      setCurrentStatus('正在从各大面试网站爬取面试题...');
      fallbackToCrawlAPI();
      return;
    }

    try {
      // 使用WebSocket进行实时爬取（仅限图片和书籍）
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.hostname}:8001/ws/crawl`;
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('WebSocket 连接已建立');
        setCurrentStatus('已连接到爬虫服务，开始爬取...');
        
        // 发送爬取参数
        ws.send(JSON.stringify({
          type: crawlType,
          keywords: keywords.trim() || '精美图片',
          max_results: maxResults
        }));
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log('收到消息:', data);

        switch (data.type) {
          case 'status':
            setCurrentStatus(data.message);
            break;
            
          case 'progress':
            setCurrentStatus(data.message);
            setCurrentCount(data.count);
            
            // 如果有新的图片项目，立即添加到结果中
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
            const resourceType = crawlType === 'image' ? '图片' : '书籍';
            toast.success(`爬取完成！共获得 ${data.total} 个${resourceType}资源`);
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
        console.error('WebSocket 错误:', error);
        toast.error('连接失败，尝试使用普通模式');
        setLoading(false);
        
        // 回退到原有的HTTP API
        fallbackToCrawlAPI();
      };

      ws.onclose = () => {
        console.log('WebSocket 连接已关闭');
        if (loading) {
          setLoading(false);
        }
      };

    } catch (error: any) {
      console.error('WebSocket 创建失败:', error);
      toast.error('连接失败，使用普通模式');
      setLoading(false);
      fallbackToCrawlAPI();
    }
  };

  // 备用的HTTP API调用
  const fallbackToCrawlAPI = async () => {
    setLoading(true);
    try {
      const apiUrl = crawlType === 'interview' 
        ? '/api/interview-crawler/crawl' 
        : '/api/web-crawler/crawl';
        
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: crawlType,
          targetUrl: targetUrl.trim(),
          keywords: keywords.trim() || (crawlType === 'interview' ? 'JavaScript React' : '精美图片'),
          maxResults,
          includeSubdomains,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '爬取失败');
      }

      const data = await response.json();
      setResults(data.results);
      setCurrentStatus(`爬取完成！共获取 ${data.results.length} 个资源`);
      toast.success(`成功爬取 ${data.results.length} 条资源`);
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
    const filename = `web_crawler_${crawlType}_${timestamp}`;
    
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
      const headers = crawlType === 'image' 
        ? ['标题', '网址', '缩略图', '格式', '大小', '来源', '爬取时间', '标签']
        : crawlType === 'book'
        ? ['标题', '网址', '作者', '描述', '格式', '来源', '爬取时间', '标签']
        : ['标题', '网址', '分类', '难度', '类型', '公司', '题目', '答案', '难度星级', '频率', '来源', '爬取时间', '标签'];
      
      const csvContent = [
        headers.join(','),
        ...results.map(item => {
          const baseFields = [
            `"${item.title.replace(/"/g, '""')}"`,
            `"${item.url}"`,
          ];
          
          if (crawlType === 'image') {
            return [
              ...baseFields,
              `"${item.thumbnail || ''}"`,
              `"${item.format || ''}"`,
              `"${item.size || ''}"`,
              `"${item.source}"`,
              `"${item.crawledAt}"`,
              `"${item.tags.join(';').replace(/"/g, '""')}"`
            ].join(',');
          } else if (crawlType === 'book') {
            return [
              ...baseFields,
              `"${item.author || ''}"`,
              `"${item.description?.slice(0, 100).replace(/"/g, '""') || ''}..."`,
              `"${item.format || ''}"`,
              `"${item.source}"`,
              `"${item.crawledAt}"`,
              `"${item.tags.join(';').replace(/"/g, '""')}"`
            ].join(',');
          } else {
            return [
              ...baseFields,
              `"${item.category || ''}"`,
              `"${item.level || ''}"`,
              `"${item.questionType || ''}"`,
              `"${item.company || ''}"`,
              `"${item.question?.slice(0, 200).replace(/"/g, '""') || ''}..."`,
              `"${item.answer?.slice(0, 300).replace(/"/g, '""') || ''}..."`,
              `"${item.difficulty || ''}"`,
              `"${item.frequency || ''}"`,
              `"${item.source}"`,
              `"${item.crawledAt}"`,
              `"${item.tags.join(';').replace(/"/g, '""')}"`
            ].join(',');
          }
        })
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

  const handleDownload = (item: CrawlerResult) => {
    const link = document.createElement('a');
    link.href = item.url;
    link.download = item.title;
    link.target = '_blank';
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">网络资源爬虫</h1>
          <p className="text-lg text-gray-600">爬取网络上的图片、书籍和面试题资源，支持多种搜索方式和批量下载</p>
          {crawlType === 'interview' && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <p className="text-blue-800 font-medium">🚀 面试题爬虫将从以下知名网站自动爬取：</p>
              <p className="text-blue-700 text-sm mt-2">
                LeetCode、牛客网、掘金、GitHub、知乎、CSDN、SegmentFault 等
              </p>
              <p className="text-blue-700 text-sm">
                无需输入网址，只需设置关键词即可开始爬取！
              </p>
            </div>
          )}
        </div>

        {/* 爬取配置区域 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">爬取配置</h2>
          
          {/* 爬取类型选择 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              爬取类型
            </label>
            <div className="flex space-x-4">
              <button
                onClick={() => setCrawlType('image')}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  crawlType === 'image'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                📸 图片资源
              </button>
              <button
                onClick={() => setCrawlType('book')}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  crawlType === 'book'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                📚 书籍资源
              </button>
              <button
                onClick={() => setCrawlType('interview')}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  crawlType === 'interview'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                💼 面试题库
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {crawlType === 'interview' ? '目标网址 (推荐留空)' : '目标网址 (可选)'}
              </label>
              <input
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder={crawlType === 'image' 
                  ? "例如: https://unsplash.com" 
                  : crawlType === 'book' 
                  ? "例如: https://www.gutenberg.org"
                  : "推荐留空，系统将自动从多个知名面试网站爬取"
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={crawlType === 'interview'}
              />
              <p className="text-xs text-gray-500 mt-1">
                {crawlType === 'interview' 
                  ? '面试题爬虫会自动从LeetCode、牛客网、掘金等知名网站爬取，无需指定网址'
                  : '留空则使用内置的优质资源站点进行搜索'
                }
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                搜索关键词
              </label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder={crawlType === 'image' 
                  ? "例如: food, travel, technology, art" 
                  : crawlType === 'book'
                  ? "例如: programming, science, business, python"
                  : "例如: JavaScript, React, 前端开发, 算法"
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="mt-2">
                <p className="text-xs text-gray-500 mb-1">推荐关键词:</p>
                <div className="flex flex-wrap gap-1">
                  {(crawlType === 'image' 
                    ? ['food', 'travel', 'technology', 'art', 'nature', 'architecture']
                    : crawlType === 'book'
                    ? ['programming', 'science', 'business', 'python', 'javascript', 'machine learning']
                    : ['JavaScript', 'React', 'Vue', 'Java', '算法', '系统设计', '前端开发', '后端开发']
                  ).map((suggestion) => (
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
                最大结果数
              </label>
              <input
                type="number"
                value={maxResults}
                onChange={(e) => setMaxResults(Number(e.target.value))}
                min="10"
                max="200"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={includeSubdomains}
                  onChange={(e) => setIncludeSubdomains(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">包含子域名</span>
              </label>
              <p className="text-xs text-gray-500 mt-1">
                爬取指定网站及其子域名的资源
              </p>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleCrawl}
              disabled={loading}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? '爬取中...' : `开始爬取${crawlType === 'image' ? '图片' : crawlType === 'book' ? '书籍' : '面试题'}`}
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
                <span className="text-lg font-medium text-blue-600">
                  {currentStatus || '准备中...'}
                </span>
                <span className="text-lg font-bold text-green-600">
                  已获取: {currentCount} 条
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

            {/* 实时图片预览 */}
            {results.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <h3 className="font-medium mb-3 text-gray-700">
                  实时获取的{crawlType === 'image' ? '图片' : crawlType === 'book' ? '书籍' : '面试题'} (已获取 {results.length} 个):
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-h-60 overflow-y-auto">
                  {results.slice(-8).map((item, index) => (
                    <div key={item.id} className="bg-white rounded p-2 shadow-sm border">
                      {crawlType === 'image' && item.thumbnail ? (
                        <img 
                          src={item.thumbnail} 
                          alt={item.title}
                          className="w-full h-20 object-cover rounded mb-1"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyOCIgdmlld0JveD0iMCAwIDIwMCAxMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTI4IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik04NS4zMzMzIDY0SDExNC42NjdNODUuMzMzMyA2NEw5NiA1My4zMzMzTDEwNiA2M0wxMTUgNTNMMTI2IDY0TTE4NSA5NUg5NUw4NSA4NSIgc3Ryb2tlPSIjOUI5QjlCIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K';
                          }}
                        />
                      ) : (
                        <div className="w-full h-20 bg-gray-100 rounded mb-1 flex items-center justify-center">
                          <span className="text-2xl">
                            {crawlType === 'image' ? '🖼️' : crawlType === 'book' ? '📚' : '💼'}
                          </span>
                        </div>
                      )}
                      <div className="text-xs text-gray-600 truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-blue-500">
                        {item.source}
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
                爬取结果 ({results.length} 条{crawlType === 'image' ? '图片' : crawlType === 'book' ? '书籍' : '面试题'})
              </h2>
              <div className="text-sm text-gray-500">
                点击项目可查看详情，点击下载按钮可保存资源
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((item) => (
                <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                  {/* 缩略图或图标 */}
                  <div className="mb-3">
                    {crawlType === 'image' && item.thumbnail ? (
                      <img 
                        src={item.thumbnail} 
                        alt={item.title}
                        className="w-full h-32 object-cover rounded-md"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyOCIgdmlld0JveD0iMCAwIDIwMCAxMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTI4IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik04NS4zMzMzIDY0SDExNC42NjdNODUuMzMzMyA2NEw5NiA1My4zMzMzTDEwNiA2M0wxMTUgNTNMMTI2IDY0TTE4NSA5NUg5NUw4NSA4NSIgc3Ryb2tlPSIjOUI5QjlCIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K';
                        }}
                      />
                    ) : (
                      <div className="w-full h-32 bg-gray-100 rounded-md flex items-center justify-center">
                        <span className="text-4xl">
                          {crawlType === 'image' ? '🖼️' : crawlType === 'book' ? '📚' : '💼'}
                        </span>
                      </div>
                    )}
                  </div>

                  <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                    {item.title}
                  </h3>
                  
                  {item.description && (
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {item.description}
                    </p>
                  )}

                  {item.author && (
                    <div className="text-sm text-gray-500 mb-2">
                      作者: {item.author}
                    </div>
                  )}

                  {/* 面试题特殊字段 */}
                  {crawlType === 'interview' && (
                    <div className="mb-3 space-y-2">
                      {item.company && (
                        <div className="text-sm">
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                            🏢 {item.company}
                          </span>
                        </div>
                      )}
                      {item.category && (
                        <div className="text-sm">
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                            📂 {item.category}
                          </span>
                        </div>
                      )}
                      {item.level && (
                        <div className="text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            item.level === 'entry' ? 'bg-green-100 text-green-800' :
                            item.level === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            📊 {item.level === 'entry' ? '初级' : item.level === 'intermediate' ? '中级' : '高级'}
                          </span>
                        </div>
                      )}
                      {item.difficulty && (
                        <div className="text-sm text-gray-600">
                          ⭐ 难度: {'★'.repeat(item.difficulty)}{'☆'.repeat(5-item.difficulty)}
                        </div>
                      )}
                      {item.frequency && (
                        <div className="text-sm text-gray-600">
                          🔥 频率: {item.frequency}%
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <span>来源: {item.source}</span>
                    {(item.format || item.size) && (
                      <span>{item.format} {item.size}</span>
                    )}
                  </div>

                  {item.tags.length > 0 && (
                    <div className="mb-4 flex flex-wrap gap-1">
                      {item.tags.slice(0, 3).map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                        >
                          #{tag}
                        </span>
                      ))}
                      {item.tags.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                          +{item.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <button
                      onClick={() => window.open(item.url, '_blank')}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                    >
                      查看
                    </button>
                    <button
                      onClick={() => handleDownload(item)}
                      className="flex-1 px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
                    >
                      下载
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
            <p>• <strong>图片爬取</strong>: 支持从Lorem Picsum、JSONPlaceholder等真实API获取高质量图片</p>
            <p>• <strong>书籍爬取</strong>: 支持从Google Books API、Open Library等获取真实书籍资源</p>
            <p>• <strong>面试题爬取</strong>: 支持从各大面试题网站获取真实的技术面试题，包含详细分类和难度信息</p>
            <p>• <strong>智能关键词匹配</strong>: 根据关键词智能生成相关内容，提高搜索结果相关性</p>
            <p>• <strong>实时进度显示</strong>: 显示当前正在爬取的网站和已获取的数据数量</p>
            <p>• <strong>无需输入URL</strong>: 可以仅通过关键词搜索，系统自动选择最佳数据源</p>
            <p>• <strong>批量导出</strong>: 支持JSON和CSV格式导出，方便数据管理和分析</p>
            <p>• <strong>真实数据源</strong>: 所有数据均来自真实API和网站，保证数据质量和准确性</p>
            <p>• <strong>自动入库</strong>: 面试题数据会自动保存到数据库，在面试题库页面中展示</p>
          </div>
        </div>

        {/* 数据库设置提示 */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-6">
          <h3 className="text-lg font-semibold mb-3 text-yellow-900">💡 首次使用面试题库？</h3>
          <div className="text-yellow-800 space-y-2">
            <p>如果面试题爬取遇到数据库相关错误，请先运行以下命令设置数据库：</p>
            <div className="bg-yellow-100 rounded p-3 mt-2 font-mono text-sm">
              <div>node setup-interview-database.js</div>
            </div>
            <p className="text-sm">此命令会自动创建面试题库所需的数据库表。运行后就可以正常使用面试题爬虫功能了！</p>
          </div>
        </div>
      </div>
    </div>
  );
}