import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/resumes - 获取用户的所有简历
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: '用户ID必填' }, { status: 400 });
    }

    const resumes = await prisma.resume.findMany({
      where: {
        userId: parseInt(userId)
      },
      orderBy: [
        { isDefault: 'desc' },
        { updatedAt: 'desc' }
      ]
    });

    // 解析JSON字段
    const parsedResumes = resumes.map(resume => ({
      ...resume,
      personalInfo: JSON.parse(resume.personalInfo),
      jobIntention: JSON.parse(resume.jobIntention),
      education: JSON.parse(resume.education),
      workExperience: JSON.parse(resume.workExperience),
      internshipExp: JSON.parse(resume.internshipExp),
      campusExp: JSON.parse(resume.campusExp),
      certificates: JSON.parse(resume.certificates),
      skills: JSON.parse(resume.skills),
      honors: JSON.parse(resume.honors),
      portfolios: JSON.parse(resume.portfolios),
      projects: JSON.parse(resume.projects)
    }));

    return NextResponse.json(parsedResumes);
  } catch (error) {
    console.error('获取简历失败:', error);
    return NextResponse.json({ error: '获取简历失败' }, { status: 500 });
  }
}

// POST /api/resumes - 创建新简历
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      title,
      personalInfo,
      jobIntention,
      education,
      workExperience,
      internshipExp,
      campusExp,
      certificates,
      skills,
      honors,
      portfolios,
      projects,
      personalAdvantage,
      isDefault = false
    } = body;

    if (!userId) {
      return NextResponse.json({ error: '用户ID必填' }, { status: 400 });
    }

    // 如果设置为默认简历，先取消其他简历的默认状态
    if (isDefault) {
      await prisma.resume.updateMany({
        where: {
          userId: parseInt(userId),
          isDefault: true
        },
        data: {
          isDefault: false
        }
      });
    }

    const resume = await prisma.resume.create({
      data: {
        userId: parseInt(userId),
        title: title || '我的简历',
        personalInfo: JSON.stringify(personalInfo || {}),
        jobIntention: JSON.stringify(jobIntention || {}),
        education: JSON.stringify(education || []),
        workExperience: JSON.stringify(workExperience || []),
        internshipExp: JSON.stringify(internshipExp || []),
        campusExp: JSON.stringify(campusExp || []),
        certificates: JSON.stringify(certificates || []),
        skills: JSON.stringify(skills || []),
        honors: JSON.stringify(honors || []),
        portfolios: JSON.stringify(portfolios || []),
        projects: JSON.stringify(projects || []),
        personalAdvantage: personalAdvantage || null,
        isDefault
      }
    });

    return NextResponse.json({ 
      message: '简历保存成功', 
      resumeId: resume.id 
    });
  } catch (error) {
    console.error('保存简历失败:', error);
    return NextResponse.json({ error: '保存简历失败' }, { status: 500 });
  }
}