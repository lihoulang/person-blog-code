'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

interface UserProfile {
  id: string;
  name: string;
  age: number;
  bio: string;
  avatar: string;
  interests: string[];
  location: string;
  photos: string[];
}

interface Match {
  id: string;
  user: UserProfile;
  timestamp: Date;
  isLiked: boolean;
  conversationId?: string;
  lastMessage?: {
    id: string;
    content: string;
    senderId: string;
    senderName: string;
    createdAt: Date;
  };
  unreadCount: number;
}

interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: Date;
}

interface Conversation {
  id: string;
  user: UserProfile;
  lastMessage: Message;
  unreadCount: number;
}

export default function SoulPage() {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<'discover' | 'matches' | 'chat'>('discover');
  const [currentProfile, setCurrentProfile] = useState<UserProfile | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');

  // 模拟用户数据
  const sampleProfiles: UserProfile[] = [
    {
      id: '1',
      name: '小美',
      age: 25,
      bio: '喜欢旅行，热爱生活，寻找志同道合的伙伴 ✨',
      avatar: '👩‍💼',
      interests: ['旅行', '摄影', '美食', '读书'],
      location: '北京',
      photos: ['📸', '🌸', '🌅']
    },
    {
      id: '2',
      name: '阳光男孩',
      age: 28,
      bio: '程序员一枚，喜欢运动和音乐，期待遇见你 🎵',
      avatar: '👨‍💻',
      interests: ['编程', '音乐', '健身', '电影'],
      location: '上海',
      photos: ['💻', '🎸', '🏋️']
    },
    {
      id: '3',
      name: '文艺青年',
      age: 23,
      bio: '热爱艺术和文学，寻找心灵相通的人 📚',
      avatar: '👩‍🎨',
      interests: ['绘画', '写作', '咖啡', '电影'],
      location: '广州',
      photos: ['🎨', '☕', '📖']
    }
  ];

  const [profileIndex, setProfileIndex] = useState(0);

  useEffect(() => {
    fetchProfiles();
  }, [user]);

  useEffect(() => {
    if (currentView === 'matches') {
      fetchMatches();
    }
  }, [currentView, user]);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation);
    }
  }, [selectedConversation]);

  const fetchProfiles = async () => {
    if (!user) return;
    
    try {
      const response = await fetch(`/api/soul/profiles?userId=${user.id}`);
      const data = await response.json();
      
      if (data.success && data.profiles.length > 0) {
        setCurrentProfile(data.profiles[0]);
      } else {
        // 如果没有推荐用户，使用示例数据
        setCurrentProfile(sampleProfiles[profileIndex]);
      }
    } catch (error) {
      console.error('获取推荐用户失败:', error);
      setCurrentProfile(sampleProfiles[profileIndex]);
    }
  };

  const fetchMatches = async () => {
    if (!user) return;
    
    try {
      const response = await fetch(`/api/soul/matches?userId=${user.id}`);
      const data = await response.json();
      
      if (data.success) {
        setMatches(data.matches);
      }
    } catch (error) {
      console.error('获取匹配列表失败:', error);
    }
  };

  const fetchMessages = async (conversationId: string) => {
    if (!user) return;
    
    try {
      const response = await fetch(`/api/soul/messages?conversationId=${conversationId}&userId=${user.id}`);
      const data = await response.json();
      
      if (data.success) {
        setMessages(data.messages);
      }
    } catch (error) {
      console.error('获取消息失败:', error);
    }
  };

  // 登录检查
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="max-w-md w-full mx-auto p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl text-center">
          <div className="text-6xl mb-6">💫</div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            欢迎来到 Soul
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            在这里遇见有趣的灵魂，开始美好的连接
          </p>
          <div className="space-y-4">
            <Link
              href="/auth/login"
              className="block w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-medium py-3 px-6 rounded-full transition-all transform hover:scale-105"
            >
              登录开始探索
            </Link>
            <Link
              href="/auth/register"
              className="block w-full bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-medium py-3 px-6 rounded-full border-2 border-gray-200 dark:border-gray-600 transition-colors"
            >
              注册账号
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSwipe = async (action: 'like' | 'pass') => {
    if (!currentProfile || !user) return;

    try {
      const response = await fetch('/api/soul/likes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          likerId: user.id,
          likedId: parseInt(currentProfile.id),
          isLike: action === 'like'
        })
      });

      const data = await response.json();
      
      if (data.success) {
        if (data.isMatch) {
          // 如果形成匹配，添加到匹配列表
          const newMatch: Match = {
            id: data.matchId.toString(),
            user: currentProfile,
            timestamp: new Date(),
            isLiked: true
          };
          setMatches(prev => [newMatch, ...prev]);
          
          // 显示匹配提示
          alert('🎉 恭喜！你们互相喜欢，可以开始聊天了！');
        }
        
        // 获取下一个用户档案
        fetchProfiles();
      }
    } catch (error) {
      console.error('操作失败:', error);
    }

    // 备用方案：切换到下一个示例用户
    setProfileIndex(prev => (prev + 1) % sampleProfiles.length);
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !user) return;

    try {
      const response = await fetch('/api/soul/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversationId: parseInt(selectedConversation),
          senderId: user.id,
          content: newMessage
        })
      });

      const data = await response.json();
      
      if (data.success) {
        // 添加消息到本地状态
        const formattedMessage: Message = {
          id: data.message.id,
          senderId: data.message.senderId,
          content: data.message.content,
          timestamp: new Date(data.message.createdAt)
        };
        
        setMessages(prev => [...prev, formattedMessage]);
        setNewMessage('');
      }
    } catch (error) {
      console.error('发送消息失败:', error);
    }
  };

  const renderDiscoverView = () => (
    <div className="max-w-md mx-auto">
      {currentProfile && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
          {/* 用户照片 */}
          <div className="h-96 bg-gradient-to-br from-pink-200 to-purple-300 dark:from-pink-800 dark:to-purple-900 flex items-center justify-center text-8xl">
            {currentProfile.avatar}
          </div>
          
          {/* 用户信息 */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {currentProfile.name}, {currentProfile.age}
              </h2>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                📍 {currentProfile.location}
              </span>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              {currentProfile.bio}
            </p>
            
            {/* 兴趣标签 */}
            <div className="flex flex-wrap gap-2 mb-6">
              {currentProfile.interests.map((interest, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-pink-100 dark:bg-pink-900 text-pink-600 dark:text-pink-300 rounded-full text-sm"
                >
                  {interest}
                </span>
              ))}
            </div>
            
            {/* 更多照片 */}
            <div className="flex justify-center space-x-4 mb-6">
              {currentProfile.photos.map((photo, index) => (
                <div
                  key={index}
                  className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center text-2xl"
                >
                  {photo}
                </div>
              ))}
            </div>
            
            {/* 操作按钮 */}
            <div className="flex justify-center space-x-6">
              <button
                onClick={() => handleSwipe('pass')}
                className="w-14 h-14 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 rounded-full flex items-center justify-center text-2xl transition-colors"
              >
                ❌
              </button>
              <button
                onClick={() => handleSwipe('like')}
                className="w-14 h-14 bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 rounded-full flex items-center justify-center text-2xl transition-all transform hover:scale-105"
              >
                ❤️
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderMatchesView = () => (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
        我的匹配 ({matches.length})
      </h2>
      
      {matches.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">💔</div>
          <p className="text-gray-500 dark:text-gray-400">
            还没有匹配，去发现更多人吧！
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map(match => (
            <div
              key={match.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden cursor-pointer hover:shadow-xl transition-shadow"
              onClick={() => {
                setSelectedConversation(match.conversationId?.toString() || match.id);
                setCurrentView('chat');
              }}
            >
              <div className="h-48 bg-gradient-to-br from-pink-200 to-purple-300 dark:from-pink-800 dark:to-purple-900 flex items-center justify-center text-4xl">
                {match.user.avatar}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  {match.user.name}, {match.user.age}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                  {match.user.bio}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {match.timestamp.toLocaleDateString()}
                  </span>
                  <button className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-4 py-2 rounded-full text-sm hover:from-pink-600 hover:to-purple-700 transition-colors">
                    开始聊天
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderChatView = () => (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden h-[600px] flex">
      {/* 对话列表 */}
      <div className="w-1/3 border-r border-gray-200 dark:border-gray-700">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white">消息</h3>
        </div>
        <div className="overflow-y-auto">
          {matches.map(match => (
            <div
              key={match.id}
              onClick={() => setSelectedConversation(match.conversationId?.toString() || match.id)}
              className={`p-4 border-b border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${
                selectedConversation === (match.conversationId?.toString() || match.id) ? 'bg-pink-50 dark:bg-pink-900/20' : ''
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="text-2xl">{match.user.avatar}</div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {match.user.name}
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {match.lastMessage ? match.lastMessage.content : '点击开始聊天...'}
                  </p>
                </div>
                {match.unreadCount > 0 && (
                  <div className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {match.unreadCount}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* 聊天区域 */}
      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <>
            {/* 聊天头部 */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="text-2xl">
                  {matches.find(m => m.id === selectedConversation)?.user.avatar}
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {matches.find(m => m.id === selectedConversation)?.user.name}
                </h3>
              </div>
            </div>
            
            {/* 消息列表 */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">💬</div>
                  <p className="text-gray-500 dark:text-gray-400">
                    开始你们的对话吧！
                  </p>
                </div>
              ) : (
                messages.map(message => (
                  <div
                    key={message.id}
                    className={`flex ${message.senderId === user.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2 rounded-2xl ${
                        message.senderId === user.id
                          ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))
              )}
            </div>
            
            {/* 输入框 */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="输入消息..."
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-pink-500 dark:bg-gray-700 dark:text-white"
                />
                <button
                  onClick={sendMessage}
                  className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white px-6 py-2 rounded-full transition-colors"
                >
                  发送
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-4">💬</div>
              <p className="text-gray-500 dark:text-gray-400">
                选择一个对话开始聊天
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* 头部导航 */}
      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200/50 dark:border-gray-700/50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center py-6">
            <div className="flex bg-white dark:bg-gray-800 rounded-full p-1 shadow-lg">
              <button
                onClick={() => setCurrentView('discover')}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                  currentView === 'discover'
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                🔍 发现
              </button>
              <button
                onClick={() => setCurrentView('matches')}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                  currentView === 'matches'
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                💖 匹配 {matches.length > 0 && `(${matches.length})`}
              </button>
              <button
                onClick={() => setCurrentView('chat')}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                  currentView === 'chat'
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                💬 聊天
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 主内容区域 */}
      <div className="container mx-auto px-4 py-8">
        {currentView === 'discover' && renderDiscoverView()}
        {currentView === 'matches' && renderMatchesView()}
        {currentView === 'chat' && renderChatView()}
      </div>
    </div>
  );
}