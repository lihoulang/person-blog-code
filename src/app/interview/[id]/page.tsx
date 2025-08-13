'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

interface Question {
  id: string;
  title: string;
  category: string;
  level: 'entry' | 'intermediate' | 'senior';
  type: 'technical' | 'behavioral' | 'case' | 'system-design';
  company: string;
  question: string;
  answer: string;
  tips: string[];
  relatedQuestions: string[];
  tags: string[];
  frequency: number;
  likes: number;
  difficulty: number; // 1-5
  dateAdded: string;
  sourceUrl?: string;
  createdAt: string;
  updatedAt: string;
}

interface Solution {
  id: number;
  questionId: number;
  title: string;
  content: string;
  approach: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  codeExample?: string;
  language?: string;
  pros: string[];
  cons: string[];
  difficulty: number;
  popularity: number;
  authorId?: number;
  author?: {
    id: number;
    name: string;
    avatar?: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface Comment {
  id: number;
  questionId: number;
  content: string;
  authorId?: number;
  authorName?: string;
  authorEmail?: string;
  author?: {
    id: number;
    name: string;
    avatar?: string;
  };
  parentId?: number;
  replies: Comment[];
  isPublic: boolean;
  isApproved: boolean;
  createdAt: string;
}

interface Note {
  id: number;
  questionId: number;
  userId: number;
  content: string;
  tags: string[];
  importance: number;
  mastery: number;
  createdAt: string;
  updatedAt: string;
}

interface CodeExecution {
  stdout: string;
  stderr: string;
  exitCode: number;
  executionTime: string;
  memory: string;
  language: string;
  version: string;
}

export default function QuestionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const questionId = params?.id as string;

  const [question, setQuestion] = useState<Question | null>(null);
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [userNote, setUserNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showCodeEditor, setShowCodeEditor] = useState(false);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [input, setInput] = useState('');
  const [executionResult, setExecutionResult] = useState<CodeExecution | null>(null);
  const [executing, setExecuting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedQuestion, setEditedQuestion] = useState<Partial<Question>>({});
  
  // New state for multi-solution features
  const [activeTab, setActiveTab] = useState<'description' | 'solutions' | 'comments' | 'notes'>('description');
  const [selectedSolution, setSelectedSolution] = useState<Solution | null>(null);
  const [isAddingSolution, setIsAddingSolution] = useState(false);
  const [newSolution, setNewSolution] = useState({
    title: '',
    content: '',
    approach: '',
    timeComplexity: '',
    spaceComplexity: '',
    codeExample: '',
    language: 'javascript',
    pros: [''],
    cons: [''],
    difficulty: 1
  });
  const [newComment, setNewComment] = useState({ content: '', authorName: '', authorEmail: '' });
  const [isAddingComment, setIsAddingComment] = useState(false);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteTags, setNoteTags] = useState<string[]>([]);
  const [noteImportance, setNoteImportance] = useState(1);
  const [noteMastery, setNoteMastery] = useState(0);
  const [isEditingNote, setIsEditingNote] = useState(false);

  // 加载题目详情
  const loadQuestionDetail = async () => {
    if (!questionId) return;
    
    try {
      setLoading(true);
      const response = await fetch(`/api/interview-questions/${questionId}`);
      const data = await response.json();
      
      if (data.success && data.question) {
        setQuestion(data.question);
        setSolutions(data.solutions || []);
        setComments(data.comments || []);
        setEditedQuestion(data.question);
        setCode(getDefaultCode(language));
        
        // Load user note if user is logged in
        loadUserNote();
      } else {
        toast.error('题目不存在或加载失败');
        router.push('/interview');
      }
    } catch (error) {
      console.error('加载题目失败:', error);
      toast.error('加载题目失败');
      router.push('/interview');
    } finally {
      setLoading(false);
    }
  };
  
  // 加载用户备注
  const loadUserNote = async () => {
    try {
      // For now, use a mock userId. In real app, get from auth context
      const userId = 1;
      const response = await fetch(`/api/interview-notes?questionId=${questionId}&userId=${userId}`);
      const data = await response.json();
      
      if (data.success && data.note) {
        setUserNote(data.note);
        setNoteContent(data.note.content);
        setNoteTags(data.note.tags);
        setNoteImportance(data.note.importance);
        setNoteMastery(data.note.mastery);
      }
    } catch (error) {
      console.error('加载备注失败:', error);
    }
  };

