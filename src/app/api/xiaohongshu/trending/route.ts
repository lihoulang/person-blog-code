import { NextRequest, NextResponse } from 'next/server';

interface TrendingRequest {
  category: string;
  limit: number;
  minLikes: number;
  apiKey: string;
  apiSecret: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: TrendingRequest = await request.json();
    const { category, limit, minLikes, apiKey, apiSecret } = body;

    if (!apiKey || !apiSecret) {
      return NextResponse.json(
        { message: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 获取访问令牌
    const tokenResponse = await fetch('https://open.xiaohongshu.com/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: apiKey,
        client_secret: apiSecret,
      }),
    });

    if (!tokenResponse.ok) {
      const tokenError = await tokenResponse.text();
      return NextResponse.json(
        { message: '获取访问令牌失败', error: tokenError },
        { status: 401 }
      );
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // 获取热门内容
    const trendingResponse = await fetch(
      `https://open.xiaohongshu.com/v4/notes/trending?category=${category}&limit=${limit}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!trendingResponse.ok) {
      const trendingError = await trendingResponse.text();
      return NextResponse.json(
        { message: '获取热门内容失败', error: trendingError },
        { status: 400 }
      );
    }

    const trendingData = await trendingResponse.json();
    const notes = trendingData.data || [];

    // 筛选优质内容
    const qualityNotes = notes.filter((note: any) => {
      const likes = note.like_count || 0;
      const comments = note.comment_count || 0;
      return likes >= minLikes && comments >= 10;
    });

    // 格式化结果
    const results = qualityNotes.map((note: any) => ({
      note_id: note.note_id,
      title: note.title || '',
      content: note.desc || '',
      author: note.user?.nickname || '',
      like_count: note.like_count || 0,
      comment_count: note.comment_count || 0,
      share_count: note.share_count || 0,
      create_time: note.create_time || new Date().toISOString(),
      tags: note.tags || [],
      images: (note.images || []).map((img: any) => img.url || ''),
    }));

    return NextResponse.json({ results });

  } catch (error) {
    console.error('获取热门内容失败:', error);
    return NextResponse.json(
      { message: '获取热门内容失败', error: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}