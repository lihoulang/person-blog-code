const { PrismaClient } = require('@prisma/client');

async function testInterviewAPI() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔍 测试面试题爬虫API...');
    
    // 测试数据库连接
    await prisma.$connect();
    console.log('✅ 数据库连接成功');
    
    // 检查表是否存在
    const tableCount = await prisma.interviewQuestion.count();
    console.log(`✅ InterviewQuestion表存在，当前记录数: ${tableCount}`);
    
    // 模拟插入一条面试题记录
    console.log('📝 测试插入面试题记录...');
    
    const testQuestion = {
      title: '测试面试题',
      category: '前端开发',
      level: 'entry',
      type: 'technical',
      company: '测试公司',
      question: '这是一个测试问题',
      answer: '这是一个测试答案',
      tips: JSON.stringify(['测试提示1', '测试提示2']),
      relatedQuestions: JSON.stringify(['相关问题1', '相关问题2']),
      tags: JSON.stringify(['测试', '面试', '前端']),
      frequency: 50,
      likes: 10,
      difficulty: 3,
      sourceUrl: 'https://test.com/interview/1',
    };
    
    const insertedQuestion = await prisma.interviewQuestion.create({
      data: testQuestion
    });
    
    console.log('✅ 面试题插入成功，ID:', insertedQuestion.id);
    
    // 创建爬虫任务记录
    console.log('📝 测试创建爬虫任务记录...');
    
    const crawlerTask = await prisma.crawlerTask.create({
      data: {
        type: 'interview',
        status: 'completed',
        keywords: 'JavaScript React',
        totalCount: 1,
        successCount: 1,
        failedCount: 0,
      },
    });
    
    console.log('✅ 爬虫任务记录创建成功，ID:', crawlerTask.id);
    
    // 查询验证
    const allQuestions = await prisma.interviewQuestion.findMany();
    console.log(`✅ 查询结果：数据库中共有 ${allQuestions.length} 条面试题记录`);
    
    // 清理测试数据
    await prisma.interviewQuestion.delete({
      where: { id: insertedQuestion.id }
    });
    
    await prisma.crawlerTask.delete({
      where: { id: crawlerTask.id }
    });
    
    console.log('✅ 测试数据清理完成');
    console.log('🎉 面试题API数据库操作测试全部通过！');
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
    console.error('错误详情:', error.message);
    if (error.code) {
      console.error('错误代码:', error.code);
    }
  } finally {
    await prisma.$disconnect();
  }
}

testInterviewAPI();