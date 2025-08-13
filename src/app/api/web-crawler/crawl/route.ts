import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, targetUrl, keywords, maxResults, includeSubdomains } = body;

    // 验证请求参数
    if (!type || !['image', 'book', 'interview'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid type. Must be "image", "book", or "interview"' },
        { status: 400 }
      );
    }

    // 如果是面试题类型，直接调用面试题爬虫API
    if (type === 'interview') {
      try {
        const interviewResponse = await fetch(`${request.url.replace('/web-crawler/crawl', '/interview-crawler/crawl')}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            keywords,
            maxResults: maxResults || 50,
          }),
        });

        if (!interviewResponse.ok) {
          const errorData = await interviewResponse.json();
          return NextResponse.json(errorData, { status: interviewResponse.status });
        }

        const interviewData = await interviewResponse.json();
        return NextResponse.json(interviewData);
      } catch (error) {
        console.error('Interview crawler error:', error);
        return NextResponse.json(
          { 
            error: 'Interview crawler error',
            message: '面试题爬虫服务出现错误，请稍后重试。',
            details: error instanceof Error ? error.message : 'Unknown error'
          },
          { status: 500 }
        );
      }
    }

    if (!targetUrl && !keywords) {
      return NextResponse.json(
        { error: 'Either targetUrl or keywords must be provided' },
        { status: 400 }
      );
    }

    // 调用Python后端爬虫服务
    const pythonBackendUrl = process.env.PYTHON_BACKEND_URL || 'http://localhost:8001';
    
    const response = await fetch(`${pythonBackendUrl}/api/web-crawler/crawl`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type,
        target_url: targetUrl,
        keywords,
        max_results: maxResults || 50,
        include_subdomains: includeSubdomains || false,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Python backend error:', errorData);
      
      return NextResponse.json(
        { 
          error: 'Crawler service unavailable',
          message: `无法连接到爬虫服务。请确保Python后端服务正在运行。`,
          details: errorData
        },
        { status: 503 }
      );
    }

    const data = await response.json();
    
    return NextResponse.json({
      success: true,
      results: data.results || [],
      total: data.total || 0,
      message: data.message || `Successfully crawled ${data.results?.length || 0} ${type}s`
    });

  } catch (error) {
    console.error('Web crawler API error:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: '爬虫服务出现错误，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { 
      message: 'Web Crawler API',
      version: '1.0.0',
      endpoints: {
        crawl: 'POST /api/web-crawler/crawl'
      },
      supportedTypes: ['image', 'book', 'interview']
    },
    { status: 200 }
  );
}