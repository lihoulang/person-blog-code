import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 获取单个解法详情
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const solutionId = parseInt(params.id);

    if (isNaN(solutionId)) {
      return NextResponse.json(
        { success: false, message: '无效的解法ID' },
        { status: 400 }
      );
    }

    const solution = await prisma.interviewSolution.findUnique({
      where: { id: solutionId },
      include: {
        question: {
          select: {
            id: true,
            title: true,
            category: true,
            level: true,
          }
        },
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true,
          }
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true,
              }
            }
          },
          orderBy: { createdAt: 'desc' },
        }
      }
    });

    if (!solution) {
      return NextResponse.json(
        { success: false, message: '解法不存在' },
        { status: 404 }
      );
    }

    // 格式化数据
    const formattedSolution = {
      ...solution,
      pros: solution.pros ? JSON.parse(solution.pros) : [],
      cons: solution.cons ? JSON.parse(solution.cons) : [],
    };

    return NextResponse.json({
      success: true,
      solution: formattedSolution
    });

  } catch (error) {
    console.error('获取解法详情失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: '获取解法详情失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// 更新解法
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const solutionId = parseInt(params.id);
    const body = await request.json();
    const {
      title,
      content,
      approach,
      timeComplexity,
      spaceComplexity,
      codeExample,
      language,
      pros = [],
      cons = [],
      difficulty,
      authorId
    } = body;

    if (isNaN(solutionId)) {
      return NextResponse.json(
        { success: false, message: '无效的解法ID' },
        { status: 400 }
      );
    }

    // 检查解法是否存在
    const existingSolution = await prisma.interviewSolution.findUnique({
      where: { id: solutionId }
    });

    if (!existingSolution) {
      return NextResponse.json(
        { success: false, message: '解法不存在' },
        { status: 404 }
      );
    }

    // 检查权限（只有作者或管理员可以编辑）
    if (authorId && existingSolution.authorId !== parseInt(authorId)) {
      return NextResponse.json(
        { success: false, message: '无权限编辑此解法' },
        { status: 403 }
      );
    }

    // 更新解法
    const updatedSolution = await prisma.interviewSolution.update({
      where: { id: solutionId },
      data: {
        title: title || existingSolution.title,
        content: content || existingSolution.content,
        approach: approach !== undefined ? approach : existingSolution.approach,
        timeComplexity: timeComplexity !== undefined ? timeComplexity : existingSolution.timeComplexity,
        spaceComplexity: spaceComplexity !== undefined ? spaceComplexity : existingSolution.spaceComplexity,
        codeExample: codeExample !== undefined ? codeExample : existingSolution.codeExample,
        language: language !== undefined ? language : existingSolution.language,
        pros: JSON.stringify(pros),
        cons: JSON.stringify(cons),
        difficulty: difficulty !== undefined ? parseInt(difficulty) : existingSolution.difficulty,
        updatedAt: new Date(),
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
      ...updatedSolution,
      pros: JSON.parse(updatedSolution.pros || '[]'),
      cons: JSON.parse(updatedSolution.cons || '[]'),
    };

    return NextResponse.json({
      success: true,
      solution: formattedSolution,
      message: '解法更新成功！'
    });

  } catch (error) {
    console.error('更新解法失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: '更新解法失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// 删除解法
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const solutionId = parseInt(params.id);
    
    if (isNaN(solutionId)) {
      return NextResponse.json(
        { success: false, message: '无效的解法ID' },
        { status: 400 }
      );
    }

    // 检查解法是否存在
    const existingSolution = await prisma.interviewSolution.findUnique({
      where: { id: solutionId }
    });

    if (!existingSolution) {
      return NextResponse.json(
        { success: false, message: '解法不存在' },
        { status: 404 }
      );
    }

    // 删除解法（会级联删除相关评论）
    await prisma.interviewSolution.delete({
      where: { id: solutionId }
    });

    return NextResponse.json({
      success: true,
      message: '解法删除成功！'
    });

  } catch (error) {
    console.error('删除解法失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: '删除解法失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}