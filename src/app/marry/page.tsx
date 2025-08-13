'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';

interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female';
  avatar: string;
  photos: string[];
  occupation: string;
  company: string;
  education: string;
  school: string;
  location: {
    city: string;
    district: string;
    coordinates?: { lat: number; lng: number };
  };
  height: number; // cm
  weight?: number; // kg
  income: string;
  relationshipStatus: 'single' | 'divorced' | 'widowed';
  hasChildren: boolean;
  wantsChildren: boolean;
  smokingStatus: 'never' | 'occasionally' | 'regularly';
  drinkingStatus: 'never' | 'socially' | 'regularly';
  religion?: string;
  politicalViews?: string;
  introduction: string;
  personalityTags: string[];
  hobbies: string[];
  languages: string[];
  traveledCountries: string[];
  favoriteMusic: string[];
  favoriteMovies: string[];
  favoriteBooks: string[];
  fitnessLevel: 'low' | 'moderate' | 'high';
  isVip: boolean;
  lastActive: string;
  joinedDate: string;
  zodiac: string;
  mbtiType?: string;
  relationshipGoals: string[];
  dealBreakers: string[];
  lifestyle: string[];
  lookingFor: {
    ageRange: [number, number];
    heightRange?: [number, number];
    education?: string[];
    occupation?: string[];
    location?: string[];
    relationshipGoals?: string[];
  };
  verification: {
    phoneVerified: boolean;
    emailVerified: boolean;
    photoVerified: boolean;
    identityVerified: boolean;
  };
  privacy: {
    showLastActive: boolean;
    showDistance: boolean;
    showAge: boolean;
  };
  reportCount: number;
  rating: number;
  reviewCount: number;
}

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  type: 'text' | 'image' | 'voice' | 'video' | 'gift';
  readAt?: string;
  reactions?: { emoji: string; userId: string }[];
}

interface Conversation {
  id: string;
  participants: string[];
  lastMessage?: Message;
  unreadCount: number;
  createdAt: string;
  isBlocked: boolean;
  isMuted: boolean;
}

interface MatchResult {
  id: string;
  user: UserProfile;
  compatibility: number;
  commonInterests: string[];
  distance: string;
  matchedAt: string;
  matchReason: string[];
  conversationId?: string;
}

interface LikeAction {
  id: string;
  fromUserId: string;
  toUserId: string;
  type: 'like' | 'superlike' | 'pass';
  timestamp: string;
  message?: string;
}

interface Gift {
  id: string;
  name: string;
  icon: string;
  price: number;
  category: 'flowers' | 'jewelry' | 'food' | 'digital';
}

