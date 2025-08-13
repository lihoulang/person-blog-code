'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

interface Course {
  id: string;
  title: string;
  subtitle: string;
  instructor: string;
  instructorAvatar: string;
  price: number;
  originalPrice: number;
  rating: number;
  students: number;
  duration: string;
  lessons: number;
  level: 'beginner' | 'intermediate' | 'advanced';
  category: string;
  skills: string[];
  description: string;
  cover: string;
  preview: string;
  curriculum: string[];
  isHot: boolean;
  isNew: boolean;
  discount?: number;
  language: string;
  certificate: boolean;
  lastUpdated: string;
}

export default function ITCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedPrice, setSelectedPrice] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [currentTab, setCurrentTab] = useState<'courses' | 'learning' | 'wishlist'>('courses');
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<string[]>([]);

  // 模拟课程数据
  const mockCourses: Course[] = [
    {
      id: 'course1',
      title: 'React 18 完整开发指南',
      subtitle: '从零基础到项目实战，掌握现代前端开发',
      instructor: '张三丰',
      instructorAvatar: 'https://via.placeholder.com/50x50/3B82F6/FFFFFF?text=张',
      price: 199,
      originalPrice: 299,
      rating: 4.8,
      students: 12456,
      duration: '32小时',
      lessons: 156,
      level: 'intermediate',
      category: '前端开发',
      skills: ['React', 'JavaScript', 'TypeScript', 'Next.js'],
      description: '全面学习React 18的新特性，包括Hooks、Context、Redux、路由等核心概念，通过实际项目掌握现代前端开发技能。',
      cover: 'https://via.placeholder.com/400x225/3B82F6/FFFFFF?text=React',
      preview: 'https://example.com/preview1.mp4',
      curriculum: [
        'React基础概念', 'JSX语法详解', 'Components组件', 'Props和State',
        'Hooks深入理解', 'Context状态管理', 'React Router路由',
        '项目实战：Todo应用', '项目实战：电商网站'
      ],
      isHot: true,
      isNew: false,
      discount: 33,
      language: '中文',
      certificate: true,
      lastUpdated: '2024-01-15'
    },
    {
      id: 'course2',
      title: 'Python全栈开发训练营',
      subtitle: 'Web开发+数据分析+机器学习',
      instructor: '李四',
      instructorAvatar: 'https://via.placeholder.com/50x50/10B981/FFFFFF?text=李',
      price: 299,
      originalPrice: 399,
      rating: 4.9,
      students: 8934,
      duration: '45小时',
      lessons: 203,
      level: 'beginner',
      category: '后端开发',
      skills: ['Python', 'Django', 'Flask', 'pandas', 'scikit-learn'],
      description: 'Python全栈开发完整学习路径，涵盖Web开发、数据分析、机器学习等多个领域，适合零基础学员。',
      cover: 'https://via.placeholder.com/400x225/10B981/FFFFFF?text=Python',
      preview: 'https://example.com/preview2.mp4',
      curriculum: [
        'Python基础语法', 'Web框架Django', 'RESTful API开发',
        '数据库设计与操作', '数据分析pandas', 'Web爬虫开发',
        '机器学习入门', '项目实战：博客系统', '项目实战：数据分析平台'
      ],
      isHot: false,
      isNew: true,
      discount: 25,
      language: '中文',
      certificate: true,
      lastUpdated: '2024-01-20'
    },
    {
      id: 'course3',
      title: 'Java企业级开发实战',
      subtitle: 'Spring Boot + 微服务架构',
      instructor: '王五',
      instructorAvatar: 'https://via.placeholder.com/50x50/F59E0B/FFFFFF?text=王',
      price: 399,
      originalPrice: 599,
      rating: 4.7,
      students: 15678,
      duration: '60小时',
      lessons: 284,
      level: 'advanced',
      category: '后端开发',
      skills: ['Java', 'Spring Boot', 'Spring Cloud', 'MySQL', 'Redis'],
      description: '深入学习Java企业级开发，掌握Spring Boot、微服务架构、分布式系统等核心技术。',
      cover: 'https://via.placeholder.com/400x225/F59E0B/FFFFFF?text=Java',
      preview: 'https://example.com/preview3.mp4',
      curriculum: [
        'Java高级特性', 'Spring Boot框架', '数据库设计与优化',
        '微服务架构设计', 'Spring Cloud组件', '分布式事务处理',
        '性能优化与监控', '项目实战：电商系统', '项目实战：金融系统'
      ],
      isHot: true,
      isNew: false,
      language: '中文',
      certificate: true,
      lastUpdated: '2024-01-10'
    },
    {
      id: 'course4',
      title: '人工智能与机器学习',
      subtitle: 'TensorFlow + PyTorch 深度学习',
      instructor: '赵六',
      instructorAvatar: 'https://via.placeholder.com/50x50/8B5CF6/FFFFFF?text=赵',
      price: 499,
      originalPrice: 699,
      rating: 4.9,
      students: 6789,
      duration: '40小时',
      lessons: 178,
      level: 'advanced',
      category: '人工智能',
      skills: ['Python', 'TensorFlow', 'PyTorch', '深度学习', '计算机视觉'],
      description: '系统学习人工智能和机器学习，从基础理论到实际应用，掌握深度学习框架的使用。',
      cover: 'https://via.placeholder.com/400x225/8B5CF6/FFFFFF?text=AI+ML',
      preview: 'https://example.com/preview4.mp4',
      curriculum: [
        '机器学习基础', '神经网络原理', 'TensorFlow框架',
        'PyTorch深度学习', '计算机视觉应用', '自然语言处理',
        'GAN生成对抗网络', '项目实战：图像识别', '项目实战：聊天机器人'
      ],
      isHot: false,
      isNew: true,
      discount: 29,
      language: '中文',
      certificate: true,
      lastUpdated: '2024-01-25'
    }
  ];

  useEffect(() => {
    setCourses(mockCourses);
    setFilteredCourses(mockCourses);
  }, []);

  useEffect(() => {
    let filtered = [...courses];

    // 筛选
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(course => course.category === selectedCategory);
    }
    if (selectedLevel !== 'all') {
      filtered = filtered.filter(course => course.level === selectedLevel);
    }
    if (selectedPrice !== 'all') {
      const [min, max] = selectedPrice.split('-').map(Number);
      filtered = filtered.filter(course => {
        if (max) {
          return course.price >= min && course.price <= max;
        } else {
          return course.price >= min;
        }
      });
    }

    // 搜索
    if (searchKeyword) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        course.skills.some(skill => skill.toLowerCase().includes(searchKeyword.toLowerCase())) ||
        course.instructor.toLowerCase().includes(searchKeyword.toLowerCase())
      );
    }

    // 排序
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.students - a.students;
        case 'rating':
          return b.rating - a.rating;
        case 'price_low':
          return a.price - b.price;
        case 'price_high':
          return b.price - a.price;
        case 'newest':
          return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
        default:
          return 0;
      }
    });

    setFilteredCourses(filtered);
  }, [courses, selectedCategory, selectedLevel, selectedPrice, searchKeyword, sortBy]);

  const toggleWishlist = (courseId: string) => {
    setWishlist(prev => {
      if (prev.includes(courseId)) {
        toast.success('已从收藏夹移除');
        return prev.filter(id => id !== courseId);
      } else {
        toast.success('已添加到收藏夹');
        return [...prev, courseId];
      }
    });
  };

  const enrollCourse = (course: Course) => {
    if (!enrolledCourses.includes(course.id)) {
      setEnrolledCourses(prev => [...prev, course.id]);
      toast.success(`成功报名《${course.title}》`);
    } else {
      toast.info('您已经报名了这门课程');
    }
  };

  const categories = ['all', '前端开发', '后端开发', '移动开发', '人工智能', '数据科学', '云计算', '网络安全'];
  const levels = ['all', 'beginner', 'intermediate', 'advanced'];
  const priceRanges = ['all', '0-100', '100-300', '300-500', '500'];

  const levelLabels = {
    all: '全部难度',
    beginner: '初级',
    intermediate: '中级',
    advanced: '高级'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {/* 页面标题 */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold mb-4">💻 IT在线课程</h1>
            <p className="text-xl opacity-90">
              顶级讲师，实战项目，助力技术成长
            </p>
          </div>
        </div>

        {/* 选项卡导航 */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex space-x-8">
              {[
                { key: 'courses', label: '课程大厅', icon: '🎓' },
                { key: 'learning', label: '我的学习', icon: '📚', badge: enrolledCourses.length },
                { key: 'wishlist', label: '收藏夹', icon: '❤️', badge: wishlist.length }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setCurrentTab(tab.key as any)}
                  className={`py-4 px-2 border-b-2 font-medium text-sm relative ${
                    currentTab === tab.key
                      ? 'border-indigo-500 text-indigo-600'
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
          {/* 课程大厅 */}
          {currentTab === 'courses' && (
            <div>
              {/* 搜索和筛选 */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      搜索课程
                    </label>
                    <input
                      type="text"
                      placeholder="搜索课程、技能、讲师..."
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
                      价格
                    </label>
                    <select
                      value={selectedPrice}
                      onChange={(e) => setSelectedPrice(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="all">全部价格</option>
                      <option value="0-100">¥0 - ¥100</option>
                      <option value="100-300">¥100 - ¥300</option>
                      <option value="300-500">¥300 - ¥500</option>
                      <option value="500">¥500以上</option>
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
                      <option value="popular">最受欢迎</option>
                      <option value="rating">评分最高</option>
                      <option value="price_low">价格最低</option>
                      <option value="price_high">价格最高</option>
                      <option value="newest">最新发布</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 课程列表 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredCourses.map(course => (
                  <div key={course.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative">
                      <img
                        src={course.cover}
                        alt={course.title}
                        className="w-full h-48 object-cover"
                      />
                      
                      {/* 标签 */}
                      <div className="absolute top-3 left-3 flex flex-col space-y-1">
                        {course.isNew && (
                          <span className="px-2 py-1 bg-green-500 text-white text-xs rounded-full">
                            新课
                          </span>
                        )}
                        {course.isHot && (
                          <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full">
                            热门
                          </span>
                        )}
                        {course.discount && (
                          <span className="px-2 py-1 bg-orange-500 text-white text-xs rounded-full">
                            -{course.discount}%
                          </span>
                        )}
                      </div>

                      {/* 收藏按钮 */}
                      <button
                        onClick={() => toggleWishlist(course.id)}
                        className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow"
                      >
                        <span className={wishlist.includes(course.id) ? 'text-red-500' : 'text-gray-400'}>
                          ❤️
                        </span>
                      </button>

                      {/* 难度标识 */}
                      <div className="absolute bottom-3 left-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          course.level === 'beginner' ? 'bg-green-100 text-green-800' :
                          course.level === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {levelLabels[course.level]}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <div className="flex items-center mb-3">
                        <img
                          src={course.instructorAvatar}
                          alt={course.instructor}
                          className="w-8 h-8 rounded-full mr-2"
                        />
                        <span className="text-sm text-gray-600">{course.instructor}</span>
                      </div>
                      
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 h-12">
                        {course.title}
                      </h3>
                      
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {course.subtitle}
                      </p>
                      
                      <div className="flex items-center text-sm text-gray-500 mb-3">
                        <span className="mr-4">⏱️ {course.duration}</span>
                        <span className="mr-4">📹 {course.lessons}课时</span>
                        <span>{course.language}</span>
                      </div>
                      
                      <div className="flex items-center mb-3">
                        <div className="flex items-center mr-4">
                          <span className="text-yellow-400 mr-1">⭐</span>
                          <span className="text-sm font-medium">{course.rating}</span>
                        </div>
                        <span className="text-sm text-gray-500">
                          👥 {course.students.toLocaleString()} 学员
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap gap-1 mb-4">
                        {course.skills.slice(0, 3).map((skill, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                        {course.skills.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            +{course.skills.length - 3}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <span className="text-2xl font-bold text-red-600">¥{course.price}</span>
                          {course.originalPrice > course.price && (
                            <span className="text-sm text-gray-500 line-through ml-2">
                              ¥{course.originalPrice}
                            </span>
                          )}
                        </div>
                        {course.certificate && (
                          <span className="text-xs text-green-600">🎓 含证书</span>
                        )}
                      </div>
                      
                      <button
                        onClick={() => enrollCourse(course)}
                        disabled={enrolledCourses.includes(course.id)}
                        className={`w-full px-4 py-3 rounded-lg font-medium transition-colors ${
                          enrolledCourses.includes(course.id)
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                      >
                        {enrolledCourses.includes(course.id) ? '已报名' : '立即报名'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* 空状态 */}
              {filteredCourses.length === 0 && (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <div className="text-6xl mb-4">💻</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">暂无相关课程</h3>
                  <p className="text-gray-600">尝试调整筛选条件或搜索关键词</p>
                </div>
              )}
            </div>
          )}

          {/* 我的学习 */}
          {currentTab === 'learning' && (
            <div>
              <h3 className="text-xl font-semibold mb-6">📚 我的学习 ({enrolledCourses.length})</h3>
              
              {enrolledCourses.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <div className="text-6xl mb-4">📚</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">还没有报名课程</h3>
                  <p className="text-gray-600 mb-6">去课程大厅选择感兴趣的课程吧</p>
                  <button
                    onClick={() => setCurrentTab('courses')}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    浏览课程
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {enrolledCourses.map(courseId => {
                    const course = courses.find(c => c.id === courseId);
                    if (!course) return null;
                    
                    const progress = Math.floor(Math.random() * 100); // 模拟学习进度
                    
                    return (
                      <div key={courseId} className="bg-white rounded-lg shadow-md overflow-hidden">
                        <img
                          src={course.cover}
                          alt={course.title}
                          className="w-full h-32 object-cover"
                        />
                        <div className="p-4">
                          <h4 className="font-semibold text-gray-900 mb-2">{course.title}</h4>
                          <div className="flex items-center text-sm text-gray-600 mb-3">
                            <img
                              src={course.instructorAvatar}
                              alt={course.instructor}
                              className="w-6 h-6 rounded-full mr-2"
                            />
                            <span>{course.instructor}</span>
                          </div>
                          
                          <div className="mb-3">
                            <div className="flex justify-between text-sm text-gray-600 mb-1">
                              <span>学习进度</span>
                              <span>{progress}%</span>
                            </div>
                            <div className="bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                          
                          <button className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors">
                            继续学习
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 收藏夹 */}
          {currentTab === 'wishlist' && (
            <div>
              <h3 className="text-xl font-semibold mb-6">❤️ 收藏夹 ({wishlist.length})</h3>
              
              {wishlist.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <div className="text-6xl mb-4">❤️</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">收藏夹为空</h3>
                  <p className="text-gray-600 mb-6">收藏感兴趣的课程，方便以后查看</p>
                  <button
                    onClick={() => setCurrentTab('courses')}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    浏览课程
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {wishlist.map(courseId => {
                    const course = courses.find(c => c.id === courseId);
                    if (!course) return null;
                    
                    return (
                      <div key={courseId} className="bg-white rounded-lg shadow-md overflow-hidden">
                        <div className="relative">
                          <img
                            src={course.cover}
                            alt={course.title}
                            className="w-full h-32 object-cover"
                          />
                          <button
                            onClick={() => toggleWishlist(courseId)}
                            className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md"
                          >
                            <span className="text-red-500">❤️</span>
                          </button>
                        </div>
                        <div className="p-4">
                          <h4 className="font-semibold text-gray-900 mb-2">{course.title}</h4>
                          <div className="flex items-center justify-between">
                            <span className="text-lg font-bold text-red-600">¥{course.price}</span>
                            <button
                              onClick={() => enrollCourse(course)}
                              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm"
                            >
                              立即报名
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}