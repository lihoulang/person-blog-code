import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // 验证请求参数
    const {
      user_id,
      product_id,
      product_type,
      title,
      price,
      quantity = 1,
      image_url,
      author,
      format
    } = body;

    if (!user_id || !product_id || !title || !price) {
      return NextResponse.json(
        { success: false, message: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 调用后端API
    const response = await fetch('http://localhost:8001/api/cart/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id,
        product_id,
        product_type,
        title,
        price,
        quantity,
        image_url,
        author,
        format
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { success: false, message: errorData.message || '添加到购物车失败' },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      success: data.success,
      message: data.message,
      cart_count: data.cart_count,
      total_items: data.total_items
    });

  } catch (error: any) {
    console.error('Shopping cart add API error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: '内部服务器错误'
      },
      { status: 500 }
    );
  }
}