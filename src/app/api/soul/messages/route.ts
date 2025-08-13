import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 获取对话消息
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');
    const userId = searchParams.get('userId') || '1';
    
    if (!conversationId) {
      return NextResponse.json({ error: '对话ID必填' }, { status: 400 });
    }

    // 验证用户是否有权限访问这个对话
    const userConversation = await prisma.userConversation.findUnique({
      where: {
        userId_conversationId: {
          userId: parseInt(userId),
          conversationId: parseInt(conversationId)
        }
      }
    });

    if (!userConversation) {
      return NextResponse.json({ error: '无权限访问此对话' }, { status: 403 });
    }

    // 获取对话消息
    const messages = await prisma.message.findMany({
      where: {
        conversationId: parseInt(conversationId)
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // 格式化消息数据
    const formattedMessages = messages.map(message => ({
      id: message.id.toString(),
      content: message.content,
      senderId: message.senderId.toString(),
      senderName: message.sender.name || '用户',
      senderAvatar: message.sender.avatar || '👤',
      createdAt: message.createdAt,
      isRead: message.isRead
    }));

    return NextResponse.json({
      success: true,
      messages: formattedMessages
    });

  } catch (error) {
    console.error('获取消息失败:', error);
    return NextResponse.json(
      { error: '获取消息失败' },
      { status: 500 }
    );
  }
}

// 发送消息
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { conversationId, senderId, content } = body;

    if (!conversationId || !senderId || !content) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    // 验证用户是否有权限发送消息到这个对话
    const userConversation = await prisma.userConversation.findUnique({
      where: {
        userId_conversationId: {
          userId: parseInt(senderId),
          conversationId: parseInt(conversationId)
        }
      }
    });

    if (!userConversation) {
      return NextResponse.json({ error: '无权限发送消息到此对话' }, { status: 403 });
    }

    // 获取对话信息，确定接收者
    const conversation = await prisma.conversation.findUnique({
      where: { id: parseInt(conversationId) },
      include: {
        users: {
          include: {
            user: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    if (!conversation) {
      return NextResponse.json({ error: '对话不存在' }, { status: 404 });
    }

    // 找到接收者（不是发送者的那个用户）
    const receiverUser = conversation.users.find(
      uc => uc.userId !== parseInt(senderId)
    );
    const receiverId = receiverUser?.userId;

    // 创建消息
    const message = await prisma.message.create({
      data: {
        content: content.trim(),
        senderId: parseInt(senderId),
        receiverId: receiverId,
        conversationId: parseInt(conversationId),
        isRead: false
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    });

    // 更新对话的最后消息时间
    await prisma.conversation.update({
      where: { id: parseInt(conversationId) },
      data: { lastMessageAt: new Date() }
    });

    // 更新Soul匹配的最后消息时间
    await prisma.soulMatch.updateMany({
      where: {
        conversationId: parseInt(conversationId)
      },
      data: {
        lastMessageAt: new Date()
      }
    });

    // 格式化返回数据
    const formattedMessage = {
      id: message.id.toString(),
      content: message.content,
      senderId: message.senderId.toString(),
      senderName: message.sender.name || '用户',
      senderAvatar: message.sender.avatar || '👤',
      createdAt: message.createdAt,
      isRead: message.isRead
    };

    return NextResponse.json({
      success: true,
      message: formattedMessage
    });

  } catch (error) {
    console.error('发送消息失败:', error);
    return NextResponse.json(
      { error: '发送消息失败' },
      { status: 500 }
    );
  }
}