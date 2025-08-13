'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

interface Question {
  id: string;
  title: string;
  category: string;
  level: 'entry' | 'intermediate' | 'senior';
  tags: string[];
  company: string;
  type: 'technical' | 'behavioral' | 'case' | 'system-design';
  question: string;
  answer: string;
  tips: string[];
  relatedQuestions: string[];
  frequency: number;
  dateAdded: string;
  likes: number;
  difficulty: number; // 1-5
}

interface StudyProgress {
  questionId: string;
  status: 'not-started' | 'studying' | 'mastered';
  notes: string;
  lastReview: string;
  nextReview: string;
}

export default function InterviewPage() {
  const [currentTab, setCurrentTab] = useState<'browse' | 'practice' | 'progress' | 'mock'>('browse');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [sortBy, setSortBy] = useState('frequency');
  const [progress, setProgress] = useState<StudyProgress[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [mockInterviewMode, setMockInterviewMode] = useState(false);
  const [mockQuestions, setMockQuestions] = useState<Question[]>([]);
  const [currentMockIndex, setCurrentMockIndex] = useState(0);

  // 从数据库加载面试题
  const loadQuestionsFromDatabase = async () => {
    try {
      const params = new URLSearchParams({
        category: selectedCategory,
        level: selectedLevel,
        type: selectedType,
        search: searchKeyword,
        sortBy: sortBy,
        page: '1',
        limit: '100',
      });

      const response = await fetch(`/api/interview-questions?${params}`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.questions.length > 0) {
          setQuestions(data.questions);
          return;
        }
      }
    } catch (error) {
      console.error('从数据库加载面试题失败:', error);
    }
    
    // 如果数据库加载失败或没有数据，使用模拟数据
    console.log('使用模拟面试题数据');
    setQuestions(mockInterviewQuestions);
  };

  // 模拟面试题数据（作为备用）
  const mockInterviewQuestions: Question[] = [
    {
      id: '1',
      title: 'JavaScript闭包的理解和应用',
      category: '前端开发',
      level: 'intermediate',
      tags: ['JavaScript', '闭包', '作用域'],
      company: '字节跳动',
      type: 'technical',
      question: '请解释JavaScript中闭包的概念，并举例说明闭包的实际应用场景。',
      answer: '闭包是指有权访问另一个函数作用域中变量的函数。闭包的特点：\n1. 内部函数可以访问外部函数的变量\n2. 外部函数执行完毕后，其变量仍然保存在内存中\n3. 闭包可以用来创建私有变量\n\n应用场景：\n1. 模块化开发\n2. 防抖和节流\n3. 柯里化函数\n4. 回调函数中保持状态',
      tips: ['理解作用域链', '注意内存泄漏问题', '结合实际项目案例'],
      relatedQuestions: ['作用域链', '内存管理', '函数式编程'],
      frequency: 95,
      dateAdded: '2024-01-15',
      likes: 234,
      difficulty: 3
    },
    {
      id: '2',
      title: 'React Hook的工作原理',
      category: '前端开发',
      level: 'senior',
      tags: ['React', 'Hooks', '状态管理'],
      company: '腾讯',
      type: 'technical',
      question: '请详细说明React Hook的工作原理，以及useState和useEffect的实现机制。',
      answer: 'React Hook的工作原理：\n1. Fiber架构中的链表结构存储Hook\n2. 每个组件实例维护Hook链表\n3. 通过cursor指针追踪当前Hook\n\nuseState实现：\n- 初始化时创建状态和更新函数\n- 更新时触发重新渲染\n- 通过reducer模式管理状态变更\n\nuseEffect实现：\n- 依赖数组比较决定是否执行\n- cleanup函数在组件卸载或依赖变化时执行',
      tips: ['了解Fiber架构', '掌握Hook规则', '理解闭包在Hook中的应用'],
      relatedQuestions: ['Fiber架构', 'Virtual DOM', '组件生命周期'],
      frequency: 87,
      dateAdded: '2024-01-20',
      likes: 189,
      difficulty: 4
    },
    {
      id: '3',
      title: '系统设计：设计一个短链接服务',
      category: '系统设计',
      level: 'senior',
      tags: ['系统设计', '分布式', '数据库'],
      company: '美团',
      type: 'system-design',
      question: '设计一个类似bit.ly的短链接服务，需要考虑高并发、高可用、数据一致性等问题。',
      answer: '系统设计要点：\n1. 功能需求：URL缩短、重定向、统计分析\n2. 非功能需求：高并发(100K QPS)、低延迟、高可用\n\n核心组件：\n- 编码算法：Base62编码\n- 数据存储：分片数据库 + Redis缓存\n- 负载均衡：一致性哈希\n- 监控统计：异步消息队列\n\n扩展性考虑：\n- 数据库分片策略\n- 缓存策略和失效机制\n- CDN加速',
      tips: ['从需求分析开始', '考虑扩展性和可用性', '估算系统容量'],
      relatedQuestions: ['数据库分片', '缓存策略', '负载均衡'],
      frequency: 78,
      dateAdded: '2024-01-25',
      likes: 156,
      difficulty: 5
    },
    {
      id: '4',
      title: '介绍你最有挑战性的项目',
      category: '行为面试',
      level: 'intermediate',
      tags: ['项目经验', '团队协作', '问题解决'],
      company: '阿里巴巴',
      type: 'behavioral',
      question: '请描述你参与过的最有挑战性的项目，包括遇到的困难和解决方案。',
      answer: 'STAR法则回答：\nS(Situation): 项目背景和挑战\nT(Task): 你的具体任务和责任\nA(Action): 采取的具体行动和解决方案\nR(Result): 最终结果和学习收获\n\n回答要点：\n1. 选择技术挑战性强的项目\n2. 突出解决问题的思路和能力\n3. 体现团队协作和领导力\n4. 量化项目成果和影响',
      tips: ['准备3-5个不同类型的项目', '使用STAR法则', '强调个人贡献'],
      relatedQuestions: ['团队冲突处理', '项目管理经验', '技术决策'],
      frequency: 92,
      dateAdded: '2024-01-10',
      likes: 278,
      difficulty: 2
    },
    {
      id: '5',
      title: 'Java并发编程：线程池原理',
      category: '后端开发',
      level: 'senior',
      tags: ['Java', '并发', '线程池'],
      company: '滴滴',
      type: 'technical',
      question: '详细解释Java线程池的工作原理，包括核心参数和拒绝策略。',
      answer: 'ThreadPoolExecutor核心参数：\n1. corePoolSize: 核心线程数\n2. maximumPoolSize: 最大线程数\n3. keepAliveTime: 线程空闲时间\n4. workQueue: 工作队列\n5. threadFactory: 线程工厂\n6. handler: 拒绝策略\n\n工作流程：\n1. 任务提交时先检查核心线程\n2. 核心线程满了放入队列\n3. 队列满了创建非核心线程\n4. 达到最大线程数执行拒绝策略\n\n四种拒绝策略：AbortPolicy、CallerRunsPolicy、DiscardPolicy、DiscardOldestPolicy',
      tips: ['理解线程状态转换', '掌握不同队列类型', '合理设置线程池参数'],
      relatedQuestions: ['JVM内存模型', '锁机制', '并发容器'],
      frequency: 83,
      dateAdded: '2024-01-18',
      likes: 201,
      difficulty: 4
    },
    {
      id: '6',
      title: 'MySQL索引优化策略',
      category: '数据库',
      level: 'intermediate',
      tags: ['MySQL', '索引', '性能优化'],
      company: '小米',
      type: 'technical',
      question: '如何进行MySQL索引优化？请结合具体案例说明。',
      answer: 'MySQL索引优化策略：\n\n1. 索引设计原则：\n- 最左前缀原则\n- 区分度高的字段优先\n- 避免过多索引\n\n2. 常见优化技巧：\n- 使用覆盖索引避免回表\n- 合理使用联合索引\n- 避免索引失效（函数、类型转换）\n\n3. 分析工具：\n- EXPLAIN分析执行计划\n- slow query log分析慢查询\n- show profile分析查询耗时\n\n4. 实际案例：\n将WHERE条件字段建立联合索引，查询性能提升10倍',
      tips: ['理解B+树结构', '掌握执行计划分析', '结合业务场景设计索引'],
      relatedQuestions: ['数据库事务', '查询优化', '分库分表'],
      frequency: 76,
      dateAdded: '2024-01-22',
      likes: 167,
      difficulty: 3
    }
  ];

  useEffect(() => {
    loadQuestionsFromDatabase();
  }, [selectedCategory, selectedLevel, selectedType, searchKeyword, sortBy]);

  useEffect(() => {
    setFilteredQuestions(questions);
  }, [questions]);


  const startPractice = (question: Question) => {
    console.log('开始练习题目:', question.title); // debug日志
    setCurrentQuestion(question);
    setShowAnswer(false);
    setCurrentTab('practice'); // 自动切换到练习标签页
    toast.success(`正在加载题目: ${question.title}`);
  };

  const markProgress = (questionId: string, status: StudyProgress['status']) => {
    const existingProgress = progress.find(p => p.questionId === questionId);
    if (existingProgress) {
      setProgress(prev => prev.map(p => 
        p.questionId === questionId 
          ? { ...p, status, lastReview: new Date().toISOString() }
          : p
      ));
    } else {
      const newProgress: StudyProgress = {
        questionId,
        status,
        notes: '',
        lastReview: new Date().toISOString(),
        nextReview: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      };
      setProgress(prev => [...prev, newProgress]);
    }
    toast.success(`已标记为${status === 'mastered' ? '已掌握' : '学习中'}`);
  };

  const startMockInterview = () => {
    const randomQuestions = [...questions]
      .sort(() => Math.random() - 0.5)
      .slice(0, 5);
    setMockQuestions(randomQuestions);
    setCurrentMockIndex(0);
    setMockInterviewMode(true);
    setShowAnswer(false);
    toast.success('模拟面试开始！');
  };

  const categories = ['all', '前端开发', '后端开发', '系统设计', '数据库', '算法数据结构', '行为面试', '产品运营'];
  const levels = ['all', 'entry', 'intermediate', 'senior'];
  const types = ['all', 'technical', 'behavioral', 'case', 'system-design'];

  const levelLabels = {
    all: '全部难度',
    entry: '初级',
    intermediate: '中级',
    senior: '高级'
  };

  const typeLabels = {
    all: '全部类型',
    technical: '技术面试',
    behavioral: '行为面试',
    case: '案例分析',
    'system-design': '系统设计'
  };

  const getDifficultyStars = (difficulty: number) => {
    return '⭐'.repeat(difficulty) + '☆'.repeat(5 - difficulty);
  };

  // 检测内容是否包含代码
  const isCodeContent = (text: string) => {
    const codeIndicators = [
      '/**', '*/', '//', 'function', 'var ', 'let ', 'const ', 'return', 
      '{', '}', '[', ']', '()', '=>', 'for(', 'if(', 'while(', 'class ', 
      'def ', 'public ', 'private ', '#include', 'import ', 'from ',
      '```', 'console.log', 'printf', 'print('
    ];
    return codeIndicators.some(indicator => text.includes(indicator));
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'entry':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'senior':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'technical':
        return 'bg-blue-100 text-blue-800';
      case 'behavioral':
        return 'bg-purple-100 text-purple-800';
      case 'case':
        return 'bg-orange-100 text-orange-800';
      case 'system-design':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {/* 页面标题 */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold mb-4">🎯 面试题库</h1>
                <p className="text-xl opacity-90">
                  精选面试真题，系统化备考，助力求职成功
                </p>
                <div className="mt-4 text-sm opacity-80">
                  💡 提示：题库数据来源于网络爬虫，可在"网络爬虫"页面爬取更多面试题
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => window.open('/interview/create', '_blank')}
                  className="px-6 py-3 bg-white text-indigo-600 rounded-lg hover:bg-gray-50 transition-colors font-medium shadow-lg"
                >
                  ➕ 创建题目
                </button>
                <button
                  onClick={() => window.open('/web-crawler', '_blank')}
                  className="px-6 py-3 bg-white/10 text-white border border-white/20 rounded-lg hover:bg-white/20 transition-colors font-medium"
                >
                  🕷️ 爬取更多
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 选项卡导航 */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex space-x-8">
              {[
                { key: 'browse', label: '题库浏览', icon: '📚' },
                { key: 'practice', label: '题目练习', icon: '✍️' },
                { key: 'mock', label: '模拟面试', icon: '🎭' },
                { key: 'progress', label: '学习进度', icon: '📊' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setCurrentTab(tab.key as any)}
                  className={`py-4 px-2 border-b-2 font-medium text-sm ${
                    currentTab === tab.key
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* 题库浏览 */}
          {currentTab === 'browse' && (
            <div>
              {/* 统计卡片 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="text-2xl font-bold text-blue-600 mb-1">{filteredQuestions.length}</div>
                  <div className="text-sm text-gray-600">题目总数</div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {[...new Set(filteredQuestions.map(q => q.category))].length}
                  </div>
                  <div className="text-sm text-gray-600">分类数量</div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    {[...new Set(filteredQuestions.map(q => q.company))].length}
                  </div>
                  <div className="text-sm text-gray-600">覆盖公司</div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="text-2xl font-bold text-orange-600 mb-1">
                    {Math.round(filteredQuestions.reduce((sum, q) => sum + q.frequency, 0) / filteredQuestions.length || 0)}%
                  </div>
                  <div className="text-sm text-gray-600">平均频率</div>
                </div>
              </div>

              {/* 搜索和筛选 */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      搜索题目
                    </label>
                    <input
                      type="text"
                      placeholder="搜索题目、标签、公司..."
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      分类
                    </label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat}>
                          {cat === 'all' ? '全部分类' : cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      难度
                    </label>
                    <select
                      value={selectedLevel}
                      onChange={(e) => setSelectedLevel(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {levels.map(level => (
                        <option key={level} value={level}>
                          {levelLabels[level as keyof typeof levelLabels]}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      类型
                    </label>
                    <select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {types.map(type => (
                        <option key={type} value={type}>
                          {typeLabels[type as keyof typeof typeLabels]}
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
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="frequency">最常考</option>
                      <option value="difficulty">难度递增</option>
                      <option value="likes">最受欢迎</option>
                      <option value="newest">最新添加</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 按分类分组展示题目 */}
              <div className="space-y-6">
                {(() => {
                  // 按分类分组
                  const groupedQuestions = filteredQuestions.reduce((groups, question) => {
                    const category = question.category;
                    if (!groups[category]) {
                      groups[category] = [];
                    }
                    groups[category].push(question);
                    return groups;
                  }, {} as Record<string, typeof filteredQuestions>);

                  return Object.entries(groupedQuestions).map(([category, questions]) => (
                    <div key={category} className="bg-white rounded-lg shadow-md p-6">
                      {/* 分类标题 */}
                      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${
                            category === '前端开发' ? 'bg-blue-500' :
                            category === '后端开发' ? 'bg-green-500' :
                            category === '算法数据结构' ? 'bg-red-500' :
                            category === '系统设计' ? 'bg-purple-500' :
                            category === '数据库' ? 'bg-yellow-500' :
                            category === '行为面试' ? 'bg-pink-500' :
                            'bg-gray-500'
                          }`}></div>
                          <h2 className="text-xl font-bold text-gray-900">{category}</h2>
                          <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-sm">
                            {questions.length} 题
                          </span>
                        </div>
                        <div className="text-sm text-gray-500">
                          平均难度: {(questions.reduce((sum, q) => sum + q.difficulty, 0) / questions.length).toFixed(1)} ⭐
                        </div>
                      </div>

                      {/* 该分类下的题目列表 - LeetCode风格 */}
                      <div className="space-y-3">
                        {questions.map((question, index) => (
                          <div 
                            key={question.id} 
                            className="bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 hover:border-indigo-200"
                          >
                            <div className="p-4">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center space-x-3">
                                  <span className="text-sm font-mono text-gray-500 bg-gray-50 px-2 py-1 rounded">
                                    #{index + 1}
                                  </span>
                                  <h3 
                                    className="font-medium text-gray-900 hover:text-indigo-600 cursor-pointer transition-colors"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      window.open(`/interview/${question.id}`, '_blank');
                                    }}
                                  >
                                    {question.title}
                                  </h3>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                                    question.difficulty <= 2 ? 'bg-green-100 text-green-700' :
                                    question.difficulty <= 3 ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-red-100 text-red-700'
                                  }`}>
                                    {question.difficulty <= 2 ? '简单' : question.difficulty <= 3 ? '中等' : '困难'}
                                  </span>
                                  <span className="text-sm text-gray-500">🔥 {question.frequency}%</span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <span className={`px-2 py-1 rounded-full text-xs ${getLevelColor(question.level)}`}>
                                    {levelLabels[question.level]}
                                  </span>
                                  <span className={`px-2 py-1 rounded-full text-xs ${getTypeColor(question.type)}`}>
                                    {typeLabels[question.type]}
                                  </span>
                                  <span className="text-xs text-gray-500">🏢 {question.company}</span>
                                </div>

                                <div className="flex items-center space-x-2">
                                  <div className="flex items-center space-x-1 text-xs text-gray-500">
                                    <span>👍 {question.likes}</span>
                                    <span>•</span>
                                    <span>{getDifficultyStars(question.difficulty)}</span>
                                  </div>
                                  <div className="flex space-x-1">
                                    <button
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        window.open(`/interview/${question.id}`, '_blank');
                                      }}
                                      className="px-3 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors text-xs font-medium"
                                      title="查看题目详情和在线编程"
                                      type="button"
                                    >
                                      解题
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        startPractice(question);
                                      }}
                                      className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 active:bg-gray-100 transition-colors text-xs font-medium"
                                      title="快速预览题目"
                                      type="button"
                                    >
                                      预览
                                    </button>
                                  </div>
                                </div>
                              </div>

                              {/* 标签 */}
                              <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-gray-100">
                                {question.tags.slice(0, 5).map(tag => (
                                  <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded hover:bg-gray-200 cursor-pointer transition-colors">
                                    {tag}
                                  </span>
                                ))}
                                {question.tags.length > 5 && (
                                  <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                                    +{question.tags.length - 5} 更多
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ));
                })()}
              </div>

              {/* 空状态 */}
              {filteredQuestions.length === 0 && (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">暂无相关题目</h3>
                  <p className="text-gray-600">尝试调整筛选条件或搜索关键词</p>
                </div>
              )}
            </div>
          )}

          {/* 题目练习 */}
          {currentTab === 'practice' && (
            <div>
              {currentQuestion ? (
                <div className="bg-white rounded-lg shadow-md p-8">
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-2xl font-bold text-gray-900">{currentQuestion.title}</h2>
                      <button
                        onClick={() => setCurrentQuestion(null)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{currentQuestion.category}</span>
                      <span>🏢 {currentQuestion.company}</span>
                      <span>难度: {getDifficultyStars(currentQuestion.difficulty)}</span>
                      <span>出现频率: {currentQuestion.frequency}%</span>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">题目</h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">{currentQuestion.question}</p>
                  </div>

                  {showAnswer && (
                    <div className="space-y-6">
                      <div className="bg-green-50 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-green-900 mb-3">参考答案</h3>
                        {isCodeContent(currentQuestion.answer) ? (
                          <pre className="text-green-800 leading-relaxed whitespace-pre-wrap font-mono text-sm bg-green-100 p-4 rounded border overflow-x-auto">{currentQuestion.answer}</pre>
                        ) : (
                          <div className="text-green-800 leading-relaxed whitespace-pre-line">{currentQuestion.answer}</div>
                        )}
                      </div>

                      {currentQuestion.tips.length > 0 && (
                        <div className="bg-yellow-50 rounded-lg p-6">
                          <h3 className="text-lg font-semibold text-yellow-900 mb-3">💡 回答技巧</h3>
                          <ul className="list-disc list-inside space-y-1 text-yellow-800">
                            {currentQuestion.tips.map((tip, index) => (
                              <li key={index}>{tip}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {currentQuestion.relatedQuestions.length > 0 && (
                        <div className="bg-blue-50 rounded-lg p-6">
                          <h3 className="text-lg font-semibold text-blue-900 mb-3">🔗 相关题目</h3>
                          <div className="flex flex-wrap gap-2">
                            {currentQuestion.relatedQuestions.map((related, index) => (
                              <span key={index} className="px-3 py-1 bg-blue-200 text-blue-800 rounded-full text-sm">
                                {related}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex justify-center space-x-4 mt-8">
                    {!showAnswer ? (
                      <button
                        onClick={() => setShowAnswer(true)}
                        className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                      >
                        查看答案
                      </button>
                    ) : (
                      <div className="flex space-x-4">
                        <button
                          onClick={() => markProgress(currentQuestion.id, 'studying')}
                          className="px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors font-medium"
                        >
                          标记为学习中
                        </button>
                        <button
                          onClick={() => markProgress(currentQuestion.id, 'mastered')}
                          className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                        >
                          标记为已掌握
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <div className="text-6xl mb-4">✍️</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">选择题目开始练习</h3>
                  <p className="text-gray-600 mb-6">从题库中选择感兴趣的题目开始练习</p>
                  <button
                    onClick={() => setCurrentTab('browse')}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    前往题库
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 模拟面试 */}
          {currentTab === 'mock' && (
            <div>
              {!mockInterviewMode ? (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <div className="text-6xl mb-4">🎭</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">模拟面试</h3>
                  <p className="text-gray-600 mb-6">
                    随机选择5道题目进行模拟面试，模拟真实面试环境
                  </p>
                  <button
                    onClick={startMockInterview}
                    className="px-8 py-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium text-lg"
                  >
                    开始模拟面试
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-md p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">
                      模拟面试 ({currentMockIndex + 1}/{mockQuestions.length})
                    </h2>
                    <button
                      onClick={() => setMockInterviewMode(false)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      结束面试
                    </button>
                  </div>

                  {mockQuestions[currentMockIndex] && (
                    <div>
                      <div className="bg-gray-50 rounded-lg p-6 mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">
                          {mockQuestions[currentMockIndex].title}
                        </h3>
                        <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                          {mockQuestions[currentMockIndex].question}
                        </p>
                      </div>

                      <div className="flex justify-between">
                        <button
                          onClick={() => setCurrentMockIndex(Math.max(0, currentMockIndex - 1))}
                          disabled={currentMockIndex === 0}
                          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          上一题
                        </button>
                        <button
                          onClick={() => {
                            if (currentMockIndex < mockQuestions.length - 1) {
                              setCurrentMockIndex(currentMockIndex + 1);
                            } else {
                              setMockInterviewMode(false);
                              toast.success('模拟面试完成！');
                            }
                          }}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          {currentMockIndex < mockQuestions.length - 1 ? '下一题' : '完成面试'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 学习进度 */}
          {currentTab === 'progress' && (
            <div className="space-y-6">
              {/* 进度统计 */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">📊 学习统计</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-indigo-600">{questions.length}</div>
                    <div className="text-sm text-gray-600">题库总数</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-yellow-600">
                      {progress.filter(p => p.status === 'studying').length}
                    </div>
                    <div className="text-sm text-gray-600">学习中</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {progress.filter(p => p.status === 'mastered').length}
                    </div>
                    <div className="text-sm text-gray-600">已掌握</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-600">
                      {Math.round((progress.filter(p => p.status === 'mastered').length / questions.length) * 100)}%
                    </div>
                    <div className="text-sm text-gray-600">完成度</div>
                  </div>
                </div>
              </div>

              {/* 学习记录 */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">📚 学习记录</h3>
                {progress.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">暂无学习记录</p>
                ) : (
                  <div className="space-y-3">
                    {progress.map(p => {
                      const question = questions.find(q => q.id === p.questionId);
                      return (
                        <div key={p.questionId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <h4 className="font-medium text-gray-900">{question?.title}</h4>
                            <p className="text-sm text-gray-600">最后复习: {new Date(p.lastReview).toLocaleDateString()}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm ${
                            p.status === 'mastered' ? 'bg-green-100 text-green-800' :
                            p.status === 'studying' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {p.status === 'mastered' ? '已掌握' : 
                             p.status === 'studying' ? '学习中' : '未开始'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}