import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // 验证请求参数
    const {
      keywords = '',
      category = 'all',
      price_range = null,
      year = 'all',
      difficulty = 'all',
      sort_by = 'sales',
      max_results = 20
    } = body;

    // 调用后端API
    const response = await fetch('http://localhost:8001/api/math-solutions-shop/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        keywords,
        category,
        price_range,
        year,
        difficulty,
        sort_by,
        max_results
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: errorData.message || '搜索失败' },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      success: data.success,
      results: data.results || [],
      total: data.total || 0,
      message: data.message || '搜索完成'
    });

  } catch (error: any) {
    console.error('Math solutions search API error:', error);
    return NextResponse.json(
      { 
        error: '内部服务器错误',
        message: error.message || '未知错误'
      },
      { status: 500 }
    );
  }
}