import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { keywords, category, price_range, sort_by, max_results } = body;

    // 验证请求参数
    if (!keywords && !category) {
      return NextResponse.json(
        { error: 'Keywords or category must be provided' },
        { status: 400 }
      );
    }

    // 调用Python后端拼多多爬虫服务
    const pythonBackendUrl = process.env.PYTHON_BACKEND_URL || 'http://localhost:8001';
    
    const response = await fetch(`${pythonBackendUrl}/api/pinduoduo-crawler/crawl`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        keywords,
        category,
        price_range,
        sort_by,
        max_results: max_results || 20,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Python backend error:', errorData);
      
      return NextResponse.json(
        { 
          error: 'Crawler service unavailable',
          message: `无法连接到拼多多爬虫服务。请确保Python后端服务正在运行。`,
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
      message: data.message || `Successfully crawled ${data.results?.length || 0} products`
    });

  } catch (error) {
    console.error('Pinduoduo crawler API error:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: '拼多多爬虫服务出现错误，请稍后重试。',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { 
      message: 'Pinduoduo Crawler API',
      version: '1.0.0',
      endpoints: {
        crawl: 'POST /api/pinduoduo-crawler/crawl'
      },
      supportedFeatures: ['keyword_search', 'category_filter', 'price_range', 'sorting']
    },
    { status: 200 }
  );
}