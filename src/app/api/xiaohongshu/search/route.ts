import { NextRequest, NextResponse } from 'next/server';

interface SearchRequest {
  keyword: string;
  pages: number;
  minLikes: number;
  category: string;
  apiKey: string;
  apiSecret: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: SearchRequest = await request.json();
    const { keyword, pages, minLikes, category, apiKey, apiSecret } = body;

    if (!keyword || !apiKey || !apiSecret) {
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

    const allNotes = [];
    
    // 搜索多页内容
    for (let page = 1; page <= pages; page++) {
      try {
        const searchResponse = await fetch(
          `https://open.xiaohongshu.com/v4/search/notes?keyword=${encodeURIComponent(keyword)}&page=${page}&page_size=20&sort_type=hot`,
          {
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (searchResponse.ok) {
          const searchData = await searchResponse.json();
          const notes = searchData.data?.notes || [];
          
          // 获取每个笔记的详细信息
          for (const note of notes) {
            try {
              // 添加延时避免触发频率限制
              await new Promise(resolve => setTimeout(resolve, 300));
              
              const detailResponse = await fetch(
                `https://open.xiaohongshu.com/v4/notes/${note.note_id}`,
                {
                  headers: {
                    'Authorization': `Bearer ${accessToken}`,
                  },
                }
              );

              if (detailResponse.ok) {
                const detail = await detailResponse.json();
                allNotes.push(detail);
              }
            } catch (error) {
              console.error('获取笔记详情失败:', error);
            }
          }
        }
      } catch (error) {
        console.error(`获取第${page}页失败:`, error);
      }
    }

    // 筛选优质内容
    const qualityNotes = allNotes.filter(note => {
      const likes = note.like_count || 0;
      const comments = note.comment_count || 0;
      return likes >= minLikes && comments >= 10;
    });

    // 格式化结果
    const results = qualityNotes.map(note => ({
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
    console.error('搜索失败:', error);
    return NextResponse.json(
      { message: '搜索失败', error: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}