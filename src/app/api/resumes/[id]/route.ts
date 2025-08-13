import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/resumes/[id] - 获取特定简历
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const resumeId = parseInt(params.id);

    const resume = await prisma.resume.findUnique({
      where: {
        id: resumeId
      }
    });

    if (!resume) {
      return NextResponse.json({ error: '简历不存在' }, { status: 404 });
    }

    // 解析JSON字段
    const parsedResume = {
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
    };

    return NextResponse.json(parsedResume);
  } catch (error) {
    console.error('获取简历失败:', error);
    return NextResponse.json({ error: '获取简历失败' }, { status: 500 });
  }
}

// PUT /api/resumes/[id] - 更新简历
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const resumeId = parseInt(params.id);
    const body = await request.json();
    
    const {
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
      isDefault
    } = body;

    // 检查简历是否存在
    const existingResume = await prisma.resume.findUnique({
      where: { id: resumeId }
    });

    if (!existingResume) {
      return NextResponse.json({ error: '简历不存在' }, { status: 404 });
    }

    // 如果设置为默认简历，先取消其他简历的默认状态
    if (isDefault) {
      await prisma.resume.updateMany({
        where: {
          userId: existingResume.userId,
          isDefault: true,
          id: { not: resumeId }
        },
        data: {
          isDefault: false
        }
      });
    }

    const updatedResume = await prisma.resume.update({
      where: {
        id: resumeId
      },
      data: {
        title,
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
        personalAdvantage,
        isDefault: isDefault !== undefined ? isDefault : existingResume.isDefault
      }
    });

    return NextResponse.json({ 
      message: '简历更新成功', 
      resumeId: updatedResume.id 
    });
  } catch (error) {
    console.error('更新简历失败:', error);
    return NextResponse.json({ error: '更新简历失败' }, { status: 500 });
  }
}

// DELETE /api/resumes/[id] - 删除简历
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const resumeId = parseInt(params.id);

    const deletedResume = await prisma.resume.delete({
      where: {
        id: resumeId
      }
    });

    return NextResponse.json({ 
      message: '简历删除成功', 
      resumeId: deletedResume.id 
    });
  } catch (error) {
    console.error('删除简历失败:', error);
    return NextResponse.json({ error: '删除简历失败' }, { status: 500 });
  }
}