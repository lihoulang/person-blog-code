'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

interface QuestionForm {
  title: string;
  category: string;
  level: string;
  type: string;
  company: string;
  question: string;
  answer: string;
  tips: string[];
  relatedQuestions: string[];
  tags: string[];
  frequency: number;
  likes: number;
  difficulty: number;
}

export default function CreateQuestionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<QuestionForm>({
    title: '',
    category: '前端开发',
    level: 'intermediate',
    type: 'technical',
    company: '',
    question: '',
    answer: '',
    tips: [],
    relatedQuestions: [],
    tags: [],
    frequency: 50,
    likes: 0,
    difficulty: 3
  });
  const [tipInput, setTipInput] = useState('');
  const [relatedQuestionInput, setRelatedQuestionInput] = useState('');
  const [tagInput, setTagInput] = useState('');

  const categories = [
    '前端开发', '后端开发', '算法数据结构', '系统设计', 
    '数据库', '行为面试', '产品运营', '移动开发', '运维部署'
  ];

  const levels = [
    { value: 'entry', label: '初级' },
    { value: 'intermediate', label: '中级' },
    { value: 'senior', label: '高级' }
  ];

  const types = [
    { value: 'technical', label: '技术面试' },
    { value: 'behavioral', label: '行为面试' },
    { value: 'case', label: '案例分析' },
    { value: 'system-design', label: '系统设计' }
  ];

  const companies = [
    '字节跳动', '阿里巴巴', '腾讯', '百度', '美团', '滴滴', 
    '小米', '华为', '京东', 'Netflix', 'Google', 'Apple', 
    'Microsoft', 'Amazon', 'Meta', '其他'
  ];

  const handleInputChange = (field: keyof QuestionForm, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addTip = () => {
    if (tipInput.trim()) {
      setFormData(prev => ({
        ...prev,
        tips: [...prev.tips, tipInput.trim()]
      }));
      setTipInput('');
    }
  };

  const removeTip = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tips: prev.tips.filter((_, i) => i !== index)
    }));
  };

  const addRelatedQuestion = () => {
    if (relatedQuestionInput.trim()) {
      setFormData(prev => ({
        ...prev,
        relatedQuestions: [...prev.relatedQuestions, relatedQuestionInput.trim()]
      }));
      setRelatedQuestionInput('');
    }
  };

  const removeRelatedQuestion = (index: number) => {
    setFormData(prev => ({
      ...prev,
      relatedQuestions: prev.relatedQuestions.filter((_, i) => i !== index)
    }));
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.question || !formData.answer || !formData.company) {
      toast.error('请填写所有必填字段');
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch('/api/interview-questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('题目创建成功！');
        router.push(`/interview/${data.question.id}`);
      } else {
        toast.error(data.message || '创建失败');
      }
    } catch (error) {
      console.error('创建题目失败:', error);
      toast.error('创建题目失败');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyStars = (difficulty: number) => {
    return '⭐'.repeat(difficulty) + '☆'.repeat(5 - difficulty);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/interview')}
            className="flex items-center text-indigo-600 hover:text-indigo-800 font-medium mb-4"
          >
            ← 返回题库
          </button>
          <h1 className="text-3xl font-bold text-gray-900">📝 创建新题目</h1>
          <p className="text-gray-600 mt-2">添加一道新的面试题目到题库中</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 基本信息 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">📋 基本信息</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  题目标题 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="请输入题目标题..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">分类</label>
                <select
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">难度级别</label>
                <select
                  value={formData.level}
                  onChange={(e) => handleInputChange('level', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {levels.map(level => (
                    <option key={level.value} value={level.value}>{level.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">题目类型</label>
                <select
                  value={formData.type}
                  onChange={(e) => handleInputChange('type', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  {types.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  公司 <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.company}
                  onChange={(e) => handleInputChange('company', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                >
                  <option value="">请选择公司</option>
                  {companies.map(company => (
                    <option key={company} value={company}>{company}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 数值设置 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  出现频率 ({formData.frequency}%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.frequency}
                  onChange={(e) => handleInputChange('frequency', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  难度评分 ({getDifficultyStars(formData.difficulty)})
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={formData.difficulty}
                  onChange={(e) => handleInputChange('difficulty', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">初始点赞数</label>
                <input
                  type="number"
                  min="0"
                  value={formData.likes}
                  onChange={(e) => handleInputChange('likes', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* 题目内容 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">📝 题目内容</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  题目描述 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.question}
                  onChange={(e) => handleInputChange('question', e.target.value)}
                  className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-vertical"
                  placeholder="请详细描述面试题目..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  参考答案 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.answer}
                  onChange={(e) => handleInputChange('answer', e.target.value)}
                  className="w-full h-40 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-vertical"
                  placeholder="请提供详细的参考答案..."
                  required
                />
              </div>
            </div>
          </div>

          {/* 扩展信息 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">💡 扩展信息</h2>
            <div className="space-y-6">
              {/* 回答技巧 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">回答技巧</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={tipInput}
                    onChange={(e) => setTipInput(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="输入一个回答技巧..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTip())}
                  />
                  <button
                    type="button"
                    onClick={addTip}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                  >
                    添加
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.tips.map((tip, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm"
                    >
                      {tip}
                      <button
                        type="button"
                        onClick={() => removeTip(index)}
                        className="ml-2 text-yellow-600 hover:text-yellow-800"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* 相关题目 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">相关题目</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={relatedQuestionInput}
                    onChange={(e) => setRelatedQuestionInput(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="输入相关题目..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRelatedQuestion())}
                  />
                  <button
                    type="button"
                    onClick={addRelatedQuestion}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                  >
                    添加
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.relatedQuestions.map((question, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                    >
                      {question}
                      <button
                        type="button"
                        onClick={() => removeRelatedQuestion(index)}
                        className="ml-2 text-blue-600 hover:text-blue-800"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* 标签 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">标签</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="输入标签..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                  >
                    添加
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(index)}
                        className="ml-2 text-gray-600 hover:text-gray-800"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 提交按钮 */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => router.push('/interview')}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? '创建中...' : '创建题目'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}