  useEffect(() => {
    loadQuestionDetail();
  }, [questionId]);

  useEffect(() => {
    setCode(getDefaultCode(language));
  }, [language]);

  // 获取默认代码模板
  const getDefaultCode = (lang: string) => {
    const templates = {
      javascript: `// JavaScript 解决方案
function solution() {
    // 在这里编写你的代码
    console.log("Hello, World!");
    return "请实现你的解决方案";
}

solution();`,
      python: `# Python 解决方案
def solution():
    # 在这里编写你的代码
    print("Hello, World!")
    return "请实现你的解决方案"

solution()`,
      java: `// Java 解决方案
public class Solution {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        // 在这里编写你的代码
    }
}`,
      cpp: `// C++ 解决方案
#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    // 在这里编写你的代码
    return 0;
}`,
      c: `// C 解决方案
#include <stdio.h>

int main() {
    printf("Hello, World!\\n");
    // 在这里编写你的代码
    return 0;
}`,
      go: `// Go 解决方案
package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
    // 在这里编写你的代码
}`,
      rust: `// Rust 解决方案
fn main() {
    println!("Hello, World!");
    // 在这里编写你的代码
}`
    };
    
    return templates[lang as keyof typeof templates] || templates.javascript;
  };

  // 执行代码
  const executeCode = async () => {
    if (!code.trim()) {
      toast.error('请输入代码');
      return;
    }

    try {
      setExecuting(true);
      setExecutionResult(null);

      const response = await fetch('/api/code-execution', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          language,
          input,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setExecutionResult(data.result);
        toast.success('代码执行完成');
      } else {
        toast.error(data.message || '代码执行失败');
        setExecutionResult({
          stdout: '',
          stderr: data.message || '执行失败',
          exitCode: 1,
          executionTime: '0ms',
          memory: '0MB',
          language,
          version: ''
        });
      }
    } catch (error) {
      console.error('代码执行失败:', error);
      toast.error('代码执行失败');
      setExecutionResult({
        stdout: '',
        stderr: '网络错误，请稍后重试',
        exitCode: 1,
        executionTime: '0ms',
        memory: '0MB',
        language,
        version: ''
      });
    } finally {
      setExecuting(false);
    }
  };

