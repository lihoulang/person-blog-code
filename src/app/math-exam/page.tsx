'use client';

import React, { useState, useEffect } from 'react';

interface CrawlTask {
  id: string;
  status: 'running' | 'completed' | 'failed';
  progress: number;
  results: CrawlResult[];
  logs: CrawlLog[];
  startTime: string;
  endTime?: string;
}

interface CrawlResult {
  title: string;
  content: string;
  source: string;
  url: string;
  university?: string;
  year?: string;
  subject?: string;
  extractedAt: string;
}

interface CrawlLog {
  level: 'info' | 'error' | 'warning';
  message: string;
  timestamp: string;
  details?: any;
}

interface CrawlRequest {
  keywords: string[];
  searchMode: 'general' | 'university' | 'custom';
  university?: string;
  year?: string;
  maxResults?: number;
}

export default function MathExamPage() {
  const [activeTab, setActiveTab] = useState('crawler');
  const [tasks, setTasks] = useState<CrawlTask[]>([]);
  const [currentTask, setCurrentTask] = useState<CrawlTask | null>(null);
  const [showLogs, setShowLogs] = useState(false);
  const [loading, setLoading] = useState(false);

  // 爬虫表单状态
  const [crawlForm, setCrawlForm] = useState<CrawlRequest>({
    keywords: ['数学分析真题'],
    searchMode: 'general',
    university: '',
    year: '',
    maxResults: 20
  });

  // 配置数据
  const universities = [
    '北京大学', '清华大学', '复旦大学', '上海交通大学', '浙江大学',
    '南京大学', '中科大', '中国科学技术大学', '华中科技大学', 
    '西安交通大学', '哈尔滨工业大学', '北京理工大学', 
    '北京航空航天大学', '天津大学', '华南理工大学', '中山大学',
    '四川大学', '山东大学', '吉林大学', '大连理工大学', 
    '华东师范大学', '南开大学', '东南大学', '中南大学'
  ];

  const years = Array.from({ length: 35 }, (_, i) => (new Date().getFullYear() - i).toString());

  // 获取任务列表
  const fetchTasks = async () => {
    try {
      const response = await fetch('http://localhost:8001/api/crawl/tasks');
      if (response.ok) {
        const data = await response.json();
        setTasks(data.tasks || []);
      }
    } catch (error) {
      console.error('获取任务列表失败:', error);
    }
  };

  // 获取任务详情
  const fetchTaskDetails = async (taskId: string) => {
    try {
      const response = await fetch(`http://localhost:8001/api/crawl/status/${taskId}`);
      if (response.ok) {
        const data = await response.json();
        setCurrentTask(data);
      }
    } catch (error) {
      console.error('获取任务详情失败:', error);
    }
  };

  // 启动爬虫任务
  const startCrawl = async () => {
    if (loading) return;
    
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8001/api/crawl/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(crawlForm),
      });

      if (response.ok) {
        const data = await response.json();
        alert('爬虫任务已启动！任务ID: ' + data.task_id);
        fetchTasks();
        // 开始轮询任务状态
        pollTaskStatus(data.task_id);
      } else {
        const errorData = await response.json();
        alert('启动爬虫失败: ' + errorData.message);
      }
    } catch (error) {
      console.error('启动爬虫失败:', error);
      alert('启动爬虫失败: 无法连接到后端服务');
    } finally {
      setLoading(false);
    }
  };

  // 轮询任务状态
  const pollTaskStatus = (taskId: string) => {
    const interval = setInterval(async () => {
      try {
        await fetchTaskDetails(taskId);
        await fetchTasks();
        
        // 检查任务是否完成
        const response = await fetch(`http://localhost:8001/api/crawl/status/${taskId}`);
        if (response.ok) {
          const data = await response.json();
          if (data.status === 'completed' || data.status === 'failed') {
            clearInterval(interval);
          }
        }
      } catch (error) {
        console.error('轮询任务状态失败:', error);
        clearInterval(interval);
      }
    }, 2000);
  };

  // 组件加载时获取任务列表
  useEffect(() => {
    fetchTasks();
  }, []);

  // 辅助函数
  const addKeyword = () => {
    setCrawlForm(prev => ({
      ...prev,
      keywords: [...prev.keywords, '']
    }));
  };

  const removeKeyword = (index: number) => {
    setCrawlForm(prev => ({
      ...prev,
      keywords: prev.keywords.filter((_, i) => i !== index)
    }));
  };

  const updateKeyword = (index: number, value: string) => {
    setCrawlForm(prev => ({
      ...prev,
      keywords: prev.keywords.map((keyword, i) => i === index ? value : keyword)
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'text-blue-600';
      case 'completed': return 'text-green-600';
      case 'failed': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'error': return 'text-red-600';
      case 'warning': return 'text-yellow-600';
      case 'info': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">数学真题爬虫</h1>
          <p className="text-gray-600 mt-2">自动爬取各大高校数学分析真题和解析</p>
        </div>
      </div>

      {/* Tab导航 */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'crawler', label: '爬虫工具' },
            { key: 'tasks', label: '任务管理' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* 爬虫工具页面 */}
      {activeTab === 'crawler' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 爬虫配置 */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium mb-4 flex items-center">
                <span className="text-2xl mr-2">🔍</span>
                爬虫配置
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">搜索模式</label>
                  <select
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    value={crawlForm.searchMode}
                    onChange={(e) => setCrawlForm(prev => ({ ...prev, searchMode: e.target.value as any }))}
                  >
                    <option value="general">通用搜索 - 使用通用关键词搜索</option>
                    <option value="university">院校专项 - 针对特定大学搜索</option>
                    <option value="custom">自定义 - 使用自定义关键词</option>
                  </select>
                </div>

                {crawlForm.searchMode === 'university' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">目标大学</label>
                      <select
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        value={crawlForm.university}
                        onChange={(e) => setCrawlForm(prev => ({ ...prev, university: e.target.value }))}
                      >
                        <option value="">选择大学</option>
                        {universities.map(university => (
                          <option key={university} value={university}>
                            {university}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">年份</label>
                      <select
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        value={crawlForm.year}
                        onChange={(e) => setCrawlForm(prev => ({ ...prev, year: e.target.value }))}
                      >
                        <option value="">选择年份</option>
                        {years.map(year => (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">搜索关键词</label>
                  <div className="space-y-2">
                    {crawlForm.keywords.map((keyword, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                          value={keyword}
                          onChange={(e) => updateKeyword(index, e.target.value)}
                          placeholder="输入搜索关键词"
                        />
                        {crawlForm.keywords.length > 1 && (
                          <button
                            className="px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => removeKeyword(index)}
                          >
                            删除
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      className="px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
                      onClick={addKeyword}
                    >
                      添加关键词
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">最大结果数</label>
                  <input
                    type="number"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    value={crawlForm.maxResults}
                    onChange={(e) => setCrawlForm(prev => ({ ...prev, maxResults: parseInt(e.target.value) || 20 }))}
                    min="1"
                    max="100"
                  />
                </div>

                <button
                  onClick={startCrawl}
                  disabled={loading || crawlForm.keywords.some(k => !k.trim())}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      启动中...
                    </>
                  ) : (
                    <>
                      <span className="mr-2">▶️</span>
                      开始爬取
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* 实时状态 */}
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium mb-4 flex items-center">
                <span className="text-2xl mr-2">📊</span>
                实时状态
              </h3>
              {currentTask ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">任务状态</span>
                    <span className={`text-sm font-medium ${getStatusColor(currentTask.status)}`}>
                      {currentTask.status === 'running' ? '运行中 🔄' : 
                       currentTask.status === 'completed' ? '已完成 ✅' : '失败 ❌'}
                    </span>
                  </div>

                  {/* 当前执行信息 */}
                  {currentTask.logs && currentTask.logs.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                      <div className="text-sm font-medium text-gray-700">当前执行情况:</div>
                      {(() => {
                        const recentLogs = currentTask.logs.slice(-3).reverse();
                        const currentKeyword = recentLogs.find(log => log.message.includes('正在搜索关键词'));
                        const currentSource = recentLogs.find(log => log.message.includes('百度学术') || log.message.includes('GitHub'));
                        
                        return (
                          <div className="space-y-1">
                            {currentKeyword && (
                              <div className="flex items-center text-sm">
                                <span className="text-blue-600 mr-2">🔍</span>
                                <span className="font-medium">搜索关键词:</span>
                                <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                                  {currentKeyword.message.replace('正在搜索关键词: ', '')}
                                </span>
                              </div>
                            )}
                            {currentSource && (
                              <div className="flex items-center text-sm">
                                <span className="text-green-600 mr-2">🌐</span>
                                <span className="font-medium">当前来源:</span>
                                <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                                  {currentSource.message.includes('百度学术') ? '百度学术' : 
                                   currentSource.message.includes('GitHub') ? 'GitHub' : '未知来源'}
                                </span>
                              </div>
                            )}
                            {currentTask.status === 'running' && (
                              <div className="flex items-center text-sm text-gray-600">
                                <div className="animate-spin mr-2">🔄</div>
                                <span>正在爬取中...</span>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}
                  
                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span>爬取进度</span>
                      <span>{currentTask.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full transition-all duration-500 ${
                          currentTask.status === 'running' ? 'bg-gradient-to-r from-blue-500 to-blue-600 animate-pulse' :
                          currentTask.status === 'completed' ? 'bg-green-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${currentTask.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">已找到结果</span>
                      <span className="text-sm font-bold text-green-600">{currentTask.results?.length || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">日志条数</span>
                      <span className="text-sm text-gray-600">{currentTask.logs?.length || 0}</span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <button
                      onClick={() => setShowLogs(!showLogs)}
                      className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 flex items-center justify-center"
                    >
                      <span className="mr-2">📝</span>
                      {showLogs ? '隐藏日志' : '查看详细日志'}
                    </button>

                    {showLogs && currentTask.logs && (
                      <div className="mt-4 max-h-80 overflow-y-auto space-y-2 border rounded p-3 bg-gray-50">
                        {currentTask.logs.slice().reverse().map((log, index) => (
                          <div key={index} className="text-xs border-l-2 pl-3 py-2 ${
                            log.level === 'error' ? 'border-red-400 bg-red-50' :
                            log.level === 'warning' ? 'border-yellow-400 bg-yellow-50' :
                            'border-blue-400 bg-blue-50'
                          }">
                            <div className="flex items-center justify-between mb-1">
                              <div className={`font-mono font-semibold ${getLogLevelColor(log.level)}`}>
                                [{log.level.toUpperCase()}] 
                                {log.message.includes('百度学术') && '🌐 '}
                                {log.message.includes('GitHub') && '📚 '}
                                {log.message.includes('搜索关键词') && '🔍 '}
                                {log.message.includes('爬虫任务') && '🚀 '}
                              </div>
                              <div className="text-gray-500 text-xs">
                                {new Date(log.timestamp).toLocaleTimeString()}
                              </div>
                            </div>
                            <div className="text-gray-700 font-medium">{log.message}</div>
                            {log.details && (
                              <div className="mt-2 p-2 bg-white rounded border text-gray-600">
                                {log.details.url && (
                                  <div className="mb-1">
                                    <span className="font-semibold">URL:</span> 
                                    <a href={log.details.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-1">
                                      {log.details.url}
                                    </a>
                                  </div>
                                )}
                                {log.details.keyword && (
                                  <div className="mb-1">
                                    <span className="font-semibold">关键词:</span> 
                                    <span className="ml-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">{log.details.keyword}</span>
                                  </div>
                                )}
                                {log.details.resultCount !== undefined && (
                                  <div className="mb-1">
                                    <span className="font-semibold">结果数:</span> 
                                    <span className="ml-1 font-bold text-green-600">{log.details.resultCount}</span>
                                  </div>
                                )}
                                {Object.keys(log.details).length > 0 && !log.details.url && !log.details.keyword && !log.details.resultCount && (
                                  <pre className="text-xs overflow-x-auto">{JSON.stringify(log.details, null, 2)}</pre>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <div className="text-4xl mb-2">💤</div>
                  <p>暂无活动任务</p>
                  <p className="text-sm">点击"开始爬取"启动新任务</p>
                </div>
              )}
            </div>
          </div>

          {/* 爬取结果 */}
          {currentTask && currentTask.results && currentTask.results.length > 0 && (
            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium flex items-center">
                  <span className="text-2xl mr-2">📚</span>
                  爬取结果 ({currentTask.results.length})
                </h3>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => fetchTaskDetails(currentTask.id)}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200"
                  >
                    🔄 刷新
                  </button>
                  {currentTask.results.length > 0 && (
                    <button 
                      onClick={async () => {
                        try {
                          const response = await fetch(`http://localhost:8001/api/crawl/export/${currentTask.id}`, {
                            method: 'POST'
                          });
                          if (response.ok) {
                            const data = await response.json();
                            alert(`结果已导出到文件: ${data.file_path}`);
                          }
                        } catch (error) {
                          alert('导出失败: ' + error);
                        }
                      }}
                      className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
                    >
                      💾 导出
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-4">
                {currentTask.results.map((result, index) => (
                  <div key={index} className="border-2 rounded-lg p-5 hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg text-gray-900 mb-2 leading-tight">
                          {result.title}
                        </h4>
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            result.source === '百度学术' ? 'bg-red-100 text-red-800' :
                            result.source === 'GitHub' ? 'bg-gray-100 text-gray-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {result.source === '百度学术' ? '🎓 百度学术' :
                             result.source === 'GitHub' ? '💻 GitHub' :
                             '🔍 ' + result.source}
                          </span>
                          <span className="text-xs text-gray-500">
                            📅 {new Date(result.extractedAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* 内容预览 */}
                    <div className="bg-gray-50 rounded-lg p-4 mb-3">
                      <div className="text-sm text-gray-700 leading-relaxed">
                        {result.content.length > 200 ? (
                          <>
                            <p className="mb-2">{result.content.substring(0, 200)}...</p>
                            <details className="cursor-pointer">
                              <summary className="text-blue-600 hover:text-blue-800 font-medium">
                                展开查看完整内容 ▼
                              </summary>
                              <div className="mt-2 pt-2 border-t border-gray-200">
                                <p className="whitespace-pre-wrap">{result.content}</p>
                              </div>
                            </details>
                          </>
                        ) : (
                          <p className="whitespace-pre-wrap">{result.content}</p>
                        )}
                      </div>
                    </div>
                    
                    {/* 元数据信息 */}
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      {result.university && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-800 rounded">
                          <span>🏫</span>
                          <span>{result.university}</span>
                        </div>
                      )}
                      {result.year && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-800 rounded">
                          <span>📅</span>
                          <span>{result.year}年</span>
                        </div>
                      )}
                      {result.subject && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded">
                          <span>📚</span>
                          <span>{result.subject}</span>
                        </div>
                      )}
                      {result.url && (
                        <a 
                          href={result.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded hover:bg-blue-200 transition-colors"
                        >
                          <span>🔗</span>
                          <span>查看原文</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* 结果统计 */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="text-2xl font-bold text-blue-600">{currentTask.results.length}</div>
                    <div className="text-sm text-blue-800">总结果数</div>
                  </div>
                  <div className="bg-red-50 rounded-lg p-3">
                    <div className="text-2xl font-bold text-red-600">
                      {currentTask.results.filter(r => r.source === '百度学术').length}
                    </div>
                    <div className="text-sm text-red-800">百度学术</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-2xl font-bold text-gray-600">
                      {currentTask.results.filter(r => r.source === 'GitHub').length}
                    </div>
                    <div className="text-sm text-gray-800">GitHub</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3">
                    <div className="text-2xl font-bold text-green-600">
                      {currentTask.results.filter(r => r.university).length}
                    </div>
                    <div className="text-sm text-green-800">已识别院校</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 任务管理页面 */}
      {activeTab === 'tasks' && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium mb-4 flex items-center">
            <span className="text-2xl mr-2">📋</span>
            任务历史
          </h3>
          <div className="space-y-4">
            {tasks.map((task) => (
              <div 
                key={task.id} 
                className="border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setCurrentTask(task);
                  setActiveTab('crawler');
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">任务 {task.id}</div>
                    <div className="text-sm text-gray-500">
                      开始时间: {new Date(task.startTime).toLocaleString()}
                    </div>
                    {task.endTime && (
                      <div className="text-sm text-gray-500">
                        结束时间: {new Date(task.endTime).toLocaleString()}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-medium ${getStatusColor(task.status)}`}>
                      {task.status === 'running' ? '运行中' : 
                       task.status === 'completed' ? '已完成' : '失败'}
                    </div>
                    <div className="text-sm text-gray-500">{task.results?.length || 0} 个结果</div>
                    <div className="text-sm text-gray-500">{task.progress}% 完成</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {tasks.length === 0 && (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">📭</div>
              <p className="text-gray-500">暂无任务历史</p>
              <p className="text-sm text-gray-400">执行爬虫任务后会在这里显示</p>
            </div>
          )}
        </div>
      )}

      {/* 后端服务状态检查 */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center">
          <div className="text-yellow-600 mr-2">⚠️</div>
          <div>
            <h4 className="text-sm font-medium text-yellow-800">服务依赖</h4>
            <p className="text-sm text-yellow-700">
              此功能需要后端Python服务运行在 http://localhost:8001
            </p>
            <p className="text-xs text-yellow-600 mt-1">
              请确保 backend-python 目录下的爬虫服务已启动
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}