import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface RouteContext {
  params: { id: string }
}

// 获取单个面试题详情
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = context.params;
    const questionId = parseInt(id);

    if (isNaN(questionId) || questionId <= 0) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Invalid question ID',
          message: '无效的题目ID'
        },
        { status: 400 }
      );
    }

    const question = await prisma.interviewQuestion.findUnique({
      where: { id: questionId },
      include: {
        solutions: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true,
              }
            }
          },
          orderBy: { popularity: 'desc' },
          take: 5, // 只返回前5个解法
        },
        comments: {
          where: {
            isApproved: true,
            isPublic: true,
            parentId: null, // 只获取顶级评论
          },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true,
              }
            },
            replies: {
              include: {
                author: {
                  select: {
                    id: true,
                    name: true,
                    avatar: true,
                  }
                }
              },
              take: 3, // 每个评论最多显示3个回复
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10, // 最多显示10条评论
        }
      }
    });

    if (!question) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Question not found',
          message: '题目不存在'
        },
        { status: 404 }
      );
    }

    // 格式化返回数据
    const formattedQuestion = {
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
      dateAdded: question.createdAt.toISOString().split('T')[0],
      sourceUrl: question.sourceUrl,
      createdAt: question.createdAt.toISOString(),
      updatedAt: question.updatedAt.toISOString()
    };

    // 格式化解法数据
    const formattedSolutions = question.solutions.map(solution => ({
      ...solution,
      pros: solution.pros ? JSON.parse(solution.pros) : [],
      cons: solution.cons ? JSON.parse(solution.cons) : [],
    }));

    // 格式化评论数据
    const formattedComments = question.comments.map(comment => ({
      ...comment,
      replies: comment.replies || []
    }));

    return NextResponse.json({
      success: true,
      question: formattedQuestion,
      solutions: formattedSolutions,
      comments: formattedComments
    });

  } catch (error) {
    console.error('获取题目详情失败:', error);
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Internal server error',
        message: '获取题目详情失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// 更新面试题
export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = context.params;
    const questionId = parseInt(id);

    if (isNaN(questionId)) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Invalid question ID',
          message: '无效的题目ID'
        },
        { status: 400 }
      );
    }

    const body = await request.json();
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
      frequency,
      likes,
      difficulty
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

    // 检查题目是否存在
    const existingQuestion = await prisma.interviewQuestion.findUnique({
      where: { id: questionId }
    });

    if (!existingQuestion) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Question not found',
          message: '题目不存在'
        },
        { status: 404 }
      );
    }

    // 更新题目
    const updatedQuestion = await prisma.interviewQuestion.update({
      where: { id: questionId },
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
        frequency: frequency !== undefined ? frequency : existingQuestion.frequency,
        likes: likes !== undefined ? likes : existingQuestion.likes,
        difficulty: difficulty !== undefined ? difficulty : existingQuestion.difficulty,
      }
    });

    // 格式化返回数据
    const formattedQuestion = {
      id: updatedQuestion.id.toString(),
      title: updatedQuestion.title,
      category: updatedQuestion.category,
      level: updatedQuestion.level,
      type: updatedQuestion.type,
      company: updatedQuestion.company,
      question: updatedQuestion.question,
      answer: updatedQuestion.answer,
      tips: JSON.parse(updatedQuestion.tips),
      relatedQuestions: JSON.parse(updatedQuestion.relatedQuestions),
      tags: JSON.parse(updatedQuestion.tags),
      frequency: updatedQuestion.frequency,
      likes: updatedQuestion.likes,
      difficulty: updatedQuestion.difficulty,
      dateAdded: updatedQuestion.createdAt.toISOString().split('T')[0],
      sourceUrl: updatedQuestion.sourceUrl,
      updatedAt: updatedQuestion.updatedAt.toISOString()
    };

    return NextResponse.json({
      success: true,
      question: formattedQuestion,
      message: '题目更新成功！'
    });

  } catch (error) {
    console.error('更新题目失败:', error);
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Internal server error',
        message: '更新题目失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// 删除面试题
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = context.params;
    const questionId = parseInt(id);

    if (isNaN(questionId)) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Invalid question ID',
          message: '无效的题目ID'
        },
        { status: 400 }
      );
    }

    // 检查题目是否存在
    const existingQuestion = await prisma.interviewQuestion.findUnique({
      where: { id: questionId }
    });

    if (!existingQuestion) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Question not found',
          message: '题目不存在'
        },
        { status: 404 }
      );
    }

    // 删除题目
    await prisma.interviewQuestion.delete({
      where: { id: questionId }
    });

    return NextResponse.json({
      success: true,
      message: '题目删除成功！'
    });

  } catch (error) {
    console.error('删除题目失败:', error);
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Internal server error',
        message: '删除题目失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}