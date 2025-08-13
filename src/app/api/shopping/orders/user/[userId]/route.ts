import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const { userId } = params;

    // 调用后端API
    const response = await fetch(`http://localhost:8001/api/orders/user/${userId}`);

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { success: false, message: errorData.message || '获取订单失败' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error: any) {
    console.error('Get user orders API error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: '内部服务器错误'
      },
      { status: 500 }
    );
  }
}