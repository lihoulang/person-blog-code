'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';

interface Book {
  id: string;
  title: string;
  author: string;
  cover: string;
  progress: number;
  totalPages: number;
  currentPage: number;
  category: string;
  rating: number;
  description: string;
  lastRead: string;
  readingTime: number; // 分钟
  favorite: boolean;
}

interface ReadingSession {
  id: string;
  bookId: string;
  startTime: number;
  endTime?: number;
  duration: number; // 分钟
  pages: number;
  notes: string;
}

export default function ReadBookPage() {
  const [currentTab, setCurrentTab] = useState<'library' | 'reading' | 'stats' | 'timer'>('library');
  const [books, setBooks] = useState<Book[]>([]);
  const [currentBook, setCurrentBook] = useState<Book | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [readingTimer, setReadingTimer] = useState(0);
  const [pomodoroTime, setPomodoroTime] = useState(25); // 番茄钟时长（分钟）
  const [isPomodoro, setIsPomodoro] = useState(false);
  const [sessions, setSessions] = useState<ReadingSession[]>([]);
  const [currentSession, setCurrentSession] = useState<ReadingSession | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // 模拟书籍数据
  const mockBooks: Book[] = [
    {
      id: 'book1',
      title: '深入理解计算机系统',
      author: 'Randal E. Bryant',
      cover: 'https://via.placeholder.com/200x300/4F46E5/FFFFFF?text=CSAPP',
      progress: 45,
      totalPages: 736,
      currentPage: 331,
      category: '计算机科学',
      rating: 4.8,
      description: '程序员必读经典，深入理解计算机系统的运行原理。',
      lastRead: '2024-01-15',
      readingTime: 1200,
      favorite: true
    },
    {
      id: 'book2',
      title: 'JavaScript高级程序设计',
      author: 'Matt Frisbie',
      cover: 'https://via.placeholder.com/200x300/059669/FFFFFF?text=JS',
      progress: 75,
      totalPages: 896,
      currentPage: 672,
      category: '前端开发',
      rating: 4.6,
      description: 'JavaScript开发者的权威指南，全面覆盖ES6+新特性。',
      lastRead: '2024-01-20',
      readingTime: 980,
      favorite: false
    },
    {
      id: 'book3',
      title: '算法导论',
      author: 'Thomas H. Cormen',
      cover: 'https://via.placeholder.com/200x300/DC2626/FFFFFF?text=算法',
      progress: 30,
      totalPages: 1312,
      currentPage: 394,
      category: '算法数据结构',
      rating: 4.9,
      description: '算法领域的经典教材，计算机科学的基石。',
      lastRead: '2024-01-10',
      readingTime: 850,
      favorite: true
    }
  ];

  useEffect(() => {
    setBooks(mockBooks);
  }, []);

  useEffect(() => {
    if (isReading && timerRef.current === null) {
      timerRef.current = setInterval(() => {
        setReadingTimer(prev => prev + 1);
      }, 1000);
    } else if (!isReading && timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isReading]);

  const startReading = (book: Book) => {
    setCurrentBook(book);
    setIsReading(true);
    setReadingTimer(0);
    
    const newSession: ReadingSession = {
      id: Date.now().toString(),
      bookId: book.id,
      startTime: Date.now(),
      duration: 0,
      pages: 0,
      notes: ''
    };
    setCurrentSession(newSession);
    toast.success(`开始阅读《${book.title}》`);
  };

  const stopReading = () => {
    if (currentSession && currentBook) {
      const endTime = Date.now();
      const duration = Math.floor((endTime - currentSession.startTime) / 1000 / 60);
      
      const completedSession: ReadingSession = {
        ...currentSession,
        endTime,
        duration,
        pages: Math.floor(duration / 2) // 假设每2分钟读1页
      };

      setSessions(prev => [...prev, completedSession]);
      
      // 更新书籍进度
      const updatedBooks = books.map(book => {
        if (book.id === currentBook.id) {
          const newCurrentPage = Math.min(book.currentPage + completedSession.pages, book.totalPages);
          return {
            ...book,
            currentPage: newCurrentPage,
            progress: Math.floor((newCurrentPage / book.totalPages) * 100),
            lastRead: new Date().toISOString().split('T')[0],
            readingTime: book.readingTime + duration
          };
        }
        return book;
      });
      setBooks(updatedBooks);
      
      toast.success(`阅读完成！用时 ${duration} 分钟，阅读了 ${completedSession.pages} 页`);
    }
    
    setIsReading(false);
    setReadingTimer(0);
    setCurrentSession(null);
  };

  const startPomodoro = () => {
    setIsPomodoro(true);
    setReadingTimer(pomodoroTime * 60);
    
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setReadingTimer(prev => {
        if (prev <= 1) {
          setIsPomodoro(false);
          toast.success('🍅 番茄钟结束！休息一下吧！');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const categories = ['全部', '计算机科学', '前端开发', '算法数据结构', '文学小说', '历史哲学'];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {/* 页面标题 */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold mb-4">📚 番茄读书</h1>
            <p className="text-xl opacity-90">
              专注阅读，番茄钟计时，培养良好的阅读习惯
            </p>
          </div>
        </div>

        {/* 状态栏 */}
        {isReading && currentBook && (
          <div className="bg-orange-100 border-b border-orange-200">
            <div className="max-w-7xl mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <span className="text-orange-600 font-medium">📖 正在阅读:</span>
                  <span className="font-semibold">{currentBook.title}</span>
                  <span className="text-sm text-gray-600">页码: {currentBook.currentPage}/{currentBook.totalPages}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-2xl font-mono font-bold text-orange-600">
                    {formatTime(readingTimer)}
                  </span>
                  <button
                    onClick={stopReading}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    结束阅读
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 选项卡导航 */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex space-x-8">
              {[
                { key: 'library', label: '我的书库', icon: '📚' },
                { key: 'reading', label: '阅读中心', icon: '📖' },
                { key: 'timer', label: '番茄钟', icon: '🍅' },
                { key: 'stats', label: '阅读统计', icon: '📊' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setCurrentTab(tab.key as any)}
                  className={`py-4 px-2 border-b-2 font-medium text-sm ${
                    currentTab === tab.key
                      ? 'border-orange-500 text-orange-600'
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
          {/* 书库 */}
          {currentTab === 'library' && (
            <div>
              {/* 筛选器 */}
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <div className="flex items-center space-x-4">
                  <label className="text-sm font-medium text-gray-700">分类筛选:</label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map(category => (
                      <button
                        key={category}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors"
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 书籍网格 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {books.map(book => (
                  <div key={book.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative">
                      <img
                        src={book.cover}
                        alt={book.title}
                        className="w-full h-48 object-cover"
                      />
                      {book.favorite && (
                        <span className="absolute top-2 right-2 text-red-500 text-xl">❤️</span>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                        <div className="bg-white/90 rounded-full h-2 overflow-hidden">
                          <div
                            className="h-full bg-orange-500 transition-all duration-300"
                            style={{ width: `${book.progress}%` }}
                          />
                        </div>
                        <p className="text-white text-xs mt-1">{book.progress}% 完成</p>
                      </div>
                    </div>
                    
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{book.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">{book.author}</p>
                      <p className="text-xs text-gray-500 mb-3 line-clamp-2">{book.description}</p>
                      
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                        <span>{book.currentPage}/{book.totalPages}页</span>
                        <span>⭐ {book.rating}</span>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button
                          onClick={() => startReading(book)}
                          disabled={isReading}
                          className="flex-1 px-3 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isReading ? '阅读中...' : '开始阅读'}
                        </button>
                        <button className="px-3 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm">
                          详情
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 阅读中心 */}
          {currentTab === 'reading' && (
            <div>
              {currentBook && isReading ? (
                <div className="bg-white rounded-lg shadow-md p-8">
                  <div className="text-center mb-8">
                    <img
                      src={currentBook.cover}
                      alt={currentBook.title}
                      className="w-32 h-48 object-cover mx-auto mb-4 rounded-lg shadow-md"
                    />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">{currentBook.title}</h2>
                    <p className="text-gray-600 mb-4">{currentBook.author}</p>
                    
                    <div className="bg-orange-100 rounded-lg p-6 mb-6">
                      <div className="text-4xl font-mono font-bold text-orange-600 mb-2">
                        {formatTime(readingTimer)}
                      </div>
                      <p className="text-gray-600">本次阅读时长</p>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-xl font-bold text-gray-900">{currentBook.currentPage}</div>
                        <div className="text-sm text-gray-600">当前页</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-gray-900">{currentBook.progress}%</div>
                        <div className="text-sm text-gray-600">已完成</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-gray-900">{currentBook.totalPages - currentBook.currentPage}</div>
                        <div className="text-sm text-gray-600">剩余页</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <button
                      onClick={stopReading}
                      className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                    >
                      结束阅读
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <div className="text-6xl mb-4">📖</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">还没有开始阅读</h3>
                  <p className="text-gray-600 mb-6">选择一本书籍开始你的阅读之旅</p>
                  <button
                    onClick={() => setCurrentTab('library')}
                    className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    前往书库
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 番茄钟 */}
          {currentTab === 'timer' && (
            <div className="max-w-md mx-auto">
              <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">🍅 番茄钟</h3>
                
                <div className="mb-6">
                  <div className="text-6xl font-mono font-bold text-orange-600 mb-4">
                    {formatTime(isPomodoro ? readingTimer : pomodoroTime * 60)}
                  </div>
                  
                  {!isPomodoro && (
                    <div className="flex items-center justify-center space-x-4 mb-6">
                      <button
                        onClick={() => setPomodoroTime(Math.max(5, pomodoroTime - 5))}
                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
                      >
                        -5分
                      </button>
                      <span className="text-lg font-medium">{pomodoroTime} 分钟</span>
                      <button
                        onClick={() => setPomodoroTime(Math.min(60, pomodoroTime + 5))}
                        className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
                      >
                        +5分
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  {!isPomodoro ? (
                    <button
                      onClick={startPomodoro}
                      className="w-full px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
                    >
                      开始番茄钟
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setIsPomodoro(false);
                        setReadingTimer(0);
                        if (timerRef.current) clearInterval(timerRef.current);
                      }}
                      className="w-full px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                    >
                      停止番茄钟
                    </button>
                  )}
                  
                  <div className="text-sm text-gray-600">
                    <p>📍 番茄工作法：专注{pomodoroTime}分钟，然后休息5分钟</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 阅读统计 */}
          {currentTab === 'stats' && (
            <div className="space-y-6">
              {/* 总体统计 */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">📊 阅读统计</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{books.length}</div>
                    <div className="text-sm text-gray-600">总藏书</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {books.filter(b => b.progress === 100).length}
                    </div>
                    <div className="text-sm text-gray-600">已完成</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {Math.floor(books.reduce((sum, book) => sum + book.readingTime, 0) / 60)}
                    </div>
                    <div className="text-sm text-gray-600">阅读小时</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{sessions.length}</div>
                    <div className="text-sm text-gray-600">阅读会话</div>
                  </div>
                </div>
              </div>

              {/* 最近阅读记录 */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">📖 最近阅读</h3>
                {sessions.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">暂无阅读记录</p>
                ) : (
                  <div className="space-y-3">
                    {sessions.slice(-5).reverse().map(session => {
                      const book = books.find(b => b.id === session.bookId);
                      return (
                        <div key={session.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <img
                              src={book?.cover}
                              alt={book?.title}
                              className="w-10 h-14 object-cover rounded"
                            />
                            <div>
                              <h4 className="font-medium text-gray-900">{book?.title}</h4>
                              <p className="text-sm text-gray-600">阅读 {session.duration} 分钟</p>
                            </div>
                          </div>
                          <div className="text-sm text-gray-500">
                            {session.pages} 页
                          </div>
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