interface SuperLike {
  id: string;
  fromUserId: string;
  toUserId: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

export default function MarryPage() {
  // 主要状态
  const [currentTab, setCurrentTab] = useState<'discover' | 'matches' | 'messages' | 'likes' | 'profile' | 'settings'>('discover');
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [currentProfileIndex, setCurrentProfileIndex] = useState(0);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [likedProfiles, setLikedProfiles] = useState<LikeAction[]>([]);
  const [passedProfiles, setPassedProfiles] = useState<string[]>([]);
  const [superLikes, setSuperLikes] = useState<SuperLike[]>([]);
  
  // 消息相关状态
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<{ [conversationId: string]: Message[] }>({});
  const [messageInput, setMessageInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  // 筛选和搜索状态
  const [filters, setFilters] = useState({
    ageRange: [18, 50] as [number, number],
    distance: 50,
    education: 'all',
    income: 'all',
    relationshipGoal: 'all',
    hasPhotos: false,
    isOnline: false,
    isVerified: false
  });
  
  // UI状态
  const [showFilters, setShowFilters] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState('');
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [selectedGiftReceiver, setSelectedGiftReceiver] = useState<string | null>(null);
  const [showSuperLikeModal, setShowSuperLikeModal] = useState(false);
  const [superLikeTarget, setSuperLikeTarget] = useState<string | null>(null);
  const [superLikeMessage, setSuperLikeMessage] = useState('');
  
  // 个人资料编辑状态
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState<Partial<UserProfile>>({});
  
  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const swipeAreaRef = useRef<HTMLDivElement>(null);

  // 模拟更丰富的用户数据
  const mockProfiles: UserProfile[] = [
    {
      id: 'user1',
      name: '小雅',
      age: 26,
      gender: 'female',
      avatar: 'https://via.placeholder.com/400x400/F472B6/FFFFFF?text=小雅',
      photos: [
        'https://via.placeholder.com/300x400/F472B6/FFFFFF?text=照片1',
        'https://via.placeholder.com/300x400/F472B6/FFFFFF?text=照片2',
        'https://via.placeholder.com/300x400/F472B6/FFFFFF?text=照片3',
        'https://via.placeholder.com/300x400/F472B6/FFFFFF?text=照片4'
      ],
      occupation: 'UI/UX设计师',
      company: '字节跳动',
      education: '本科',
      school: '北京理工大学',
      location: {
        city: '北京',
        district: '朝阳区',
        coordinates: { lat: 39.9042, lng: 116.4074 }
      },
      height: 165,
      weight: 52,
      income: '15-25万',
      relationshipStatus: 'single',
      hasChildren: false,
      wantsChildren: true,
      smokingStatus: 'never',
      drinkingStatus: 'socially',
      religion: '无宗教信仰',
      introduction: '热爱生活，喜欢旅行和摄影。希望找到一个有趣的灵魂，一起探索世界的美好。工作之余喜欢瑜伽和阅读，向往简单而充实的生活。',
      personalityTags: ['乐观开朗', '有责任心', '爱冒险', '温柔体贴', '独立自主'],
      hobbies: ['摄影', '旅行', '瑜伽', '咖啡', '阅读', '美食探店', '看展览'],
      languages: ['中文', '英语', '日语'],
      traveledCountries: ['日本', '韩国', '泰国', '法国', '意大利'],
      favoriteMusic: ['流行', '爵士', '古典'],
      favoriteMovies: ['文艺片', '悬疑片', '爱情片'],
      favoriteBooks: ['心理学', '旅行文学', '设计类'],
      fitnessLevel: 'moderate',
      isVip: true,
      lastActive: '刚刚',
      joinedDate: '2023-08-15',
      zodiac: '天秤座',
      mbtiType: 'INFP',
      relationshipGoals: ['认真交往', '寻找真爱', '结婚生子'],
      dealBreakers: ['吸烟', '家暴倾向', '不负责任', '价值观不合'],
      lifestyle: ['健康生活', '爱旅行', '宠物友好', '环保主义', '素食主义'],
      lookingFor: {
        ageRange: [25, 35],
        heightRange: [170, 185],
        education: ['本科', '硕士', '博士'],
        occupation: ['技术', '设计', '金融', '医生', '律师'],
        location: ['北京', '上海', '深圳'],
        relationshipGoals: ['认真交往', '结婚生子']
      },
      verification: {
        phoneVerified: true,
        emailVerified: true,
        photoVerified: true,
        identityVerified: true
      },
      privacy: {
        showLastActive: true,
        showDistance: true,
        showAge: true
      },
      reportCount: 0,
      rating: 4.8,
      reviewCount: 23
    },
    {
      id: 'user2',
      name: '文轩',
      age: 29,
      gender: 'male',
      avatar: 'https://via.placeholder.com/400x400/3B82F6/FFFFFF?text=文轩',
      photos: [
        'https://via.placeholder.com/300x400/3B82F6/FFFFFF?text=照片1',
        'https://via.placeholder.com/300x400/3B82F6/FFFFFF?text=照片2',
        'https://via.placeholder.com/300x400/3B82F6/FFFFFF?text=照片3'
      ],
      occupation: '高级软件工程师',
      company: '腾讯',
      education: '硕士',
      school: '清华大学',
      location: {
        city: '深圳',
        district: '南山区',
        coordinates: { lat: 22.5431, lng: 114.0579 }
      },
      height: 178,
      weight: 72,
      income: '30-50万',
      relationshipStatus: 'single',
      hasChildren: false,
      wantsChildren: true,
      smokingStatus: 'never',
      drinkingStatus: 'socially',
      introduction: '程序员，但不是那种无趣的。喜欢读书、健身，周末会去爬山或者看电影。希望找到一个有共同话题的人，一起成长。',
      personalityTags: ['理性思考', '有上进心', '幽默风趣', '专一深情', '技术宅'],
      hobbies: ['编程', '读书', '健身', '电影', '游戏', '摄影', '户外运动'],
      languages: ['中文', '英语'],
      traveledCountries: ['美国', '加拿大', '德国', '新加坡'],
      favoriteMusic: ['摇滚', '电子', '古典'],
      favoriteMovies: ['科幻片', '动作片', '纪录片'],
      favoriteBooks: ['技术类', '科幻小说', '历史'],
      fitnessLevel: 'high',
      isVip: false,
      lastActive: '5分钟前',
      joinedDate: '2023-09-20',
      zodiac: '处女座',
      mbtiType: 'INTJ',
      relationshipGoals: ['寻找真爱', '结婚生子', '事业家庭平衡'],
      dealBreakers: ['不诚实', '拜金', '没有上进心', '三观不合'],
      lifestyle: ['科技控', '健身达人', '电影爱好者', '夜猫子'],
      lookingFor: {
        ageRange: [23, 30],
        heightRange: [160, 175],
        education: ['本科', '硕士'],
        relationshipGoals: ['认真交往', '结婚生子']
      },
      verification: {
        phoneVerified: true,
        emailVerified: true,
        photoVerified: false,
        identityVerified: false
      },
      privacy: {
        showLastActive: true,
        showDistance: true,
        showAge: true
      },
      reportCount: 0,
      rating: 4.6,
      reviewCount: 15
    },
    {
      id: 'user3',
      name: '心怡',
      age: 24,
      gender: 'female',
      avatar: 'https://via.placeholder.com/400x400/10B981/FFFFFF?text=心怡',
      photos: [
        'https://via.placeholder.com/300x400/10B981/FFFFFF?text=照片1',
        'https://via.placeholder.com/300x400/10B981/FFFFFF?text=照片2',
        'https://via.placeholder.com/300x400/10B981/FFFFFF?text=照片3',
        'https://via.placeholder.com/300x400/10B981/FFFFFF?text=照片4',
        'https://via.placeholder.com/300x400/10B981/FFFFFF?text=照片5'
      ],
      occupation: '市场营销经理',
      company: '小红书',
      education: '本科',
      school: '复旦大学',
      location: {
        city: '上海',
        district: '徐汇区',
        coordinates: { lat: 31.2304, lng: 121.4737 }
      },
      height: 162,
      weight: 48,
      income: '15-20万',
      relationshipStatus: 'single',
      hasChildren: false,
      wantsChildren: true,
      smokingStatus: 'never',
      drinkingStatus: 'socially',
      introduction: '性格开朗，喜欢美食和音乐。希望遇到一个成熟稳重、有责任心的人。热爱生活，享受每一个美好的瞬间。',
      personalityTags: ['活泼可爱', '善解人意', '有爱心', '社交达人', '小女人'],
      hobbies: ['美食', '音乐', '购物', '舞蹈', '看剧', '化妆', '宠物'],
      languages: ['中文', '英语', '韩语'],
      traveledCountries: ['韩国', '日本', '马尔代夫', '巴厘岛'],
      favoriteMusic: ['流行', 'K-POP', 'R&B'],
      favoriteMovies: ['爱情片', '喜剧片', '韩剧'],
      favoriteBooks: ['言情小说', '时尚杂志', '心理学'],
      fitnessLevel: 'moderate',
      isVip: true,
      lastActive: '1小时前',
      joinedDate: '2023-10-01',
      zodiac: '双鱼座',
      mbtiType: 'ESFP',
      relationshipGoals: ['寻找真爱', '结婚生子', '浪漫恋爱'],
      dealBreakers: ['不诚实', '小气', '妈宝男', '没有情调'],
      lifestyle: ['美食家', '音乐爱好者', '社交达人', '时尚潮人'],
      lookingFor: {
        ageRange: [26, 35],
        heightRange: [175, 185],
        education: ['本科', '硕士'],
        relationshipGoals: ['认真交往', '结婚生子']
      },
      verification: {
        phoneVerified: true,
        emailVerified: true,
        photoVerified: true,
        identityVerified: false
      },
      privacy: {
        showLastActive: false,
        showDistance: true,
        showAge: true
      },
      reportCount: 0,
      rating: 4.9,
      reviewCount: 31
    }
  ];

  // 礼物数据
  const gifts: Gift[] = [
    { id: 'gift1', name: '玫瑰花', icon: '🌹', price: 10, category: 'flowers' },
    { id: 'gift2', name: '巧克力', icon: '🍫', price: 20, category: 'food' },
    { id: 'gift3', name: '项链', icon: '📿', price: 100, category: 'jewelry' },
    { id: 'gift4', name: '香水', icon: '🌸', price: 50, category: 'digital' },
    { id: 'gift5', name: '蛋糕', icon: '🎂', price: 30, category: 'food' },
    { id: 'gift6', name: '戒指', icon: '💍', price: 200, category: 'jewelry' }
  ];

  useEffect(() => {
    setProfiles(mockProfiles);
    // 模拟一些匹配数据
    const mockMatches: MatchResult[] = [
      {
        id: 'match1',
        user: mockProfiles[0],
        compatibility: 85,
        commonInterests: ['旅行', '摄影', '咖啡'],
        distance: '2.5km',
        matchedAt: '2024-01-25T10:30:00Z',
        matchReason: ['共同爱好多', '地理位置相近', '年龄匹配'],
        conversationId: 'conv1'
      }
    ];
    setMatches(mockMatches);
  }, []);

  // 滚动到消息底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedConversation]);

  const currentProfile = profiles[currentProfileIndex];

  const handleLike = (type: 'like' | 'superlike' = 'like', message?: string) => {
    if (!currentProfile) return;

    const likeAction: LikeAction = {
      id: Date.now().toString(),
      fromUserId: 'currentUser',
      toUserId: currentProfile.id,
      type,
      timestamp: new Date().toISOString(),
      message
    };

    setLikedProfiles(prev => [...prev, likeAction]);

    if (type === 'superlike') {
      const superLike: SuperLike = {
        id: Date.now().toString(),
        fromUserId: 'currentUser',
        toUserId: currentProfile.id,
        message: message || '',
        timestamp: new Date().toISOString(),
        isRead: false
      };
      setSuperLikes(prev => [...prev, superLike]);
      toast.success('💫 Super Like 已发送！');
    }

    // 模拟匹配概率（Super Like有更高概率）
    const matchProbability = type === 'superlike' ? 0.8 : 0.3;
    if (Math.random() < matchProbability) {
      const newMatch: MatchResult = {
        id: Date.now().toString(),
        user: currentProfile,
        compatibility: Math.floor(Math.random() * 30) + 70,
        commonInterests: currentProfile.hobbies.slice(0, 3),
        distance: `${Math.floor(Math.random() * 20) + 1}km`,
        matchedAt: new Date().toISOString(),
        matchReason: ['互相喜欢', '兴趣相投'],
        conversationId: `conv_${Date.now()}`
      };
      setMatches(prev => [...prev, newMatch]);
      toast.success(`🎉 恭喜！你和${currentProfile.name}匹配成功！`);
    }

    nextProfile();
  };

  const handlePass = () => {
    if (currentProfile) {
      setPassedProfiles(prev => [...prev, currentProfile.id]);
      nextProfile();
    }
  };

  const nextProfile = () => {
    setCurrentProfileIndex(prev => (prev + 1) % profiles.length);
  };

  const sendMessage = (conversationId: string, content: string) => {
    if (!content.trim()) return;

    const message: Message = {
      id: Date.now().toString(),
      senderId: 'currentUser',
      receiverId: 'otherUser',
      content,
      timestamp: new Date().toISOString(),
      type: 'text'
    };

    setMessages(prev => ({
      ...prev,
      [conversationId]: [...(prev[conversationId] || []), message]
    }));

    setMessageInput('');
    toast.success('消息已发送');
  };

  const sendGift = (receiverId: string, gift: Gift) => {
    toast.success(`已向对方送出${gift.icon} ${gift.name}！`);
    setShowGiftModal(false);
    setSelectedGiftReceiver(null);
  };

  const reportUser = (userId: string, reason: string) => {
    toast.success('举报已提交，我们会尽快处理');
  };

  const blockUser = (userId: string) => {
    toast.success('用户已被屏蔽');
  };

  const calculateDistance = (user: UserProfile): string => {
    // 模拟距离计算
    return `${Math.floor(Math.random() * 50) + 1}km`;
  };

  const getOnlineStatus = (lastActive: string): boolean => {
    // 模拟在线状态判断
    return Math.random() > 0.7;
  };

  const renderDiscoverTab = () => {
    if (!currentProfile) {
      return (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">😊</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">暂无更多用户</h3>
            <p className="text-gray-600">稍后再来看看新的缘分吧</p>
          </div>
        </div>
      );
    }

    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {/* 筛选按钮 */}
        <div className="w-full max-w-sm mb-4 flex justify-between items-center">
          <button
            onClick={() => setShowFilters(true)}
            className="p-3 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
          </button>
          <div className="text-sm text-gray-500">
            {currentProfileIndex + 1} / {profiles.length}
          </div>
          <button
            onClick={() => setSuperLikeTarget(currentProfile.id)}
            className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full hover:from-blue-600 hover:to-purple-600 transition-colors"
          >
            ⭐
          </button>
        </div>

        {/* 用户卡片 */}
        <div
          ref={swipeAreaRef}
          className="relative w-full max-w-sm bg-white rounded-2xl shadow-xl overflow-hidden"
        >
          {/* 主照片 */}
          <div className="relative h-96">
            <img
              src={currentProfile.photos[0] || currentProfile.avatar}
              alt={currentProfile.name}
              className="w-full h-full object-cover cursor-pointer"
              onClick={() => {
                setSelectedPhoto(currentProfile.photos[0] || currentProfile.avatar);
                setShowPhotoModal(true);
              }}
            />
            
            {/* 在线状态 */}
            {getOnlineStatus(currentProfile.lastActive) && (
              <div className="absolute top-4 left-4 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
            )}

            {/* VIP标识 */}
            {currentProfile.isVip && (
              <div className="absolute top-4 right-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                VIP
              </div>
            )}

            {/* 验证标识 */}
            <div className="absolute top-4 right-4 flex space-x-1 mt-8">
              {currentProfile.verification.photoVerified && (
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>

            {/* 照片指示器 */}
            {currentProfile.photos.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-1">
                {currentProfile.photos.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full ${index === 0 ? 'bg-white' : 'bg-white/50'}`}
                  />
                ))}
              </div>
            )}

            {/* 基本信息叠加 */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-bold">{currentProfile.name}, {currentProfile.age}</h2>
                <div className="flex items-center space-x-1">
                  <span className="text-yellow-400">⭐</span>
                  <span>{currentProfile.rating}</span>
                </div>
              </div>
              <p className="text-sm opacity-90 mb-1">{currentProfile.occupation} · {currentProfile.company}</p>
              <p className="text-sm opacity-75">📍 {calculateDistance(currentProfile)}</p>
            </div>
          </div>

          {/* 详细信息 */}
          <div className="p-6 max-h-60 overflow-y-auto">
            {/* 个人简介 */}
            <div className="mb-4">
              <p className="text-gray-700 leading-relaxed">{currentProfile.introduction}</p>
            </div>

            {/* 基本信息 */}
            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
              <div>
                <span className="text-gray-500">🎓 学历:</span>
                <span className="ml-1">{currentProfile.education}</span>
              </div>
              <div>
                <span className="text-gray-500">📏 身高:</span>
                <span className="ml-1">{currentProfile.height}cm</span>
              </div>
              <div>
                <span className="text-gray-500">💰 收入:</span>
                <span className="ml-1">{currentProfile.income}</span>
              </div>
              <div>
                <span className="text-gray-500">⭐ 星座:</span>
                <span className="ml-1">{currentProfile.zodiac}</span>
              </div>
            </div>

            {/* 性格标签 */}
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-2">性格特点</h4>
              <div className="flex flex-wrap gap-2">
                {currentProfile.personalityTags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-pink-100 text-pink-800 rounded-full text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* 兴趣爱好 */}
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-2">兴趣爱好</h4>
              <div className="flex flex-wrap gap-2">
                {currentProfile.hobbies.map((hobby, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                  >
                    {hobby}
                  </span>
                ))}
              </div>
            </div>

            {/* 生活方式 */}
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-2">生活方式</h4>
              <div className="flex flex-wrap gap-2">
                {currentProfile.lifestyle.map((style, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs"
                  >
                    {style}
                  </span>
                ))}
              </div>
            </div>

            {/* 旅行足迹 */}
            {currentProfile.traveledCountries.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">🌍 旅行足迹</h4>
                <div className="flex flex-wrap gap-2">
                  {currentProfile.traveledCountries.map((country, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                    >
                      {country}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 操作按钮 */}
          <div className="flex p-4 space-x-4 bg-gray-50">
            <button
              onClick={handlePass}
              className="flex-1 flex items-center justify-center py-3 bg-gray-200 text-gray-700 rounded-full hover:bg-gray-300 transition-colors"
            >
              <span className="text-2xl mr-2">👎</span>
              <span>Pass</span>
            </button>
            <button
              onClick={() => handleLike('like')}
              className="flex-1 flex items-center justify-center py-3 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors"
            >
              <span className="text-2xl mr-2">❤️</span>
              <span>Like</span>
            </button>
            <button
              onClick={() => {
                setSelectedGiftReceiver(currentProfile.id);
                setShowGiftModal(true);
              }}
              className="p-3 bg-purple-500 text-white rounded-full hover:bg-purple-600 transition-colors"
            >
              <span className="text-xl">🎁</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderMatchesTab = () => (
    <div className="flex-1 p-4">
      <h3 className="text-xl font-semibold mb-6">💖 我的匹配 ({matches.length})</h3>
      
      {matches.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64">
          <div className="text-6xl mb-4">💔</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4">还没有匹配</h3>
          <p className="text-gray-600 mb-6">去发现页面寻找你的缘分吧</p>
          <button
            onClick={() => setCurrentTab('discover')}
            className="px-6 py-3 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
          >
            开始寻找
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map((match) => (
            <div key={match.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative">
                <img
                  src={match.user.avatar}
                  alt={match.user.name}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                  {match.compatibility}% 匹配
                </div>
                {getOnlineStatus(match.user.lastActive) && (
                  <div className="absolute top-3 left-3 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
              </div>
              
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">
                    {match.user.name}, {match.user.age}
                  </h4>
                  <div className="flex items-center text-sm text-yellow-500">
                    <span>⭐</span>
                    <span className="ml-1">{match.user.rating}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-2">{match.user.occupation}</p>
                <p className="text-xs text-gray-500 mb-3">距离 {match.distance}</p>
                
                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-1">共同兴趣:</p>
                  <div className="flex flex-wrap gap-1">
                    {match.commonInterests.map((interest, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-pink-100 text-pink-800 rounded-full text-xs"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setSelectedConversation(match.conversationId || 'new');
                      setCurrentTab('messages');
                    }}
                    className="flex-1 px-4 py-2 bg-pink-500 text-white rounded-md hover:bg-pink-600 transition-colors text-sm"
                  >
                    发送消息
                  </button>
                  <button
                    onClick={() => {
                      setSelectedGiftReceiver(match.user.id);
                      setShowGiftModal(true);
                    }}
                    className="p-2 bg-purple-500 text-white rounded-md hover:bg-purple-600 transition-colors"
                  >
                    🎁
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderMessagesTab = () => (
    <div className="flex-1 flex">
      {/* 对话列表 */}
      <div className="w-1/3 bg-white border-r border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold">消息</h3>
        </div>
        <div className="overflow-y-auto h-full">
          {matches.map((match) => (
            <div
              key={match.id}
              onClick={() => setSelectedConversation(match.conversationId || match.id)}
              className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                selectedConversation === (match.conversationId || match.id) ? 'bg-blue-50' : ''
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <img
                    src={match.user.avatar}
                    alt={match.user.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  {getOnlineStatus(match.user.lastActive) && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {match.user.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(match.matchedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500 truncate">
                    你们匹配了！开始聊天吧
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 聊天界面 */}
      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <>
            {/* 聊天头部 */}
            <div className="p-4 border-b border-gray-200 bg-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {(() => {
                    const match = matches.find(m => (m.conversationId || m.id) === selectedConversation);
                    if (!match) return null;
                    return (
                      <>
                        <img
                          src={match.user.avatar}
                          alt={match.user.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-medium text-gray-900">{match.user.name}</p>
                          <p className="text-sm text-gray-500">
                            {getOnlineStatus(match.user.lastActive) ? '在线' : '离线'}
                          </p>
                        </div>
                      </>
                    );
                  })()}
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-gray-500 hover:text-gray-700">
                    📞
                  </button>
                  <button className="p-2 text-gray-500 hover:text-gray-700">
                    📹
                  </button>
                  <button className="p-2 text-gray-500 hover:text-gray-700">
                    ⚙️
                  </button>
                </div>
              </div>
            </div>

            {/* 消息列表 */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {(messages[selectedConversation] || []).map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.senderId === 'currentUser' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.senderId === 'currentUser'
                        ? 'bg-pink-500 text-white'
                        : 'bg-white text-gray-900 border'
                    }`}
                  >
                    <p>{message.content}</p>
                    <p className={`text-xs mt-1 ${
                      message.senderId === 'currentUser' ? 'text-pink-100' : 'text-gray-500'
                    }`}>
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* 消息输入 */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex items-center space-x-2">
                <button className="p-2 text-gray-500 hover:text-gray-700">
                  📎
                </button>
                <button className="p-2 text-gray-500 hover:text-gray-700">
                  😊
                </button>
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && selectedConversation) {
                      sendMessage(selectedConversation, messageInput);
                    }
                  }}
                  placeholder="输入消息..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
                <button
                  onClick={() => selectedConversation && sendMessage(selectedConversation, messageInput)}
                  className="p-2 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors"
                >
                  ➤
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="text-6xl mb-4">💬</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">选择一个对话</h3>
              <p className="text-gray-600">开始与你的匹配对象聊天</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 页面标题 */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold mb-4">💕 缘分交友</h1>
          <p className="text-xl opacity-90">
            遇见对的人，开始美好的爱情故事
          </p>
        </div>
      </div>

      {/* 选项卡导航 */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex">
            {[
              { key: 'discover', label: '发现', icon: '🔍' },
              { key: 'matches', label: '匹配', icon: '💖', badge: matches.length },
              { key: 'messages', label: '消息', icon: '💬' },
              { key: 'likes', label: '喜欢我的', icon: '👍', badge: superLikes.length },
              { key: 'profile', label: '我的', icon: '👤' },
              { key: 'settings', label: '设置', icon: '⚙️' }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setCurrentTab(tab.key as any)}
                className={`py-4 px-6 border-b-2 font-medium text-sm relative ${
                  currentTab === tab.key
                    ? 'border-pink-500 text-pink-600'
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

      {/* 主内容区域 */}
      <div className="max-w-7xl mx-auto h-[calc(100vh-200px)]">
        {currentTab === 'discover' && renderDiscoverTab()}
        {currentTab === 'matches' && renderMatchesTab()}
        {currentTab === 'messages' && renderMessagesTab()}
        {/* 其他选项卡内容可以继续扩展... */}
      </div>

      {/* 照片查看模态框 */}
      {showPhotoModal && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-4xl w-full">
            <button
              onClick={() => setShowPhotoModal(false)}
              className="absolute top-4 right-4 text-white text-2xl z-10"
            >
              ✕
            </button>
            <img
              src={selectedPhoto}
              alt="用户照片"
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}

      {/* 礼物发送模态框 */}
      {showGiftModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">送出礼物</h3>
              <button
                onClick={() => setShowGiftModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {gifts.map(gift => (
                <button
                  key={gift.id}
                  onClick={() => selectedGiftReceiver && sendGift(selectedGiftReceiver, gift)}
                  className="p-4 border border-gray-200 rounded-lg hover:border-pink-500 hover:bg-pink-50 transition-colors text-center"
                >
                  <div className="text-2xl mb-2">{gift.icon}</div>
                  <div className="text-sm font-medium">{gift.name}</div>
                  <div className="text-xs text-gray-500">¥{gift.price}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Super Like 模态框 */}
      {superLikeTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">💫 Super Like</h3>
              <button
                onClick={() => setSuperLikeTarget(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <p className="text-gray-600 mb-4">
              发送 Super Like 可以让对方知道你特别喜欢他/她，匹配概率更高！
            </p>
            <textarea
              value={superLikeMessage}
              onChange={(e) => setSuperLikeMessage(e.target.value)}
              placeholder="想对TA说些什么？（可选）"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 mb-4"
              rows={3}
            />
            <div className="flex space-x-3">
              <button
                onClick={() => setSuperLikeTarget(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={() => {
                  handleLike('superlike', superLikeMessage);
                  setSuperLikeTarget(null);
                  setSuperLikeMessage('');
                }}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-md hover:from-blue-600 hover:to-purple-600"
              >
                发送 Super Like
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}