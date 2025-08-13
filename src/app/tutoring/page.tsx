'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

interface Tutor {
  id: string;
  name: string;
  avatar: string;
  title: string;
  experience: string;
  rating: number;
  reviewCount: number;
  subjects: string[];
  price: number;
  description: string;
  education: string[];
  achievements: string[];
  isOnline: boolean;
  responseTime: string;
  studentCount: number;
  specialties: string[];
}

interface TutoringSession {
  id: string;
  tutorId: string;
  studentName: string;
  subject: string;
  date: string;
  time: string;
  duration: number;
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  price: number;
  description: string;
}

export default function TutoringPage() {
  const [selectedTab, setSelectedTab] = useState<'tutors' | 'booking' | 'sessions'>('tutors');
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [sessions, setSessions] = useState<TutoringSession[]>([]);
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [loading, setLoading] = useState(false);
  const [filterSubject, setFilterSubject] = useState('all');
  const [sortBy, setSortBy] = useState('rating');

  // 模拟辅导师数据
  const mockTutors: Tutor[] = [
    {
      id: 'tutor_001',
      name: '张教授',
      avatar: 'https://via.placeholder.com/100x100/4F46E5/FFFFFF?text=张',
      title: '数学系教授',
      experience: '15年教学经验',
      rating: 4.9,
      reviewCount: 328,
      subjects: ['高等数学', '线性代数', '概率论', '数学分析'],
      price: 200,
      description: '北京大学数学系教授，专注考研数学辅导15年，累计帮助3000+学员成功考研。',
      education: ['北京大学数学系博士', '清华大学数学系硕士'],
      achievements: ['全国优秀教师', '考研数学命题组专家', '出版教材5本'],
      isOnline: true,
      responseTime: '5分钟内',
      studentCount: 3247,
      specialties: ['函数极限', '多元函数', '概率分布', '线性方程组']
    },
    {
      id: 'tutor_002',
      name: '李老师',
      avatar: 'https://via.placeholder.com/100x100/059669/FFFFFF?text=李',
      title: '高级数学讲师',
      experience: '10年辅导经验',
      rating: 4.8,
      reviewCount: 256,
      subjects: ['高等数学', '线性代数', '数学一'],
      price: 150,
      description: '资深考研数学辅导专家，善于将复杂问题简单化，深受学生喜爱。',
      education: ['复旦大学应用数学硕士', '华东师范大学数学系学士'],
      achievements: ['考研数学满分获得者', '辅导学员平均提分40+', '线上课程好评率98%'],
      isOnline: false,
      responseTime: '30分钟内',
      studentCount: 1856,
      specialties: ['导数应用', '定积分计算', '矩阵运算', '特征值问题']
    },
    {
      id: 'tutor_003',
      name: '王博士',
      avatar: 'https://via.placeholder.com/100x100/DC2626/FFFFFF?text=王',
      title: '概率论专家',
      experience: '8年专业辅导',
      rating: 4.7,
      reviewCount: 189,
      subjects: ['概率论', '数理统计', '数学三'],
      price: 180,
      description: '概率论与数理统计专业博士，擅长概率题型解析和统计方法应用。',
      education: ['中科院数学所博士', '北师大概率统计硕士'],
      achievements: ['概率论竞赛一等奖', 'SCI论文15篇', '统计软件开发经验'],
      isOnline: true,
      responseTime: '10分钟内',
      studentCount: 1234,
      specialties: ['随机变量', '概率分布', '假设检验', '回归分析']
    }
  ];

  useEffect(() => {
    setTutors(mockTutors);
  }, []);

  const subjects = ['all', '高等数学', '线性代数', '概率论', '数学分析', '数学一', '数学二', '数学三'];

  const filteredTutors = tutors.filter(tutor => 
    filterSubject === 'all' || tutor.subjects.includes(filterSubject)
  ).sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return b.rating - a.rating;
      case 'price_low':
        return a.price - b.price;
      case 'price_high':
        return b.price - a.price;
      case 'experience':
        return b.studentCount - a.studentCount;
      default:
        return 0;
    }
  });

  const handleBookTutor = (tutor: Tutor) => {
    setSelectedTutor(tutor);
    setSelectedTab('booking');
  };

  const BookingForm = () => {
    const [formData, setFormData] = useState({
      studentName: '',
      subject: '',
      date: '',
      time: '',
      duration: 60,
      description: ''
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedTutor) return;

      const newSession: TutoringSession = {
        id: 'session_' + Date.now(),
        tutorId: selectedTutor.id,
        studentName: formData.studentName,
        subject: formData.subject,
        date: formData.date,
        time: formData.time,
        duration: formData.duration,
        status: 'pending',
        price: selectedTutor.price * (formData.duration / 60),
        description: formData.description
      };

      setSessions(prev => [...prev, newSession]);
      toast.success('预约申请已提交，老师将在24小时内确认！');
      setSelectedTab('sessions');
      setFormData({
        studentName: '',
        subject: '',
        date: '',
        time: '',
        duration: 60,
        description: ''
      });
    };

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-6">预约 {selectedTutor?.name} 的辅导</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                学生姓名 *
              </label>
              <input
                type="text"
                required
                value={formData.studentName}
                onChange={(e) => setFormData({...formData, studentName: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入您的姓名"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                辅导科目 *
              </label>
              <select
                required
                value={formData.subject}
                onChange={(e) => setFormData({...formData, subject: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">请选择科目</option>
                {selectedTutor?.subjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                预约日期 *
              </label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                预约时间 *
              </label>
              <select
                required
                value={formData.time}
                onChange={(e) => setFormData({...formData, time: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">请选择时间</option>
                {Array.from({ length: 14 }, (_, i) => {
                  const hour = 8 + i;
                  const timeStr = `${hour.toString().padStart(2, '0')}:00`;
                  return (
                    <option key={timeStr} value={timeStr}>
                      {timeStr} - {(hour + 1).toString().padStart(2, '0')}:00
                    </option>
                  );
                })}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                辅导时长
              </label>
              <select
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={60}>1小时</option>
                <option value={90}>1.5小时</option>
                <option value={120}>2小时</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                预计费用
              </label>
              <div className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-gray-700">
                ¥{selectedTutor ? (selectedTutor.price * (formData.duration / 60)).toFixed(0) : 0}
              </div>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              问题描述
            </label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请详细描述您遇到的问题或需要辅导的内容..."
            />
          </div>
          
          <div className="flex space-x-4">
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              提交预约申请
            </button>
            <button
              type="button"
              onClick={() => setSelectedTab('tutors')}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              返回选择导师
            </button>
          </div>
        </form>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {/* 页面标题 */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold mb-4">🎓 考研在线一对一辅导答疑</h1>
            <p className="text-xl opacity-90">
              专业考研数学辅导师，一对一答疑解惑，助力考研成功
            </p>
          </div>
        </div>

        {/* 选项卡导航 */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex space-x-8">
              {[
                { key: 'tutors', label: '选择导师', icon: '👨‍🏫' },
                { key: 'booking', label: '预约辅导', icon: '📅' },
                { key: 'sessions', label: '我的预约', icon: '📚' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setSelectedTab(tab.key as any)}
                  className={`py-4 px-2 border-b-2 font-medium text-sm ${
                    selectedTab === tab.key
                      ? 'border-blue-500 text-blue-600'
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
          {/* 导师列表 */}
          {selectedTab === 'tutors' && (
            <div>
              {/* 筛选和排序 */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <div className="flex flex-wrap gap-4 items-center">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      筛选科目
                    </label>
                    <select
                      value={filterSubject}
                      onChange={(e) => setFilterSubject(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {subjects.map(subject => (
                        <option key={subject} value={subject}>
                          {subject === 'all' ? '全部科目' : subject}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      排序方式
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="rating">评分最高</option>
                      <option value="price_low">价格最低</option>
                      <option value="price_high">价格最高</option>
                      <option value="experience">经验最丰富</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 导师卡片 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredTutors.map(tutor => (
                  <div key={tutor.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <div className="flex items-start space-x-4 mb-4">
                      <div className="relative">
                        <img
                          src={tutor.avatar}
                          alt={tutor.name}
                          className="w-16 h-16 rounded-full"
                        />
                        {tutor.isOnline && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="text-lg font-semibold text-gray-900">{tutor.name}</h3>
                          <div className="flex items-center space-x-1">
                            <span className="text-yellow-400">⭐</span>
                            <span className="text-sm font-medium">{tutor.rating}</span>
                            <span className="text-xs text-gray-500">({tutor.reviewCount})</span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600">{tutor.title}</p>
                        <p className="text-xs text-gray-500">{tutor.experience}</p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-1 mb-2">
                        {tutor.subjects.slice(0, 3).map(subject => (
                          <span
                            key={subject}
                            className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                          >
                            {subject}
                          </span>
                        ))}
                        {tutor.subjects.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            +{tutor.subjects.length - 3}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2">{tutor.description}</p>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                      <span>👥 {tutor.studentCount}名学员</span>
                      <span>⏰ {tutor.responseTime}响应</span>
                      <span className={`px-2 py-1 rounded-full ${tutor.isOnline ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {tutor.isOnline ? '在线' : '离线'}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-2xl font-bold text-blue-600">¥{tutor.price}</span>
                        <span className="text-sm text-gray-500">/小时</span>
                      </div>
                      <button
                        onClick={() => handleBookTutor(tutor)}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        立即预约
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 预约表单 */}
          {selectedTab === 'booking' && selectedTutor && <BookingForm />}

          {/* 我的预约 */}
          {selectedTab === 'sessions' && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold mb-6">我的预约记录</h3>
              
              {sessions.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">暂无预约记录</p>
                  <button
                    onClick={() => setSelectedTab('tutors')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    立即预约辅导
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {sessions.map(session => {
                    const tutor = tutors.find(t => t.id === session.tutorId);
                    return (
                      <div key={session.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <img
                              src={tutor?.avatar}
                              alt={tutor?.name}
                              className="w-10 h-10 rounded-full"
                            />
                            <div>
                              <h4 className="font-medium">{tutor?.name}</h4>
                              <p className="text-sm text-gray-600">{session.subject}</p>
                            </div>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm ${
                            session.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            session.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                            session.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {session.status === 'pending' ? '待确认' :
                             session.status === 'confirmed' ? '已确认' :
                             session.status === 'completed' ? '已完成' : '未知状态'}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                          <div>
                            <span className="font-medium">日期:</span> {session.date}
                          </div>
                          <div>
                            <span className="font-medium">时间:</span> {session.time}
                          </div>
                          <div>
                            <span className="font-medium">时长:</span> {session.duration}分钟
                          </div>
                          <div>
                            <span className="font-medium">费用:</span> ¥{session.price}
                          </div>
                        </div>
                        
                        {session.description && (
                          <div className="mt-3 text-sm text-gray-600">
                            <span className="font-medium">问题描述:</span> {session.description}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 服务说明 */}
        <div className="bg-blue-50 mt-12">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <h2 className="text-2xl font-bold text-center mb-8 text-blue-900">为什么选择我们的在线辅导</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                  👨‍🎓
                </div>
                <h3 className="text-lg font-semibold mb-2">专业师资</h3>
                <p className="text-gray-600">名校毕业，平均8年以上考研辅导经验</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                  🎯
                </div>
                <h3 className="text-lg font-semibold mb-2">个性化辅导</h3>
                <p className="text-gray-600">一对一专属辅导，针对性解决学习问题</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                  💡
                </div>
                <h3 className="text-lg font-semibold mb-2">高效提分</h3>
                <p className="text-gray-600">学员平均提分40+，考研成功率85%</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}