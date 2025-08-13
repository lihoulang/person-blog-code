import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 获取题目评论
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const questionId = searchParams.get('questionId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!questionId) {
      return NextResponse.json(
        { success: false, message: '缺少题目ID参数' },
        { status: 400 }
      );
    }

    const where = { 
      questionId: parseInt(questionId),
      isApproved: true,
      isPublic: true,
      parentId: null, // 只获取顶级评论
    };

    const skip = (page - 1) * limit;

    const [comments, total] = await Promise.all([
      prisma.interviewComment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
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
            orderBy: { createdAt: 'asc' },
          }
        }
      }),
      prisma.interviewComment.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      comments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    console.error('获取评论失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: '获取评论失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// 创建评论
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      questionId,
      content,
      authorId,
      authorName,
      authorEmail,
      parentId,
      isPublic = true
    } = body;

    // 验证必填字段
    if (!questionId || !content) {
      return NextResponse.json(
        { 
          success: false,
          message: '缺少必填字段：题目ID和评论内容'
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

    // 如果是回复评论，验证父评论是否存在
    if (parentId) {
      const parentComment = await prisma.interviewComment.findUnique({
        where: { id: parseInt(parentId) }
      });

      if (!parentComment) {
        return NextResponse.json(
          { success: false, message: '要回复的评论不存在' },
          { status: 404 }
        );
      }
    }

    // 创建评论
    const comment = await prisma.interviewComment.create({
      data: {
        questionId: parseInt(questionId),
        content,
        authorId: authorId ? parseInt(authorId) : null,
        authorName: authorName || null,
        authorEmail: authorEmail || null,
        parentId: parentId ? parseInt(parentId) : null,
        isPublic: Boolean(isPublic),
        isApproved: true, // 默认审核通过，可以后续添加审核机制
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

    return NextResponse.json({
      success: true,
      comment,
      message: '评论发布成功！'
    });

  } catch (error) {
    console.error('创建评论失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: '创建评论失败，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}