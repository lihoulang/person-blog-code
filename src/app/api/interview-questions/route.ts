import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const level = searchParams.get('level');
    const type = searchParams.get('type');
    const search = searchParams.get('search');
    const sortBy = searchParams.get('sortBy') || 'frequency';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    // 构建查询条件
    const where: any = {};
    
    if (category && category !== 'all') {
      where.category = category;
    }
    
    if (level && level !== 'all') {
      where.level = level;
    }
    
    if (type && type !== 'all') {
      where.type = type;
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } },
        { tags: { contains: search, mode: 'insensitive' } },
      ];
    }

    // 构建排序条件
    let orderBy: any = {};
    switch (sortBy) {
      case 'frequency':
        orderBy = { frequency: 'desc' };
        break;
      case 'difficulty':
        orderBy = { difficulty: 'asc' };
        break;
      case 'likes':
        orderBy = { likes: 'desc' };
        break;
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      default:
        orderBy = { frequency: 'desc' };
    }

    // 计算分页
    const skip = (page - 1) * limit;

    // 查询数据
    const [questions, total] = await Promise.all([
      prisma.interviewQuestion.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      prisma.interviewQuestion.count({ where }),
    ]);

    // 格式化数据
    const formattedQuestions = questions.map(question => ({
      id: question.id.toString(),
      title: question.title,
      category: question.category,
      level: question.level,
      type: question.type,
      company: question.company,
      question: question.question,
      answer: question.answer,
      tips: JSON.parse(question.tips || '[]'),
      relatedQuestions: JSON.parse(question.relatedQuestions || '[]'),
      tags: JSON.parse(question.tags || '[]'),
      frequency: question.frequency,
      likes: question.likes,
      difficulty: question.difficulty,
      sourceUrl: question.sourceUrl,
      dateAdded: question.createdAt.toISOString().split('T')[0],
    }));

    return NextResponse.json({
      success: true,
      questions: formattedQuestions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    console.error('获取面试题失败:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: '获取面试题失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// 创建新面试题
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    // 获取统计信息
    if (action === 'stats') {
      const [
        totalQuestions,
        categoryStats,
        levelStats,
        typeStats,
        companyStats,
      ] = await Promise.all([
        prisma.interviewQuestion.count(),
        prisma.interviewQuestion.groupBy({
          by: ['category'],
          _count: { category: true },
          orderBy: { _count: { category: 'desc' } },
        }),
        prisma.interviewQuestion.groupBy({
          by: ['level'],
          _count: { level: true },
        }),
        prisma.interviewQuestion.groupBy({
          by: ['type'],
          _count: { type: true },
        }),
        prisma.interviewQuestion.groupBy({
          by: ['company'],
          _count: { company: true },
          orderBy: { _count: { company: 'desc' } },
          take: 10,
        }),
      ]);

      return NextResponse.json({
        success: true,
        stats: {
          total: totalQuestions,
          categories: categoryStats.map(stat => ({
            name: stat.category,
            count: stat._count.category,
          })),
          levels: levelStats.map(stat => ({
            name: stat.level,
            count: stat._count.level,
          })),
          types: typeStats.map(stat => ({
            name: stat.type,
            count: stat._count.type,
          })),
          companies: companyStats.map(stat => ({
            name: stat.company,
            count: stat._count.company,
          })),
        },
      });
    }

    // 创建新题目
    const {
      title,
      category,
      level,
      type,
      company,
      question,
      answer,
      tips = [],
      relatedQuestions = [],
      tags = [],
      frequency = 0,
      likes = 0,
      difficulty = 1
    } = body;

    // 验证必填字段
    if (!title || !category || !level || !type || !company || !question || !answer) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Missing required fields',
          message: '缺少必填字段：标题、分类、级别、类型、公司、题目、答案'
        },
        { status: 400 }
      );
    }

    // 创建新题目
    const newQuestion = await prisma.interviewQuestion.create({
      data: {
        title,
        category,
        level,
        type,
        company,
        question,
        answer,
        tips: JSON.stringify(tips),
        relatedQuestions: JSON.stringify(relatedQuestions),
        tags: JSON.stringify(tags),
        frequency,
        likes,
        difficulty
      }
    });

    // 格式化返回数据
    const formattedQuestion = {
      id: newQuestion.id.toString(),
      title: newQuestion.title,
      category: newQuestion.category,
      level: newQuestion.level,
      type: newQuestion.type,
      company: newQuestion.company,
      question: newQuestion.question,
      answer: newQuestion.answer,
      tips: JSON.parse(newQuestion.tips),
      relatedQuestions: JSON.parse(newQuestion.relatedQuestions),
      tags: JSON.parse(newQuestion.tags),
      frequency: newQuestion.frequency,
      likes: newQuestion.likes,
      difficulty: newQuestion.difficulty,
      dateAdded: newQuestion.createdAt.toISOString().split('T')[0],
      sourceUrl: newQuestion.sourceUrl
    };

    return NextResponse.json({
      success: true,
      question: formattedQuestion,
      message: '题目创建成功！'
    });

  } catch (error) {
    console.error('操作失败:', error);
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Internal server error',
        message: '操作失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}