const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    // 创建测试用户
    const users = await Promise.all([
      prisma.user.create({
        data: {
          email: 'user1@test.com',
          name: '小明',
          password: 'hashedpassword1',
          avatar: '👨‍💼'
        }
      }),
      prisma.user.create({
        data: {
          email: 'user2@test.com',
          name: '小美',
          password: 'hashedpassword2',
          avatar: '👩‍💼'
        }
      }),
      prisma.user.create({
        data: {
          email: 'user3@test.com',
          name: '阳光男孩',
          password: 'hashedpassword3',
          avatar: '👨‍💻'
        }
      }),
      prisma.user.create({
        data: {
          email: 'user4@test.com',
          name: '文艺青年',
          password: 'hashedpassword4',
          avatar: '👩‍🎨'
        }
      })
    ]);

    console.log('Created users:', users);

    // 为每个用户创建Soul档案
    const soulProfiles = await Promise.all(users.map((user, index) => {
      const profileData = [
        {
          age: 26,
          bio: '程序员一枚，喜欢运动和音乐 🎵',
          location: '北京',
          interests: JSON.stringify(['编程', '音乐', '健身', '电影'])
        },
        {
          age: 25,
          bio: '喜欢旅行，热爱生活，寻找志同道合的伙伴 ✨',
          location: '上海',
          interests: JSON.stringify(['旅行', '摄影', '美食', '读书'])
        },
        {
          age: 28,
          bio: '程序员一枚，喜欢运动和音乐，期待遇见你 🎵',
          location: '广州',
          interests: JSON.stringify(['编程', '音乐', '健身', '电影'])
        },
        {
          age: 23,
          bio: '热爱艺术和文学，寻找心灵相通的人 📚',
          location: '深圳',
          interests: JSON.stringify(['绘画', '写作', '咖啡', '电影'])
        }
      ][index];

      return prisma.soulProfile.create({
        data: {
          userId: user.id,
          ...profileData,
          photos: JSON.stringify(['📸', '🌸', '🌅'])
        }
      });
    }));

    console.log('Created soul profiles:', soulProfiles);

    // 创建一些点赞记录
    await prisma.soulLike.create({
      data: {
        likerId: users[0].id,
        likedId: users[1].id,
        isLike: true
      }
    });

    await prisma.soulLike.create({
      data: {
        likerId: users[1].id,
        likedId: users[0].id,
        isLike: true
      }
    });

    console.log('Created test data successfully!');

  } catch (error) {
    console.error('Error creating test data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();