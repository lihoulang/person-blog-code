import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 获取用户的题目备注
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const questionId = searchParams.get('questionId');
    const userId = searchParams.get('userId');

    if (!questionId || !userId) {
      return NextResponse.json(
        { success: false, message: '缺少题目ID或用户ID参数' },
        { status: 400 }
      );
    }

    const note = await prisma.interviewNote.findUnique({
      where: {
        questionId_userId: {
          questionId: parseInt(questionId),
          userId: parseInt(userId)
        }
      },
      include: {
        question: {
          select: {
            id: true,
            title: true,
            category: true,
          }
        },
        user: {
          select: {
            id: true,
            name: true,
          }
        }
      }
    });

    if (!note) {
      return NextResponse.json({
        success: true,
        note: null,
        message: '暂无备注'
      });
    }

    // 格式化数据
    const formattedNote = {
      ...note,
      tags: JSON.parse(note.tags),
    };

    return NextResponse.json({
      success: true,
      note: formattedNote
    });

  } catch (error) {
    console.error('获取备注失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: '获取备注失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// 创建或更新备注
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      questionId,
      userId,
      content,
      tags = [],
      importance = 1,
      mastery = 0
    } = body;

    // 验证必填字段
    if (!questionId || !userId || !content) {
      return NextResponse.json(
        { 
          success: false,
          message: '缺少必填字段：题目ID、用户ID和备注内容'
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

    // 验证用户是否存在
    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) }
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: '用户不存在' },
        { status: 404 }
      );
    }

    // 检查是否已有备注
    const existingNote = await prisma.interviewNote.findUnique({
      where: {
        questionId_userId: {
          questionId: parseInt(questionId),
          userId: parseInt(userId)
        }
      }
    });

    let note;
    if (existingNote) {
      // 更新现有备注
      note = await prisma.interviewNote.update({
        where: {
          questionId_userId: {
            questionId: parseInt(questionId),
            userId: parseInt(userId)
          }
        },
        data: {
          content,
          tags: JSON.stringify(tags),
          importance: parseInt(importance),
          mastery: parseInt(mastery),
          updatedAt: new Date(),
        }
      });
    } else {
      // 创建新备注
      note = await prisma.interviewNote.create({
        data: {
          questionId: parseInt(questionId),
          userId: parseInt(userId),
          content,
          tags: JSON.stringify(tags),
          importance: parseInt(importance),
          mastery: parseInt(mastery),
        }
      });
    }

    // 格式化返回数据
    const formattedNote = {
      ...note,
      tags: JSON.parse(note.tags),
    };

    return NextResponse.json({
      success: true,
      note: formattedNote,
      message: existingNote ? '备注更新成功！' : '备注创建成功！'
    });

  } catch (error) {
    console.error('保存备注失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: '保存备注失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// 删除备注
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const questionId = searchParams.get('questionId');
    const userId = searchParams.get('userId');

    if (!questionId || !userId) {
      return NextResponse.json(
        { success: false, message: '缺少题目ID或用户ID参数' },
        { status: 400 }
      );
    }

    // 检查备注是否存在
    const existingNote = await prisma.interviewNote.findUnique({
      where: {
        questionId_userId: {
          questionId: parseInt(questionId),
          userId: parseInt(userId)
        }
      }
    });

    if (!existingNote) {
      return NextResponse.json(
        { success: false, message: '备注不存在' },
        { status: 404 }
      );
    }

    // 删除备注
    await prisma.interviewNote.delete({
      where: {
        questionId_userId: {
          questionId: parseInt(questionId),
          userId: parseInt(userId)
        }
      }
    });

    return NextResponse.json({
      success: true,
      message: '备注删除成功！'
    });

  } catch (error) {
    console.error('删除备注失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: '删除备注失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}