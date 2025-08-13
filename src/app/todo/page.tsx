'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

interface TodoItem {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  category: string;
  tags: string[];
  createdAt: string;
  completedAt?: string;
  subtasks: SubTask[];
  reminders: Reminder[];
}

interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

interface Reminder {
  id: string;
  time: string;
  message: string;
}

interface TodoCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export default function TodoPage() {
  const [currentTab, setCurrentTab] = useState<'today' | 'upcoming' | 'completed' | 'all'>('today');
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [filteredTodos, setFilteredTodos] = useState<TodoItem[]>([]);
  const [categories, setCategories] = useState<TodoCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showAddTodo, setShowAddTodo] = useState(false);
  const [editingTodo, setEditingTodo] = useState<TodoItem | null>(null);
  const [newTodo, setNewTodo] = useState<Partial<TodoItem>>({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    category: '',
    tags: [],
    subtasks: [],
    reminders: []
  });

  // 模拟分类数据
  const defaultCategories: TodoCategory[] = [
    { id: 'work', name: '工作', color: 'blue', icon: '💼' },
    { id: 'personal', name: '个人', color: 'green', icon: '👤' },
    { id: 'study', name: '学习', color: 'purple', icon: '📚' },
    { id: 'health', name: '健康', color: 'red', icon: '💪' },
    { id: 'finance', name: '财务', color: 'yellow', icon: '💰' },
    { id: 'shopping', name: '购物', color: 'pink', icon: '🛒' }
  ];

  // 模拟待办数据
  const mockTodos: TodoItem[] = [
    {
      id: '1',
      title: '完成项目原型设计',
      description: '设计新产品的用户界面原型，包括主要功能模块',
      completed: false,
      priority: 'high',
      dueDate: '2024-01-30',
      category: 'work',
      tags: ['设计', 'UI/UX', '原型'],
      createdAt: '2024-01-25',
      subtasks: [
        { id: 's1', title: '用户调研', completed: true },
        { id: 's2', title: '竞品分析', completed: true },
        { id: 's3', title: '设计规范', completed: false },
        { id: 's4', title: '原型制作', completed: false }
      ],
      reminders: [
        { id: 'r1', time: '2024-01-29 09:00', message: '明天截止，记得完成原型设计' }
      ]
    },
    {
      id: '2',
      title: '学习React 18新特性',
      description: '深入了解Concurrent Features、Suspense等新功能',
      completed: false,
      priority: 'medium',
      dueDate: '2024-02-05',
      category: 'study',
      tags: ['React', '前端', '技术学习'],
      createdAt: '2024-01-20',
      subtasks: [
        { id: 's5', title: '阅读官方文档', completed: false },
        { id: 's6', title: '实践Demo项目', completed: false }
      ],
      reminders: []
    },
    {
      id: '3',
      title: '健身房锻炼',
      description: '每周至少3次有氧运动，保持身体健康',
      completed: true,
      priority: 'medium',
      dueDate: '2024-01-28',
      category: 'health',
      tags: ['健身', '运动', '健康'],
      createdAt: '2024-01-22',
      completedAt: '2024-01-28',
      subtasks: [],
      reminders: []
    },
    {
      id: '4',
      title: '准备月度总结报告',
      description: '整理本月工作成果，准备汇报材料',
      completed: false,
      priority: 'high',
      dueDate: '2024-01-31',
      category: 'work',
      tags: ['报告', '总结', '汇报'],
      createdAt: '2024-01-26',
      subtasks: [
        { id: 's7', title: '收集数据', completed: false },
        { id: 's8', title: '制作PPT', completed: false }
      ],
      reminders: []
    }
  ];

  useEffect(() => {
    setCategories(defaultCategories);
    setTodos(mockTodos);
  }, []);

  useEffect(() => {
    let filtered = [...todos];
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // 根据选项卡筛选
    switch (currentTab) {
      case 'today':
        filtered = filtered.filter(todo => 
          !todo.completed && (todo.dueDate === today || todo.dueDate < today)
        );
        break;
      case 'upcoming':
        filtered = filtered.filter(todo => 
          !todo.completed && todo.dueDate && todo.dueDate > today
        );
        break;
      case 'completed':
        filtered = filtered.filter(todo => todo.completed);
        break;
      case 'all':
        break;
    }

    // 分类筛选
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(todo => todo.category === selectedCategory);
    }

    // 优先级筛选
    if (selectedPriority !== 'all') {
      filtered = filtered.filter(todo => todo.priority === selectedPriority);
    }

    // 搜索
    if (searchKeyword) {
      filtered = filtered.filter(todo =>
        todo.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        todo.description.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        todo.tags.some(tag => tag.toLowerCase().includes(searchKeyword.toLowerCase()))
      );
    }

    // 排序：未完成的在前，按优先级和到期时间排序
    filtered.sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    setFilteredTodos(filtered);
  }, [todos, currentTab, selectedCategory, selectedPriority, searchKeyword]);

  const addTodo = () => {
    if (!newTodo.title?.trim()) {
      toast.error('请输入待办事项标题');
      return;
    }

    const todo: TodoItem = {
      id: Date.now().toString(),
      title: newTodo.title,
      description: newTodo.description || '',
      completed: false,
      priority: newTodo.priority || 'medium',
      dueDate: newTodo.dueDate || '',
      category: newTodo.category || '',
      tags: newTodo.tags || [],
      createdAt: new Date().toISOString(),
      subtasks: newTodo.subtasks || [],
      reminders: newTodo.reminders || []
    };

    setTodos(prev => [todo, ...prev]);
    setNewTodo({
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      category: '',
      tags: [],
      subtasks: [],
      reminders: []
    });
    setShowAddTodo(false);
    toast.success('待办事项已添加！');
  };

  const toggleTodo = (id: string) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id 
        ? { 
            ...todo, 
            completed: !todo.completed,
            completedAt: !todo.completed ? new Date().toISOString() : undefined
          }
        : todo
    ));
    
    const todo = todos.find(t => t.id === id);
    if (todo) {
      toast.success(todo.completed ? '任务已标记为未完成' : '🎉 任务已完成！');
    }
  };

  const deleteTodo = (id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
    toast.success('待办事项已删除');
  };

  const toggleSubtask = (todoId: string, subtaskId: string) => {
    setTodos(prev => prev.map(todo => 
      todo.id === todoId 
        ? {
            ...todo,
            subtasks: todo.subtasks.map(subtask =>
              subtask.id === subtaskId
                ? { ...subtask, completed: !subtask.completed }
                : subtask
            )
          }
        : todo
    ));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryById = (id: string) => {
    return categories.find(cat => cat.id === id);
  };

  const isOverdue = (dueDate: string) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date(new Date().toDateString());
  };

  const getDueDateStatus = (dueDate: string, completed: boolean) => {
    if (!dueDate || completed) return '';
    
    const today = new Date().toDateString();
    const due = new Date(dueDate).toDateString();
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toDateString();
    
    if (due < today) return '逾期';
    if (due === today) return '今天';
    if (due === tomorrow) return '明天';
    return '';
  };

  const getTaskProgress = (todo: TodoItem) => {
    if (todo.subtasks.length === 0) return 0;
    const completed = todo.subtasks.filter(s => s.completed).length;
    return Math.round((completed / todo.subtasks.length) * 100);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {/* 页面标题 */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold mb-4">✅ 个人待办</h1>
            <p className="text-xl opacity-90">
              高效管理任务，提升工作效率，实现目标计划
            </p>
          </div>
        </div>

        {/* 快速统计 */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {todos.filter(t => !t.completed).length}
                </div>
                <div className="text-sm text-gray-600">待完成</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {todos.filter(t => t.completed).length}
                </div>
                <div className="text-sm text-gray-600">已完成</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {todos.filter(t => !t.completed && isOverdue(t.dueDate)).length}
                </div>
                <div className="text-sm text-gray-600">逾期</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {Math.round((todos.filter(t => t.completed).length / todos.length) * 100) || 0}%
                </div>
                <div className="text-sm text-gray-600">完成率</div>
              </div>
            </div>
          </div>
        </div>

        {/* 选项卡导航 */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex space-x-8">
              {[
                { key: 'today', label: '今日任务', icon: '📅', count: todos.filter(t => !t.completed && (t.dueDate === new Date().toISOString().split('T')[0] || isOverdue(t.dueDate))).length },
                { key: 'upcoming', label: '即将到期', icon: '⏰', count: todos.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) > new Date()).length },
                { key: 'completed', label: '已完成', icon: '✅', count: todos.filter(t => t.completed).length },
                { key: 'all', label: '全部', icon: '📋', count: todos.length }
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
                  {tab.count > 0 && (
                    <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* 左侧筛选栏 */}
            <div className="lg:w-1/4">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
                <h3 className="text-lg font-semibold mb-4">筛选条件</h3>
                
                {/* 搜索 */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">搜索</label>
                  <input
                    type="text"
                    placeholder="搜索任务..."
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* 分类筛选 */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">分类</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">全部分类</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.icon} {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 优先级筛选 */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">优先级</label>
                  <select
                    value={selectedPriority}
                    onChange={(e) => setSelectedPriority(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">全部优先级</option>
                    <option value="high">🔴 高优先级</option>
                    <option value="medium">🟡 中优先级</option>
                    <option value="low">🟢 低优先级</option>
                  </select>
                </div>

                {/* 添加任务按钮 */}
                <button
                  onClick={() => setShowAddTodo(true)}
                  className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  ➕ 添加新任务
                </button>
              </div>
            </div>

            {/* 右侧任务列表 */}
            <div className="lg:w-3/4">
              {filteredTodos.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                  <div className="text-6xl mb-4">📝</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {currentTab === 'today' && '今天没有待办任务'}
                    {currentTab === 'upcoming' && '暂无即将到期的任务'}
                    {currentTab === 'completed' && '还没有完成的任务'}
                    {currentTab === 'all' && '暂无任务'}
                  </h3>
                  <p className="text-gray-600">
                    {currentTab === 'today' && '今天是轻松的一天！'}
                    {currentTab === 'upcoming' && '所有任务都在掌控之中'}
                    {currentTab === 'completed' && '完成一些任务来看看进度吧'}
                    {currentTab === 'all' && '创建第一个任务开始高效管理'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredTodos.map(todo => {
                    const category = getCategoryById(todo.category);
                    const dueDateStatus = getDueDateStatus(todo.dueDate, todo.completed);
                    const progress = getTaskProgress(todo);
                    
                    return (
                      <div
                        key={todo.id}
                        className={`bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow ${
                          todo.completed ? 'opacity-75' : ''
                        }`}
                      >
                        <div className="flex items-start space-x-4">
                          {/* 完成状态复选框 */}
                          <button
                            onClick={() => toggleTodo(todo.id)}
                            className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                              todo.completed
                                ? 'bg-green-500 border-green-500 text-white'
                                : 'border-gray-300 hover:border-blue-500'
                            }`}
                          >
                            {todo.completed && <span className="text-xs">✓</span>}
                          </button>

                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className={`text-lg font-semibold ${
                                todo.completed ? 'line-through text-gray-500' : 'text-gray-900'
                              }`}>
                                {todo.title}
                              </h3>
                              <div className="flex items-center space-x-2">
                                {/* 优先级标签 */}
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(todo.priority)}`}>
                                  {todo.priority === 'high' && '🔴 高'}
                                  {todo.priority === 'medium' && '🟡 中'}
                                  {todo.priority === 'low' && '🟢 低'}
                                </span>
                                
                                {/* 到期状态 */}
                                {dueDateStatus && (
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    dueDateStatus === '逾期' ? 'bg-red-100 text-red-800' :
                                    dueDateStatus === '今天' ? 'bg-orange-100 text-orange-800' :
                                    'bg-blue-100 text-blue-800'
                                  }`}>
                                    {dueDateStatus}
                                  </span>
                                )}

                                {/* 删除按钮 */}
                                <button
                                  onClick={() => deleteTodo(todo.id)}
                                  className="text-gray-400 hover:text-red-600 transition-colors"
                                >
                                  🗑️
                                </button>
                              </div>
                            </div>

                            {/* 描述 */}
                            {todo.description && (
                              <p className={`text-sm mb-3 ${
                                todo.completed ? 'text-gray-400' : 'text-gray-600'
                              }`}>
                                {todo.description}
                              </p>
                            )}

                            {/* 子任务 */}
                            {todo.subtasks.length > 0 && (
                              <div className="mb-3">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm font-medium text-gray-700">
                                    子任务 ({todo.subtasks.filter(s => s.completed).length}/{todo.subtasks.length})
                                  </span>
                                  <span className="text-xs text-gray-500">{progress}%</span>
                                </div>
                                <div className="bg-gray-200 rounded-full h-2 mb-2">
                                  <div
                                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                                <div className="space-y-1">
                                  {todo.subtasks.map(subtask => (
                                    <div key={subtask.id} className="flex items-center space-x-2">
                                      <button
                                        onClick={() => toggleSubtask(todo.id, subtask.id)}
                                        className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                                          subtask.completed
                                            ? 'bg-blue-500 border-blue-500 text-white'
                                            : 'border-gray-300 hover:border-blue-500'
                                        }`}
                                      >
                                        {subtask.completed && <span className="text-xs">✓</span>}
                                      </button>
                                      <span className={`text-sm ${
                                        subtask.completed ? 'line-through text-gray-400' : 'text-gray-700'
                                      }`}>
                                        {subtask.title}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* 底部信息 */}
                            <div className="flex items-center justify-between text-sm text-gray-500">
                              <div className="flex items-center space-x-4">
                                {/* 分类 */}
                                {category && (
                                  <span className="flex items-center space-x-1">
                                    <span>{category.icon}</span>
                                    <span>{category.name}</span>
                                  </span>
                                )}
                                
                                {/* 到期日期 */}
                                {todo.dueDate && (
                                  <span className="flex items-center space-x-1">
                                    <span>📅</span>
                                    <span>{todo.dueDate}</span>
                                  </span>
                                )}

                                {/* 标签 */}
                                {todo.tags.length > 0 && (
                                  <div className="flex items-center space-x-1">
                                    <span>🏷️</span>
                                    <span>{todo.tags.join(', ')}</span>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center space-x-2">
                                {/* 提醒 */}
                                {todo.reminders.length > 0 && (
                                  <span title="已设置提醒">🔔</span>
                                )}
                                
                                {/* 创建时间 */}
                                <span>创建于 {new Date(todo.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 添加任务模态框 */}
        {showAddTodo && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">添加新任务</h3>
                  <button
                    onClick={() => setShowAddTodo(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">任务标题 *</label>
                  <input
                    type="text"
                    placeholder="输入任务标题..."
                    value={newTodo.title || ''}
                    onChange={(e) => setNewTodo({...newTodo, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">任务描述</label>
                  <textarea
                    rows={3}
                    placeholder="详细描述任务内容..."
                    value={newTodo.description || ''}
                    onChange={(e) => setNewTodo({...newTodo, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">优先级</label>
                    <select
                      value={newTodo.priority || 'medium'}
                      onChange={(e) => setNewTodo({...newTodo, priority: e.target.value as any})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="low">🟢 低优先级</option>
                      <option value="medium">🟡 中优先级</option>
                      <option value="high">🔴 高优先级</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
                    <select
                      value={newTodo.category || ''}
                      onChange={(e) => setNewTodo({...newTodo, category: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">选择分类</option>
                      {categories.map(category => (
                        <option key={category.id} value={category.id}>
                          {category.icon} {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">到期日期</label>
                    <input
                      type="date"
                      value={newTodo.dueDate || ''}
                      onChange={(e) => setNewTodo({...newTodo, dueDate: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">标签</label>
                  <input
                    type="text"
                    placeholder="输入标签，用逗号分隔..."
                    value={newTodo.tags?.join(', ') || ''}
                    onChange={(e) => setNewTodo({...newTodo, tags: e.target.value.split(',').map(t => t.trim()).filter(t => t)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="p-6 border-t bg-gray-50 flex justify-end space-x-3">
                <button
                  onClick={() => setShowAddTodo(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={addTodo}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  添加任务
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}