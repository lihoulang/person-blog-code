const { PrismaClient } = require('@prisma/client');

async function checkDB() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔍 检查数据库状态...');
    
    // 检查连接
    await prisma.$connect();
    console.log('✅ 数据库连接成功');
    
    // 检查表是否存在
    try {
      const count = await prisma.interviewQuestion.count();
      console.log(`✅ InterviewQuestion表存在，当前记录数: ${count}`);
      
      // 查看表结构
      const firstRecord = await prisma.interviewQuestion.findFirst();
      console.log('📋 表结构检查完成');
      
    } catch (error) {
      console.log('❌ InterviewQuestion表问题:', error.message);
    }
    
    try {
      const taskCount = await prisma.crawlerTask.count();
      console.log(`✅ CrawlerTask表存在，当前记录数: ${taskCount}`);
    } catch (error) {
      console.log('❌ CrawlerTask表问题:', error.message);
    }
    
  } catch (error) {
    console.error('❌ 数据库检查失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkDB();