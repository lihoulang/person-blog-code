import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';

// 获取推荐的用户档案
export async function GET(request: NextRequest) {
  try {
    // 这里简化处理，实际项目中会有用户认证
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || '1'; // 默认用户ID为1
    
    // 确保当前用户存在
    const currentUser = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
      include: { soulProfile: true }
    });

    if (!currentUser) {
      return NextResponse.json({ error: '用户不存在' }, { status: 404 });
    }

    // 如果用户没有Soul档案，返回空结果
    if (!currentUser.soulProfile) {
      // 创建默认的Soul档案
      await prisma.soulProfile.create({
        data: {
          userId: parseInt(userId),
          age: 25,
          bio: '还没有填写个人介绍~',
          location: '北京',
          interests: JSON.stringify(['音乐', '电影', '旅行']),
          photos: JSON.stringify([])
        }
      });
    }

    // 获取用户已经点赞过的用户ID
    const likedUserIds = await prisma.soulLike.findMany({
      where: { likerId: parseInt(userId) },
      select: { likedId: true }
    });

    const likedIds = likedUserIds.map(like => like.likedId);

    // 获取推荐用户（排除自己和已经点赞过的用户）
    const recommendedProfiles = await prisma.soulProfile.findMany({
      where: {
        AND: [
          { userId: { not: parseInt(userId) } },
          { userId: { notIn: likedIds } },
          { isVisible: true }
        ]
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      },
      take: 10,
      orderBy: {
        lastActive: 'desc'
      }
    });

    // 格式化返回数据
    const formattedProfiles = recommendedProfiles.map(profile => ({
      id: profile.user.id.toString(),
      name: profile.user.name || '用户',
      age: profile.age || 25,
      bio: profile.bio || '这个人很懒，什么都没写~',
      avatar: profile.user.avatar || '👤',
      interests: JSON.parse(profile.interests || '[]'),
      location: profile.location || '未知',
      photos: JSON.parse(profile.photos || '[]')
    }));

    return NextResponse.json({
      success: true,
      profiles: formattedProfiles
    });

  } catch (error) {
    console.error('获取推荐用户档案失败:', error);
    return NextResponse.json(
      { error: '获取推荐用户档案失败' },
      { status: 500 }
    );
  }
}

// 创建或更新用户Soul档案
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, age, bio, location, interests, photos } = body;

    if (!userId) {
      return NextResponse.json({ error: '用户ID必填' }, { status: 400 });
    }

    // 检查用户是否存在
    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) }
    });

    if (!user) {
      return NextResponse.json({ error: '用户不存在' }, { status: 404 });
    }

    // 创建或更新Soul档案
    const soulProfile = await prisma.soulProfile.upsert({
      where: { userId: parseInt(userId) },
      update: {
        age: age || undefined,
        bio: bio || undefined,
        location: location || undefined,
        interests: interests ? JSON.stringify(interests) : undefined,
        photos: photos ? JSON.stringify(photos) : undefined,
        updatedAt: new Date()
      },
      create: {
        userId: parseInt(userId),
        age: age || 25,
        bio: bio || '',
        location: location || '',
        interests: JSON.stringify(interests || []),
        photos: JSON.stringify(photos || [])
      }
    });

    return NextResponse.json({
      success: true,
      profile: soulProfile
    });

  } catch (error) {
    console.error('创建/更新Soul档案失败:', error);
    return NextResponse.json(
      { error: '创建/更新Soul档案失败' },
      { status: 500 }
    );
  }
}