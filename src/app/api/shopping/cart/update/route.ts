import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { user_id, product_id, quantity } = body;

    if (!user_id || !product_id || quantity === undefined) {
      return NextResponse.json(
        { success: false, message: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 调用后端API
    const response = await fetch('http://localhost:8001/api/cart/update', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user_id, product_id, quantity }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { success: false, message: errorData.message || '更新购物车失败' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error: any) {
    console.error('Update cart API error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: '内部服务器错误'
      },
      { status: 500 }
    );
  }
}