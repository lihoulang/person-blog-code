const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('测试数据库连接...');
    
    // 尝试创建一个测试用户
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        name: '测试用户',
        password: 'hashedpassword'
      }
    });
    
    console.log('数据库连接成功！创建用户:', user);
    
    // 删除测试用户
    await prisma.user.delete({
      where: { id: user.id }
    });
    
    console.log('测试完成，数据库工作正常');
    
  } catch (error) {
    console.error('数据库错误:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();