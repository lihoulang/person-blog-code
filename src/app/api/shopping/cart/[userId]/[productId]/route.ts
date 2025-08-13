import { NextRequest, NextResponse } from 'next/server';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { userId: string, productId: string } }
) {
  try {
    const { userId, productId } = params;

    // 调用后端API
    const response = await fetch(`http://localhost:8001/api/cart/${userId}/${productId}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { success: false, message: errorData.message || '删除商品失败' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error: any) {
    console.error('Remove from cart API error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: '内部服务器错误'
      },
      { status: 500 }
    );
  }
}