const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testCreateQuestion() {
  try {
    console.log('测试创建面试题目...');
    
    const newQuestion = await prisma.interviewQuestion.create({
      data: {
        title: '测试题目',
        category: '前端开发',
        level: 'intermediate',
        type: 'technical',
        company: '测试公司',
        question: '这是一个测试问题',
        answer: '这是测试答案',
        tips: JSON.stringify(['提示1', '提示2']),
        relatedQuestions: JSON.stringify(['相关问题1']),
        tags: JSON.stringify(['测试', '前端']),
        frequency: 50,
        likes: 0,
        difficulty: 3
      }
    });

    console.log('✅ 创建成功！题目ID:', newQuestion.id);
    console.log('题目详情:', {
      id: newQuestion.id,
      title: newQuestion.title,
      category: newQuestion.category,
      company: newQuestion.company
    });

    // 验证是否能读取
    const foundQuestion = await prisma.interviewQuestion.findUnique({
      where: { id: newQuestion.id }
    });

    if (foundQuestion) {
      console.log('✅ 验证成功！能够读取创建的题目');
    } else {
      console.log('❌ 验证失败！无法读取创建的题目');
    }

    return newQuestion;
    
  } catch (error) {
    console.error('❌ 创建失败:', error.message);
    throw error;
  }
}

async function main() {
  try {
    await testCreateQuestion();
    console.log('\n🎉 所有测试通过！');
  } catch (error) {
    console.error('\n💥 测试失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();