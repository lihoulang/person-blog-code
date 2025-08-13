'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

interface ExamPaper {
  id: string;
  title: string;
  subject: string;
  year: string;
  examType: string; // 考研、高考、四六级等
  difficulty: 'easy' | 'medium' | 'hard';
  price: number;
  originalPrice: number;
  downloads: number;
  rating: number;
  reviews: number;
  preview: string[];
  tags: string[];
  description: string;
  author: string;
  format: string[];
  pages: number;
  hasAnswers: boolean;
  hasExplanation: boolean;
  cover: string;
  discount?: number;
  isNew: boolean;
  isHot: boolean;
}

export default function SaleProblemPage() {
  const [papers, setPapers] = useState<ExamPaper[]>([]);
  const [filteredPapers, setFilteredPapers] = useState<ExamPaper[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedExamType, setSelectedExamType] = useState('all');
  const [sortBy, setSortBy] = useState('downloads');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [currentTab, setCurrentTab] = useState<'browse' | 'cart' | 'orders'>('browse');
  const [cartItems, setCartItems] = useState<string[]>([]);

  // 模拟真题数据
  const mockPapers: ExamPaper[] = [
    {
      id: 'paper1',
      title: '2024年考研数学一真题及详解',
      subject: '数学',
      year: '2024',
      examType: '考研',
      difficulty: 'hard',
      price: 29.9,
      originalPrice: 39.9,
      downloads: 15642,
      rating: 4.9,
      reviews: 892,
      preview: ['预览图1', '预览图2', '预览图3'],
      tags: ['高等数学', '线性代数', '概率论', '最新真题'],
      description: '2024年全国硕士研究生入学考试数学一真题，包含完整试题、标准答案和详细解析。由权威数学教师编写，解析详细，适合考研复习使用。',
      author: '清华数学教研组',
      format: ['PDF', 'Word'],
      pages: 48,
      hasAnswers: true,
      hasExplanation: true,
      cover: 'https://via.placeholder.com/300x400/3B82F6/FFFFFF?text=数学一',
      discount: 25,
      isNew: true,
      isHot: true
    },
    {
      id: 'paper2',
      title: '2023年英语四级真题精选',
      subject: '英语',
      year: '2023',
      examType: '四六级',
      difficulty: 'medium',
      price: 19.9,
      originalPrice: 24.9,
      downloads: 28934,
      rating: 4.7,
      reviews: 1256,
      preview: ['预览图1', '预览图2'],
      tags: ['听力', '阅读', '写作', '翻译'],
      description: '精选2023年大学英语四级考试真题，包含听力原文、阅读理解、写作范文和翻译解析。',
      author: '新东方教学团队',
      format: ['PDF', 'MP3'],
      pages: 32,
      hasAnswers: true,
      hasExplanation: true,
      cover: 'https://via.placeholder.com/300x400/10B981/FFFFFF?text=英语四级',
      isNew: false,
      isHot: true
    },
    {
      id: 'paper3',
      title: '2024年高考物理全国卷',
      subject: '物理',
      year: '2024',
      examType: '高考',
      difficulty: 'hard',
      price: 15.9,
      originalPrice: 19.9,
      downloads: 12567,
      rating: 4.8,
      reviews: 654,
      preview: ['预览图1'],
      tags: ['力学', '电学', '光学', '原子物理'],
      description: '2024年高考物理全国卷真题，涵盖选择题、实验题和计算题，配有详细解答过程。',
      author: '人教版教研室',
      format: ['PDF'],
      pages: 24,
      hasAnswers: true,
      hasExplanation: true,
      cover: 'https://via.placeholder.com/300x400/F59E0B/FFFFFF?text=高考物理',
      discount: 20,
      isNew: true,
      isHot: false
    },
    {
      id: 'paper4',
      title: '计算机二级Python真题集',
      subject: '计算机',
      year: '2024',
      examType: '等级考试',
      difficulty: 'medium',
      price: 24.9,
      originalPrice: 29.9,
      downloads: 8934,
      rating: 4.6,
      reviews: 432,
      preview: ['预览图1', '预览图2'],
      tags: ['Python基础', '数据处理', '编程题'],
      description: '全国计算机等级考试二级Python历年真题汇总，包含机试环境和编程实例。',
      author: 'IT考试研究院',
      format: ['PDF', 'Code'],
      pages: 156,
      hasAnswers: true,
      hasExplanation: true,
      cover: 'https://via.placeholder.com/300x400/8B5CF6/FFFFFF?text=Python',
      isNew: false,
      isHot: false
    }
  ];

  useEffect(() => {
    setPapers(mockPapers);
    setFilteredPapers(mockPapers);
  }, []);

  useEffect(() => {
    let filtered = [...papers];

    // 筛选
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(paper => paper.subject === selectedCategory);
    }
    if (selectedYear !== 'all') {
      filtered = filtered.filter(paper => paper.year === selectedYear);
    }
    if (selectedExamType !== 'all') {
      filtered = filtered.filter(paper => paper.examType === selectedExamType);
    }

    // 搜索
    if (searchKeyword) {
      filtered = filtered.filter(paper =>
        paper.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        paper.tags.some(tag => tag.toLowerCase().includes(searchKeyword.toLowerCase()))
      );
    }

    // 排序
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'downloads':
          return b.downloads - a.downloads;
        case 'price_low':
          return a.price - b.price;
        case 'price_high':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          return parseInt(b.year) - parseInt(a.year);
        default:
          return 0;
      }
    });

    setFilteredPapers(filtered);
  }, [papers, selectedCategory, selectedYear, selectedExamType, searchKeyword, sortBy]);

  const addToCart = (paperId: string) => {
    if (!cartItems.includes(paperId)) {
      setCartItems(prev => [...prev, paperId]);
      toast.success('已添加到购物车！');
    } else {
      toast.info('该商品已在购物车中');
    }
  };

  const removeFromCart = (paperId: string) => {
    setCartItems(prev => prev.filter(id => id !== paperId));
    toast.success('已从购物车移除');
  };

  const buyNow = (paper: ExamPaper) => {
    toast.success(`开始购买《${paper.title}》`);
    // 这里可以跳转到支付页面
  };

  const categories = ['all', '数学', '英语', '物理', '化学', '计算机', '政治', '历史'];
  const years = ['all', '2024', '2023', '2022', '2021', '2020'];
  const examTypes = ['all', '考研', '高考', '四六级', '等级考试', '职业资格'];

  const cartTotal = cartItems.reduce((total, itemId) => {
    const paper = papers.find(p => p.id === itemId);
    return total + (paper ? paper.price : 0);
  }, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {/* 页面标题 */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold mb-4">📝 真题商城</h1>
            <p className="text-xl opacity-90">
              精品真题资源，助力考试成功
            </p>
          </div>
        </div>

        {/* 选项卡导航 */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex space-x-8">
              {[
                { key: 'browse', label: '浏览真题', icon: '📚' },
                { key: 'cart', label: '购物车', icon: '🛒', badge: cartItems.length },
                { key: 'orders', label: '我的订单', icon: '📋' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setCurrentTab(tab.key as any)}
                  className={`py-4 px-2 border-b-2 font-medium text-sm relative ${
                    currentTab === tab.key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.icon} {tab.label}
                  {tab.badge && tab.badge > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {tab.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* 浏览真题 */}
          {currentTab === 'browse' && (
            <div>
              {/* 搜索和筛选 */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      搜索真题
                    </label>
                    <input
                      type="text"
                      placeholder="搜索真题、科目、年份..."
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      科目
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>
                          {cat === 'all' ? '全部科目' : cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      年份
                    </label>
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {years.map(year => (
                        <option key={year} value={year}>
                          {year === 'all' ? '全部年份' : year + '年'}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      考试类型
                    </label>
                    <select
                      value={selectedExamType}
                      onChange={(e) => setSelectedExamType(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {examTypes.map(type => (
                        <option key={type} value={type}>
                          {type === 'all' ? '全部类型' : type}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      排序
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="downloads">下载量最高</option>
                      <option value="price_low">价格最低</option>
                      <option value="price_high">价格最高</option>
                      <option value="rating">评分最高</option>
                      <option value="newest">最新发布</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 真题列表 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredPapers.map(paper => (
                  <div key={paper.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative">
                      <img
                        src={paper.cover}
                        alt={paper.title}
                        className="w-full h-48 object-cover"
                      />
                      
                      {/* 标签 */}
                      <div className="absolute top-2 left-2 flex flex-col space-y-1">
                        {paper.isNew && (
                          <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full">
                            新品
                          </span>
                        )}
                        {paper.isHot && (
                          <span className="px-2 py-1 bg-orange-500 text-white text-xs rounded-full">
                            热门
                          </span>
                        )}
                        {paper.discount && (
                          <span className="px-2 py-1 bg-green-500 text-white text-xs rounded-full">
                            -{paper.discount}%
                          </span>
                        )}
                      </div>

                      {/* 难度标识 */}
                      <div className="absolute top-2 right-2">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          paper.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                          paper.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {paper.difficulty === 'easy' ? '简单' :
                           paper.difficulty === 'medium' ? '中等' : '困难'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 h-12">
                        {paper.title}
                      </h3>
                      
                      <div className="flex items-center text-sm text-gray-600 mb-2">
                        <span className="mr-3">{paper.year}年</span>
                        <span className="mr-3">{paper.examType}</span>
                        <span>{paper.pages}页</span>
                      </div>
                      
                      <div className="flex items-center mb-2">
                        <div className="flex items-center mr-3">
                          <span className="text-yellow-400 mr-1">⭐</span>
                          <span className="text-sm font-medium">{paper.rating}</span>
                          <span className="text-xs text-gray-500 ml-1">({paper.reviews})</span>
                        </div>
                        <span className="text-xs text-gray-500">
                          📥 {paper.downloads.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-1 mb-3">
                        {paper.tags.slice(0, 3).map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <span className="text-lg font-bold text-red-600">¥{paper.price}</span>
                          {paper.originalPrice > paper.price && (
                            <span className="text-sm text-gray-500 line-through ml-2">
                              ¥{paper.originalPrice}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center text-xs text-gray-500">
                          {paper.hasAnswers && <span className="mr-2">📋 答案</span>}
                          {paper.hasExplanation && <span>💡 解析</span>}
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button
                          onClick={() => addToCart(paper.id)}
                          className="flex-1 px-3 py-2 border border-blue-600 text-blue-600 rounded-md hover:bg-blue-50 transition-colors text-sm"
                        >
                          加入购物车
                        </button>
                        <button
                          onClick={() => buyNow(paper)}
                          className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                        >
                          立即购买
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 空状态 */}
              {filteredPapers.length === 0 && (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <div className="text-6xl mb-4">📝</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">暂无相关真题</h3>
                  <p className="text-gray-600">尝试调整筛选条件或搜索关键词</p>
                </div>
              )}
            </div>
          )}

          {/* 购物车 */}
          {currentTab === 'cart' && (
            <div>
              <h3 className="text-xl font-semibold mb-6">🛒 购物车 ({cartItems.length})</h3>
              
              {cartItems.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <div className="text-6xl mb-4">🛒</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">购物车为空</h3>
                  <p className="text-gray-600 mb-6">去挑选一些优质真题吧</p>
                  <button
                    onClick={() => setCurrentTab('browse')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    去选购
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-md">
                  <div className="divide-y divide-gray-200">
                    {cartItems.map(itemId => {
                      const paper = papers.find(p => p.id === itemId);
                      if (!paper) return null;
                      
                      return (
                        <div key={itemId} className="p-6 flex items-center space-x-4">
                          <img
                            src={paper.cover}
                            alt={paper.title}
                            className="w-16 h-20 object-cover rounded"
                          />
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{paper.title}</h4>
                            <p className="text-sm text-gray-600">
                              {paper.year}年 · {paper.examType} · {paper.subject}
                            </p>
                            <div className="flex items-center mt-2">
                              {paper.hasAnswers && <span className="text-xs text-green-600 mr-2">📋 含答案</span>}
                              {paper.hasExplanation && <span className="text-xs text-blue-600">💡 含解析</span>}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-red-600">¥{paper.price}</div>
                            {paper.originalPrice > paper.price && (
                              <div className="text-sm text-gray-500 line-through">
                                ¥{paper.originalPrice}
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => removeFromCart(itemId)}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            移除
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="p-6 bg-gray-50 border-t">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-medium">总计:</span>
                      <span className="text-2xl font-bold text-red-600">¥{cartTotal.toFixed(2)}</span>
                    </div>
                    <button className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                      立即结算
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 我的订单 */}
          {currentTab === 'orders' && (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">我的订单</h3>
              <p className="text-gray-600">查看已购买的真题和下载记录</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}