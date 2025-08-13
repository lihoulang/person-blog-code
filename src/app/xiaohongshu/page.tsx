'use client';

import { useState } from 'react';
import { toast } from 'react-toastify';

interface NoteData {
  note_id: string;
  title: string;
  content: string;
  author: string;
  like_count: number;
  comment_count: number;
  share_count: number;
  create_time: string;
  tags: string[];
  images: string[];
}

export default function XiaohongshuPage() {
  const [keyword, setKeyword] = useState('');
  const [minLikes, setMinLikes] = useState(100);
  const [pages, setPages] = useState(3);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<NoteData[]>([]);
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');

  const handleSearch = async () => {
    if (!keyword.trim()) {
      toast.error('请输入搜索关键词');
      return;
    }

    if (!apiKey || !apiSecret) {
      toast.error('请先配置API密钥');
      return;
    }

    setLoading(true);
    setResults([]);

    try {
      const response = await fetch('/api/xiaohongshu/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          keyword,
          pages,
          minLikes,
          category,
          apiKey,
          apiSecret,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '搜索失败');
      }

      const data = await response.json();
      setResults(data.results);
      toast.success(`成功获取 ${data.results.length} 条内容`);
    } catch (error: any) {
      toast.error(error.message || '搜索失败，请重试');
      console.error('搜索失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGetTrending = async () => {
    if (!apiKey || !apiSecret) {
      toast.error('请先配置API密钥');
      return;
    }

    setLoading(true);
    setResults([]);

    try {
      const response = await fetch('/api/xiaohongshu/trending', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          category,
          limit: 50,
          minLikes,
          apiKey,
          apiSecret,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || '获取热门内容失败');
      }

      const data = await response.json();
      setResults(data.results);
      toast.success(`成功获取 ${data.results.length} 条热门内容`);
    } catch (error: any) {
      toast.error(error.message || '获取失败，请重试');
      console.error('获取失败:', error);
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
    
    if (format === 'json') {
      const blob = new Blob([JSON.stringify(results, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `xiaohongshu_data_${timestamp}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      // CSV导出
      const headers = ['标题', '作者', '点赞数', '评论数', '分享数', '创建时间', '标签', '内容摘要'];
      const csvContent = [
        headers.join(','),
        ...results.map(item => [
          `"${item.title.replace(/"/g, '""')}"`,
          `"${item.author.replace(/"/g, '""')}"`,
          item.like_count,
          item.comment_count,
          item.share_count,
          item.create_time,
          `"${item.tags.join(';').replace(/"/g, '""')}"`,
          `"${item.content.slice(0, 100).replace(/"/g, '""')}..."`
        ].join(','))
      ].join('\n');

      const blob = new Blob(['\ufeff' + csvContent], {
        type: 'text/csv;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `xiaohongshu_data_${timestamp}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }

    toast.success(`数据已导出为 ${format.toUpperCase()} 格式`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">小红书内容爬虫</h1>
          <p className="text-lg text-gray-600">搜索和获取小红书优质内容，支持多种筛选条件和数据导出</p>
        </div>

        {/* API配置区域 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">API 配置</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client ID
              </label>
              <input
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="请输入您的 Client ID"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client Secret
              </label>
              <input
                type="password"
                value={apiSecret}
                onChange={(e) => setApiSecret(e.target.value)}
                placeholder="请输入您的 Client Secret"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* 搜索配置区域 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">搜索配置</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                搜索关键词
              </label>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="例如: 美食、旅行、穿搭"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                分类
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">全部</option>
                <option value="fashion">时尚</option>
                <option value="beauty">美妆</option>
                <option value="food">美食</option>
                <option value="travel">旅行</option>
                <option value="lifestyle">生活</option>
                <option value="fitness">健身</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                最小点赞数
              </label>
              <input
                type="number"
                value={minLikes}
                onChange={(e) => setMinLikes(Number(e.target.value))}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                抓取页数
              </label>
              <input
                type="number"
                value={pages}
                onChange={(e) => setPages(Number(e.target.value))}
                min="1"
                max="10"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? '搜索中...' : '搜索内容'}
            </button>

            <button
              onClick={handleGetTrending}
              disabled={loading}
              className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? '获取中...' : '获取热门'}
            </button>

            {results.length > 0 && (
              <>
                <button
                  onClick={() => handleExport('json')}
                  className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                >
                  导出 JSON
                </button>

                <button
                  onClick={() => handleExport('csv')}
                  className="px-6 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
                >
                  导出 CSV
                </button>
              </>
            )}
          </div>
        </div>

        {/* 结果展示区域 */}
        {results.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">
              搜索结果 ({results.length} 条)
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((item) => (
                <div key={item.note_id} className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                  <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                    {item.title}
                  </h3>
                  
                  <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                    {item.content}
                  </p>

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                    <span>@{item.author}</span>
                    <span>{new Date(item.create_time).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex space-x-4">
                      <span className="flex items-center">
                        <span className="text-red-500">❤</span>
                        <span className="ml-1">{item.like_count}</span>
                      </span>
                      <span className="flex items-center">
                        <span className="text-blue-500">💬</span>
                        <span className="ml-1">{item.comment_count}</span>
                      </span>
                      <span className="flex items-center">
                        <span className="text-green-500">📤</span>
                        <span className="ml-1">{item.share_count}</span>
                      </span>
                    </div>
                  </div>

                  {item.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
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
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 使用说明 */}
        <div className="bg-blue-50 rounded-lg p-6 mt-8">
          <h2 className="text-xl font-semibold mb-4 text-blue-900">使用说明</h2>
          <div className="text-blue-800 space-y-2">
            <p>• <strong>API配置</strong>: 需要先在小红书开放平台注册并获取 Client ID 和 Client Secret</p>
            <p>• <strong>搜索内容</strong>: 根据关键词搜索相关笔记，支持多种筛选条件</p>
            <p>• <strong>获取热门</strong>: 获取指定分类下的热门内容</p>
            <p>• <strong>数据导出</strong>: 支持导出为 JSON 和 CSV 格式，方便后续分析</p>
            <p>• <strong>注意事项</strong>: 请遵守小红书平台规则，合理使用API，避免频繁请求</p>
          </div>
        </div>
      </div>
    </div>
  );
}