  // 保存编辑后的题目
  const saveQuestion = async () => {
    if (!questionId || !editedQuestion.title || !editedQuestion.question || !editedQuestion.answer) {
      toast.error('请填写完整的题目信息');
      return;
    }

    try {
      const response = await fetch(`/api/interview-questions/${questionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editedQuestion),
      });

      const data = await response.json();

      if (data.success) {
        setQuestion(data.question);
        setIsEditing(false);
        toast.success('题目更新成功');
      } else {
        toast.error(data.message || '题目更新失败');
      }
    } catch (error) {
      console.error('题目更新失败:', error);
      toast.error('题目更新失败');
    }
  };

  // 删除题目
  const deleteQuestion = async () => {
    if (!questionId || !confirm('确定要删除这道题目吗？删除后无法恢复。')) {
      return;
    }

    try {
      const response = await fetch(`/api/interview-questions/${questionId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        toast.success('题目删除成功');
        router.push('/interview');
      } else {
        toast.error(data.message || '题目删除失败');
      }
    } catch (error) {
      console.error('题目删除失败:', error);
      toast.error('题目删除失败');
    }
  };

  // 创建新解法
  const createSolution = async () => {
    if (!newSolution.title || !newSolution.content) {
      toast.error('请填写解法标题和内容');
      return;
    }

    try {
      const response = await fetch('/api/interview-solutions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questionId: parseInt(questionId),
          ...newSolution,
          authorId: 1, // Mock user ID
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSolutions([...solutions, data.solution]);
        setIsAddingSolution(false);
        setNewSolution({
          title: '',
          content: '',
          approach: '',
          timeComplexity: '',
          spaceComplexity: '',
          codeExample: '',
          language: 'javascript',
          pros: [''],
          cons: [''],
          difficulty: 1
        });
        toast.success('解法添加成功');
      } else {
        toast.error(data.message || '解法添加失败');
      }
    } catch (error) {
      console.error('解法添加失败:', error);
      toast.error('解法添加失败');
    }
  };

  // 创建评论
  const createComment = async (parentId?: number) => {
    const content = parentId ? replyContent : newComment.content;
    if (!content.trim()) {
      toast.error('请输入评论内容');
      return;
    }

    try {
      const response = await fetch('/api/interview-comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questionId: parseInt(questionId),
          content,
          authorId: 1, // Mock user ID
          authorName: parentId ? 'Anonymous' : newComment.authorName || 'Anonymous',
          authorEmail: parentId ? '' : newComment.authorEmail,
          parentId,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Reload comments to get updated structure with replies
        loadQuestionDetail();
        
        if (parentId) {
          setReplyingTo(null);
          setReplyContent('');
        } else {
          setNewComment({ content: '', authorName: '', authorEmail: '' });
          setIsAddingComment(false);
        }
        toast.success('评论发布成功');
      } else {
        toast.error(data.message || '评论发布失败');
      }
    } catch (error) {
      console.error('评论发布失败:', error);
      toast.error('评论发布失败');
    }
  };

  // 保存用户备注
  const saveUserNote = async () => {
    if (!noteContent.trim()) {
      toast.error('请输入备注内容');
      return;
    }

    try {
      const response = await fetch('/api/interview-notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questionId: parseInt(questionId),
          userId: 1, // Mock user ID
          content: noteContent,
          tags: noteTags,
          importance: noteImportance,
          mastery: noteMastery,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setUserNote(data.note);
        setIsEditingNote(false);
        toast.success(data.message);
      } else {
        toast.error(data.message || '备注保存失败');
      }
    } catch (error) {
      console.error('备注保存失败:', error);
      toast.error('备注保存失败');
    }
  };

  // 添加/移除标签
  const addTag = () => {
    setNoteTags([...noteTags, '']);
  };

  const updateTag = (index: number, value: string) => {
    const newTags = [...noteTags];
    newTags[index] = value;
    setNoteTags(newTags);
  };

  const removeTag = (index: number) => {
    setNoteTags(noteTags.filter((_, i) => i !== index));
  };

  // 添加/移除解法优缺点
  const addPro = () => {
    setNewSolution({ ...newSolution, pros: [...newSolution.pros, ''] });
  };

  const addCon = () => {
    setNewSolution({ ...newSolution, cons: [...newSolution.cons, ''] });
  };

  const updatePro = (index: number, value: string) => {
    const newPros = [...newSolution.pros];
    newPros[index] = value;
    setNewSolution({ ...newSolution, pros: newPros });
  };

  const updateCon = (index: number, value: string) => {
    const newCons = [...newSolution.cons];
    newCons[index] = value;
    setNewSolution({ ...newSolution, cons: newCons });
  };

  const removePro = (index: number) => {
    setNewSolution({ 
      ...newSolution, 
      pros: newSolution.pros.filter((_, i) => i !== index) 
    });
  };

  const removeCon = (index: number) => {
    setNewSolution({ 
      ...newSolution, 
      cons: newSolution.cons.filter((_, i) => i !== index) 
    });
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
      case 'entry': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'senior': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'technical': return 'bg-blue-100 text-blue-800';
      case 'behavioral': return 'bg-purple-100 text-purple-800';
      case 'case': return 'bg-orange-100 text-orange-800';
      case 'system-design': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const levelLabels = {
    entry: '初级',
    intermediate: '中级',
    senior: '高级'
  };

  const typeLabels = {
    technical: '技术面试',
    behavioral: '行为面试',
    case: '案例分析',
    'system-design': '系统设计'
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载题目中...</p>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4">题目不存在</h3>
          <button
            onClick={() => router.push('/interview')}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            返回题库
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* 返回按钮 */}
        <div className="mb-6">
          <button
            onClick={() => router.push('/interview')}
            className="flex items-center text-indigo-600 hover:text-indigo-800 font-medium"
          >
            ← 返回题库
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧 - 题目详情 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 选项卡导航 */}
            <div className="bg-white rounded-lg shadow-md">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  {[
                    { key: 'description', label: '题目描述', icon: '📝' },
                    { key: 'solutions', label: `解法 (${solutions.length})`, icon: '💡' },
                    { key: 'comments', label: `评论 (${comments.length})`, icon: '💬' },
                    { key: 'notes', label: '我的备注', icon: '📔' }
                  ].map(tab => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key as any)}
                      className={`py-4 px-2 border-b-2 font-medium text-sm ${
                        activeTab === tab.key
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
            {/* 题目标题和操作 */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedQuestion.title || ''}
                      onChange={(e) => setEditedQuestion({ ...editedQuestion, title: e.target.value })}
                      className="text-2xl font-bold text-gray-900 w-full border-b border-gray-300 focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <h1 className="text-2xl font-bold text-gray-900">{question.title}</h1>
                  )}
                </div>
                <div className="flex space-x-2 ml-4">
                  {isEditing ? (
                    <>
                      <button
                        onClick={saveQuestion}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
                      >
                        保存
                      </button>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setEditedQuestion(question);
                        }}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm"
                      >
                        取消
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm"
                      >
                        编辑
                      </button>
                      <button
                        onClick={deleteQuestion}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
                      >
                        删除
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* 题目元信息 */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className={`px-2 py-1 rounded-full text-xs ${getLevelColor(question.level)}`}>
                  {levelLabels[question.level]}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs ${getTypeColor(question.type)}`}>
                  {typeLabels[question.type]}
                </span>
                <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">
                  🏢 {question.company}
                </span>
                <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">
                  📂 {question.category}
                </span>
              </div>

              <div className="flex items-center space-x-4 text-sm text-gray-600 mb-6">
                <span>🔥 {question.frequency}% 出现频率</span>
                <span>👍 {question.likes} 人喜欢</span>
                <span>{getDifficultyStars(question.difficulty)}</span>
              </div>

              {/* 标签 */}
              <div className="flex flex-wrap gap-2 mb-6">
                {question.tags.map((tag, index) => (
                  <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* 选项卡内容 */}
            {activeTab === 'description' && (
              <>
                {/* 题目内容 */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">📝 题目描述</h3>
                  {isEditing ? (
                    <textarea
                      value={editedQuestion.question || ''}
                      onChange={(e) => setEditedQuestion({ ...editedQuestion, question: e.target.value })}
                      className="w-full h-32 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-vertical"
                      placeholder="请输入题目描述..."
                    />
                  ) : (
                    <div className="text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 rounded-lg p-4">
                      {question.question}
                    </div>
                  )}
                </div>

                {/* 参考答案 */}
                {(showAnswer || isEditing) && (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-green-900 mb-3">✅ 参考答案</h3>
                    {isEditing ? (
                      <textarea
                        value={editedQuestion.answer || ''}
                        onChange={(e) => setEditedQuestion({ ...editedQuestion, answer: e.target.value })}
                        className="w-full h-40 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-vertical"
                        placeholder="请输入参考答案..."
                      />
                    ) : (
                      isCodeContent(question.answer) ? (
                        <pre className="text-green-800 leading-relaxed whitespace-pre-wrap font-mono text-sm bg-green-50 rounded-lg p-4 border overflow-x-auto">
                          {question.answer}
                        </pre>
                      ) : (
                        <div className="text-green-800 leading-relaxed whitespace-pre-line bg-green-50 rounded-lg p-4">
                          {question.answer}
                        </div>
                      )
                    )}
                  </div>
                )}

                {/* 回答技巧 */}
                {(showAnswer || isEditing) && question.tips.length > 0 && (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-yellow-900 mb-3">💡 回答技巧</h3>
                    <ul className="list-disc list-inside space-y-2 text-yellow-800 bg-yellow-50 rounded-lg p-4">
                      {question.tips.map((tip, index) => (
                        <li key={index}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* 相关题目 */}
                {(showAnswer || isEditing) && question.relatedQuestions.length > 0 && (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-blue-900 mb-3">🔗 相关题目</h3>
                    <div className="flex flex-wrap gap-2">
                      {question.relatedQuestions.map((related, index) => (
                        <span key={index} className="px-3 py-1 bg-blue-200 text-blue-800 rounded-full text-sm">
                          {related}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 解法选项卡 */}
            {activeTab === 'solutions' && (
              <div className="space-y-6">
                {/* 添加解法按钮 */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-gray-900">💡 多种解法</h3>
                    <button
                      onClick={() => setIsAddingSolution(true)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      ➕ 添加解法
                    </button>
                  </div>
                </div>

                {/* 解法列表 */}
                {solutions.map((solution, index) => (
                  <div key={solution.id} className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">{solution.title}</h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mt-2">
                          <span>🔥 热度: {solution.popularity}</span>
                          <span>⭐ 难度: {solution.difficulty}/5</span>
                          {solution.author && <span>👤 {solution.author.name}</span>}
                        </div>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <h5 className="font-medium text-gray-900 mb-2">解法思路</h5>
                      <p className="text-gray-700">{solution.approach}</p>
                    </div>
                    
                    <div className="mb-4">
                      <h5 className="font-medium text-gray-900 mb-2">详细说明</h5>
                      <div className="text-gray-700 whitespace-pre-line bg-gray-50 rounded-lg p-4">
                        {solution.content}
                      </div>
                    </div>
                    
                    {solution.codeExample && (
                      <div className="mb-4">
                        <h5 className="font-medium text-gray-900 mb-2">代码示例 ({solution.language})</h5>
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                          {solution.codeExample}
                        </pre>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      {solution.timeComplexity && (
                        <div>
                          <span className="text-sm font-medium text-gray-600">时间复杂度:</span>
                          <span className="ml-2 text-green-600">{solution.timeComplexity}</span>
                        </div>
                      )}
                      {solution.spaceComplexity && (
                        <div>
                          <span className="text-sm font-medium text-gray-600">空间复杂度:</span>
                          <span className="ml-2 text-blue-600">{solution.spaceComplexity}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {solution.pros.length > 0 && (
                        <div>
                          <h6 className="font-medium text-green-800 mb-2">✅ 优点</h6>
                          <ul className="list-disc list-inside space-y-1 text-green-700 text-sm">
                            {solution.pros.map((pro, i) => (
                              <li key={i}>{pro}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {solution.cons.length > 0 && (
                        <div>
                          <h6 className="font-medium text-red-800 mb-2">❌ 缺点</h6>
                          <ul className="list-disc list-inside space-y-1 text-red-700 text-sm">
                            {solution.cons.map((con, i) => (
                              <li key={i}>{con}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {solutions.length === 0 && !isAddingSolution && (
                  <div className="bg-white rounded-lg shadow-md p-12 text-center">
                    <div className="text-6xl mb-4">💡</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">暂无解法</h3>
                    <p className="text-gray-600">成为第一个分享解法的人吧！</p>
                  </div>
                )}
              </div>
            )}

            {/* 评论选项卡 */}
            {activeTab === 'comments' && (
              <div className="space-y-6">
                {/* 添加评论 */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">💬 讨论区</h3>
                    <button
                      onClick={() => setIsAddingComment(true)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      ➕ 发表评论
                    </button>
                  </div>

                  {isAddingComment && (
                    <div className="border-t border-gray-200 pt-4 mt-4">
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <input
                            type="text"
                            placeholder="昵称（可选）"
                            value={newComment.authorName}
                            onChange={(e) => setNewComment({ ...newComment, authorName: e.target.value })}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                          />
                          <input
                            type="email"
                            placeholder="邮箱（可选）"
                            value={newComment.authorEmail}
                            onChange={(e) => setNewComment({ ...newComment, authorEmail: e.target.value })}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <textarea
                          placeholder="分享你的想法..."
                          value={newComment.content}
                          onChange={(e) => setNewComment({ ...newComment, content: e.target.value })}
                          className="w-full h-24 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 resize-vertical"
                        />
                        <div className="flex space-x-2">
                          <button
                            onClick={() => createComment()}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                          >
                            发布评论
                          </button>
                          <button
                            onClick={() => setIsAddingComment(false)}
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                          >
                            取消
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 评论列表 */}
                {comments.map((comment) => (
                  <div key={comment.id} className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-start space-x-4">
                      <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium">
                        {comment.author?.name?.[0] || comment.authorName?.[0] || '?'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="font-medium text-gray-900">
                            {comment.author?.name || comment.authorName || 'Anonymous'}
                          </span>
                          <span className="text-sm text-gray-500">
                            {new Date(comment.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-gray-700 whitespace-pre-line mb-3">
                          {comment.content}
                        </div>
                        <button
                          onClick={() => setReplyingTo(comment.id)}
                          className="text-sm text-blue-600 hover:text-blue-800"
                        >
                          回复
                        </button>

                        {/* 回复输入框 */}
                        {replyingTo === comment.id && (
                          <div className="mt-4 space-y-3">
                            <textarea
                              placeholder="写下你的回复..."
                              value={replyContent}
                              onChange={(e) => setReplyContent(e.target.value)}
                              className="w-full h-20 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 resize-vertical"
                            />
                            <div className="flex space-x-2">
                              <button
                                onClick={() => createComment(comment.id)}
                                className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                              >
                                发布回复
                              </button>
                              <button
                                onClick={() => setReplyingTo(null)}
                                className="px-3 py-1 border border-gray-300 text-gray-700 rounded text-sm hover:bg-gray-50"
                              >
                                取消
                              </button>
                            </div>
                          </div>
                        )}

                        {/* 回复列表 */}
                        {comment.replies.map((reply) => (
                          <div key={reply.id} className="mt-4 ml-8 border-l-2 border-gray-200 pl-4">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="text-sm font-medium text-gray-900">
                                {reply.author?.name || reply.authorName || 'Anonymous'}
                              </span>
                              <span className="text-xs text-gray-500">
                                {new Date(reply.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <div className="text-sm text-gray-700 whitespace-pre-line">
                              {reply.content}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}

                {comments.length === 0 && (
                  <div className="bg-white rounded-lg shadow-md p-12 text-center">
                    <div className="text-6xl mb-4">💬</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">暂无评论</h3>
                    <p className="text-gray-600">来发表第一条评论吧！</p>
                  </div>
                )}
              </div>
            )}

            {/* 备注选项卡 */}
            {activeTab === 'notes' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">📔 我的备注</h3>
                  <button
                    onClick={() => setIsEditingNote(!isEditingNote)}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    {isEditingNote ? '取消编辑' : (userNote ? '编辑备注' : '添加备注')}
                  </button>
                </div>

                {isEditingNote ? (
                  <div className="space-y-4">
                    <textarea
                      placeholder="写下你的备注和心得..."
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      className="w-full h-32 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 resize-vertical"
                    />
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">标签</label>
                      <div className="space-y-2">
                        {noteTags.map((tag, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <input
                              type="text"
                              value={tag}
                              onChange={(e) => updateTag(index, e.target.value)}
                              placeholder="标签名称"
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500"
                            />
                            <button
                              onClick={() => removeTag(index)}
                              className="px-2 py-2 text-red-600 hover:bg-red-50 rounded"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={addTag}
                          className="px-3 py-2 border border-gray-300 text-gray-600 rounded-md hover:bg-gray-50"
                        >
                          ➕ 添加标签
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          重要程度: {noteImportance}/5
                        </label>
                        <input
                          type="range"
                          min="1"
                          max="5"
                          value={noteImportance}
                          onChange={(e) => setNoteImportance(parseInt(e.target.value))}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          掌握程度: {noteMastery}/5
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="5"
                          value={noteMastery}
                          onChange={(e) => setNoteMastery(parseInt(e.target.value))}
                          className="w-full"
                        />
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={saveUserNote}
                        className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
                      >
                        保存备注
                      </button>
                      <button
                        onClick={() => setIsEditingNote(false)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                      >
                        取消
                      </button>
                    </div>
                  </div>
                ) : userNote ? (
                  <div className="space-y-4">
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="text-gray-800 whitespace-pre-line">{userNote.content}</div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {userNote.tags.map((tag, index) => (
                        <span key={index} className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
                          {tag}
                        </span>
                      ))}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">重要程度: </span>
                        <span className="font-medium">{'⭐'.repeat(userNote.importance)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">掌握程度: </span>
                        <span className="font-medium">{'⭐'.repeat(userNote.mastery)}</span>
                      </div>
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      最后更新: {new Date(userNote.updatedAt).toLocaleString()}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📔</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">暂无备注</h3>
                    <p className="text-gray-600">记录下你的思考和心得吧！</p>
                  </div>
                )}
              </div>
            )}

            {/* 在线代码编辑器 */}
            {showCodeEditor && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">💻 在线代码编辑器</h3>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                    <option value="c">C</option>
                    <option value="go">Go</option>
                    <option value="rust">Rust</option>
                  </select>
                </div>

                <div className="space-y-4">
                  {/* 代码编辑器 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">代码</label>
                    <textarea
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="w-full h-64 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm resize-vertical"
                      placeholder="在这里编写你的代码..."
                    />
                  </div>

                  {/* 输入参数 */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">输入（可选）</label>
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      className="w-full h-20 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm resize-vertical"
                      placeholder="输入测试数据..."
                    />
                  </div>

                  {/* 执行按钮 */}
                  <button
                    onClick={executeCode}
                    disabled={executing}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                  >
                    {executing ? '执行中...' : '▶ 运行代码'}
                  </button>

                  {/* 执行结果 */}
                  {executionResult && (
                    <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-gray-900">执行结果</h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>⏱ {executionResult.executionTime}</span>
                          <span>💾 {executionResult.memory}</span>
                          <span>🔧 {executionResult.version}</span>
                        </div>
                      </div>
                      
                      {executionResult.stdout && (
                        <div className="mb-3">
                          <h5 className="text-sm font-medium text-green-700 mb-1">输出:</h5>
                          <pre className="bg-green-50 text-green-800 p-3 rounded border text-sm whitespace-pre-wrap">
                            {executionResult.stdout}
                          </pre>
                        </div>
                      )}
                      
                      {executionResult.stderr && (
                        <div>
                          <h5 className="text-sm font-medium text-red-700 mb-1">错误:</h5>
                          <pre className="bg-red-50 text-red-800 p-3 rounded border text-sm whitespace-pre-wrap">
                            {executionResult.stderr}
                          </pre>
                        </div>
                      )}

                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <span className={`inline-block px-2 py-1 rounded text-xs ${
                          executionResult.exitCode === 0 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          退出代码: {executionResult.exitCode}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 右侧 - 操作面板 */}
          <div className="space-y-6">
            {/* 操作按钮 */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">🛠 操作</h3>
              <div className="space-y-3">
                {!showAnswer && (
                  <button
                    onClick={() => setShowAnswer(true)}
                    className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                  >
                    查看答案
                  </button>
                )}
                
                <button
                  onClick={() => setShowCodeEditor(!showCodeEditor)}
                  className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  {showCodeEditor ? '隐藏代码编辑器' : '打开代码编辑器'}
                </button>
                
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(question.question);
                    toast.success('题目已复制到剪贴板');
                  }}
                  className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  📋 复制题目
                </button>
                
                {question.sourceUrl && (
                  <a
                    href={question.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-block text-center px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    🔗 查看原文
                  </a>
                )}
              </div>
            </div>

            {/* 题目信息 */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 题目信息</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">添加时间:</span>
                  <span className="font-medium">{question.dateAdded}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">最后更新:</span>
                  <span className="font-medium">{new Date(question.updatedAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">出现频率:</span>
                  <span className="font-medium">{question.frequency}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">点赞数:</span>
                  <span className="font-medium">{question.likes}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">难度等级:</span>
                  <span className="font-medium">{question.difficulty}/5</span>
                </div>
              </div>
            </div>

            {/* 学习建议 */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">💡 学习建议</h3>
              <div className="text-sm text-gray-600 space-y-2">
                <p>• 仔细阅读题目要求，理解核心问题</p>
                <p>• 先思考解决思路，再查看参考答案</p>
                <p>• 可以用代码编辑器验证你的想法</p>
                <p>• 关注回答技巧，提升表达能力</p>
                <p>• 学习相关知识点，举一反三</p>
              </div>
            </div>
          </div>
        </div>

        {/* 添加解法模态框 */}
        {isAddingSolution && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-gray-900">添加新解法</h3>
                  <button
                    onClick={() => setIsAddingSolution(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">解法标题 *</label>
                    <input
                      type="text"
                      value={newSolution.title}
                      onChange={(e) => setNewSolution({ ...newSolution, title: e.target.value })}
                      placeholder="如：双指针法、动态规划、递归解法等"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">解法思路 *</label>
                    <textarea
                      value={newSolution.approach}
                      onChange={(e) => setNewSolution({ ...newSolution, approach: e.target.value })}
                      placeholder="简要描述解法的核心思路和步骤"
                      className="w-full h-24 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 resize-vertical"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">详细说明 *</label>
                    <textarea
                      value={newSolution.content}
                      onChange={(e) => setNewSolution({ ...newSolution, content: e.target.value })}
                      placeholder="详细解释解法的实现原理、适用场景等"
                      className="w-full h-32 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 resize-vertical"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">编程语言</label>
                      <select
                        value={newSolution.language}
                        onChange={(e) => setNewSolution({ ...newSolution, language: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                      >
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="java">Java</option>
                        <option value="cpp">C++</option>
                        <option value="c">C</option>
                        <option value="go">Go</option>
                        <option value="rust">Rust</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">时间复杂度</label>
                      <input
                        type="text"
                        value={newSolution.timeComplexity}
                        onChange={(e) => setNewSolution({ ...newSolution, timeComplexity: e.target.value })}
                        placeholder="如：O(n), O(log n)等"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">空间复杂度</label>
                      <input
                        type="text"
                        value={newSolution.spaceComplexity}
                        onChange={(e) => setNewSolution({ ...newSolution, spaceComplexity: e.target.value })}
                        placeholder="如：O(1), O(n)等"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">代码示例</label>
                    <textarea
                      value={newSolution.codeExample}
                      onChange={(e) => setNewSolution({ ...newSolution, codeExample: e.target.value })}
                      placeholder="提供完整的代码实现"
                      className="w-full h-48 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 font-mono text-sm resize-vertical"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">优点</label>
                      <div className="space-y-2">
                        {newSolution.pros.map((pro, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <input
                              type="text"
                              value={pro}
                              onChange={(e) => updatePro(index, e.target.value)}
                              placeholder="输入该解法的优点"
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                            />
                            <button
                              onClick={() => removePro(index)}
                              className="px-2 py-2 text-red-600 hover:bg-red-50 rounded"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={addPro}
                          className="px-3 py-2 border border-gray-300 text-gray-600 rounded-md hover:bg-gray-50"
                        >
                          ➕ 添加优点
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">缺点</label>
                      <div className="space-y-2">
                        {newSolution.cons.map((con, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <input
                              type="text"
                              value={con}
                              onChange={(e) => updateCon(index, e.target.value)}
                              placeholder="输入该解法的缺点"
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                            />
                            <button
                              onClick={() => removeCon(index)}
                              className="px-2 py-2 text-red-600 hover:bg-red-50 rounded"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={addCon}
                          className="px-3 py-2 border border-gray-300 text-gray-600 rounded-md hover:bg-gray-50"
                        >
                          ➕ 添加缺点
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      难度等级: {newSolution.difficulty}/5
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={newSolution.difficulty}
                      onChange={(e) => setNewSolution({ ...newSolution, difficulty: parseInt(e.target.value) })}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>很简单</span>
                      <span>简单</span>
                      <span>中等</span>
                      <span>困难</span>
                      <span>很困难</span>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-4 pt-4 border-t">
                    <button
                      onClick={() => setIsAddingSolution(false)}
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                    >
                      取消
                    </button>
                    <button
                      onClick={createSolution}
                      className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                    >
                      添加解法
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}