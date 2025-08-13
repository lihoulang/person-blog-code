import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 获取题目的所有解法
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const questionId = searchParams.get('questionId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const sortBy = searchParams.get('sortBy') || 'popularity';

    if (!questionId) {
      return NextResponse.json(
        { success: false, message: '缺少题目ID参数' },
        { status: 400 }
      );
    }

    const where = { questionId: parseInt(questionId) };
    
    // 构建排序条件
    let orderBy: any = {};
    switch (sortBy) {
      case 'popularity':
        orderBy = { popularity: 'desc' };
        break;
      case 'difficulty':
        orderBy = { difficulty: 'asc' };
        break;
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      default:
        orderBy = { popularity: 'desc' };
    }

    const skip = (page - 1) * limit;

    const [solutions, total] = await Promise.all([
      prisma.interviewSolution.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatar: true,
            }
          },
          comments: {
            include: {
              author: {
                select: {
                  id: true,
                  name: true,
                }
              }
            },
            orderBy: { createdAt: 'desc' },
            take: 3, // 只返回最近3条评论
          }
        }
      }),
      prisma.interviewSolution.count({ where }),
    ]);

    // 格式化数据
    const formattedSolutions = solutions.map(solution => ({
      ...solution,
      pros: solution.pros ? JSON.parse(solution.pros) : [],
      cons: solution.cons ? JSON.parse(solution.cons) : [],
      commentsCount: solution.comments.length,
    }));

    return NextResponse.json({
      success: true,
      solutions: formattedSolutions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    console.error('获取解法失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: '获取解法失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// 创建新解法
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      questionId,
      title,
      content,
      approach,
      timeComplexity,
      spaceComplexity,
      codeExample,
      language,
      pros = [],
      cons = [],
      difficulty = 1,
      authorId
    } = body;

    // 验证必填字段
    if (!questionId || !title || !content) {
      return NextResponse.json(
        { 
          success: false,
          message: '缺少必填字段：题目ID、标题、内容'
        },
        { status: 400 }
      );
    }

    // 验证题目是否存在
    const question = await prisma.interviewQuestion.findUnique({
      where: { id: parseInt(questionId) }
    });

    if (!question) {
      return NextResponse.json(
        { success: false, message: '题目不存在' },
        { status: 404 }
      );
    }

    // 创建解法
    const solution = await prisma.interviewSolution.create({
      data: {
        questionId: parseInt(questionId),
        title,
        content,
        approach,
        timeComplexity,
        spaceComplexity,
        codeExample,
        language,
        pros: JSON.stringify(pros),
        cons: JSON.stringify(cons),
        difficulty: parseInt(difficulty),
        authorId: authorId ? parseInt(authorId) : null,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
          }
        }
      }
    });

    // 格式化返回数据
    const formattedSolution = {
      ...solution,
      pros: JSON.parse(solution.pros || '[]'),
      cons: JSON.parse(solution.cons || '[]'),
    };

    return NextResponse.json({
      success: true,
      solution: formattedSolution,
      message: '解法创建成功！'
    });

  } catch (error) {
    console.error('创建解法失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: '创建解法失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}