import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 点赞用户
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { likerId, likedId, isLike } = body;

    if (!likerId || !likedId) {
      return NextResponse.json({ error: '用户ID必填' }, { status: 400 });
    }

    if (likerId === likedId) {
      return NextResponse.json({ error: '不能给自己点赞' }, { status: 400 });
    }

    // 检查是否已经点赞过
    const existingLike = await prisma.soulLike.findUnique({
      where: {
        likerId_likedId: {
          likerId: parseInt(likerId),
          likedId: parseInt(likedId)
        }
      }
    });

    if (existingLike) {
      return NextResponse.json({ error: '已经点赞过了' }, { status: 400 });
    }

    // 创建点赞记录
    const like = await prisma.soulLike.create({
      data: {
        likerId: parseInt(likerId),
        likedId: parseInt(likedId),
        isLike: isLike
      }
    });

    let isMatch = false;
    let matchId = null;

    // 如果是喜欢，检查是否形成匹配
    if (isLike) {
      const reverseLike = await prisma.soulLike.findUnique({
        where: {
          likerId_likedId: {
            likerId: parseInt(likedId),
            likedId: parseInt(likerId)
          }
        }
      });

      // 如果对方也喜欢，创建匹配
      if (reverseLike && reverseLike.isLike) {
        // 创建对话
        const conversation = await prisma.conversation.create({
          data: {
            name: null,
            isGroup: false,
            participantIds: JSON.stringify([parseInt(likerId), parseInt(likedId)])
          }
        });

        // 创建用户对话关系
        await prisma.userConversation.createMany({
          data: [
            {
              userId: parseInt(likerId),
              conversationId: conversation.id
            },
            {
              userId: parseInt(likedId),
              conversationId: conversation.id
            }
          ]
        });

        // 创建匹配记录
        const user1Id = Math.min(parseInt(likerId), parseInt(likedId));
        const user2Id = Math.max(parseInt(likerId), parseInt(likedId));

        const match = await prisma.soulMatch.create({
          data: {
            user1Id,
            user2Id,
            conversationId: conversation.id
          }
        });

        isMatch = true;
        matchId = match.id;
      }
    }

    return NextResponse.json({
      success: true,
      like,
      isMatch,
      matchId
    });

  } catch (error) {
    console.error('点赞失败:', error);
    return NextResponse.json(
      { error: '点赞失败' },
      { status: 500 }
    );
  }
}