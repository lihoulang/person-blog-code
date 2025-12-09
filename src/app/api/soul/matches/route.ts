import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// 获取用户的匹配列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || '1'; // 默认用户ID为1
    
    if (!userId) {
      return NextResponse.json({ error: '用户ID必填' }, { status: 400 });
    }

    const userIdInt = parseInt(userId);

    // 获取用户的所有匹配
    const matches = await prisma.soulMatch.findMany({
      where: {
        OR: [
          { user1Id: userIdInt },
          { user2Id: userIdInt }
        ],
        isActive: true
      },
      include: {
        user1: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            }
          }
        },
        user2: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            }
          }
        },
        conversation: {
          include: {
            messages: {
              orderBy: { createdAt: 'desc' },
              take: 1,
              include: {
                sender: {
                  select: {
                    id: true,
                    name: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        matchedAt: 'desc'
      }
    });

    // 格式化匹配数据
    const formattedMatches = matches.map(match => {
      // 获取对方的信息（不是当前用户的那个用户）
      const otherUser = match.user1Id === userIdInt ? match.user2 : match.user1;
      const lastMessage = match.conversation?.messages[0];

      return {
        id: match.id.toString(),
        user: {
          id: otherUser.user.id.toString(),
          name: otherUser.user.name || '用户',
          age: otherUser.age || 25,
          bio: otherUser.bio || '这个人很懒，什么都没写~',
          avatar: otherUser.user.avatar || '👤',
          interests: JSON.parse(otherUser.interests || '[]'),
          location: otherUser.location || '未知',
          photos: JSON.parse(otherUser.photos || '[]')
        },
        conversationId: match.conversationId,
        matchedAt: match.matchedAt,
        lastMessage: lastMessage ? {
          id: lastMessage.id.toString(),
          content: lastMessage.content,
          senderId: lastMessage.senderId.toString(),
          senderName: lastMessage.sender.name || '用户',
          createdAt: lastMessage.createdAt
        } : null,
        unreadCount: 0 // 这里可以后续实现未读消息计数
      };
    });

    return NextResponse.json({
      success: true,
      matches: formattedMatches
    });

  } catch (error) {
    console.error('获取匹配列表失败:', error);
    return NextResponse.json(
      { error: '获取匹配列表失败' },
      { status: 500 }
    );
  }
}