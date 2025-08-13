'use client';

import { useState, useRef, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '@/context/AuthContext';

// 51job 简历标准数据结构

// 个人基本信息（必填）
interface PersonalInfo {
  name: string; // 必填
  englishName?: string;
  gender: string; // 必填
  birthDate: string; // 必填
  age?: number; // 自动计算年龄
  workYears?: number; // 工作年限
  phone: string; // 必填
  residenceCity: string; // 必填 - 居住地
  email?: string; // 选填
  avatar?: string; // 选填
  politicalStatus?: string; // 选填 - 政治面貌
  videoIntro?: string; // 选填 - 视频介绍
}

// 求职意向（必填）
interface JobIntention {
  expectedLocations: string[]; // 必填 - 期望工作地点
  expectedPositions: string[]; // 必填 - 期望职能
  expectedSalary?: string; // 选填
  jobType?: string; // 选填 - 工作性质（全职/兼职/实习）
  arrivalTime?: string; // 选填 - 到岗时间
  currentStatus?: string; // 当前状态（目前正在寻找工作等）
}

// 教育经历（必填）
interface Education {
  id: string;
  degree: string; // 必填 - 学历
  school: string; // 必填（高中及以下时为选填）
  startDate: string; // 必填 - 在校时间
  endDate: string; // 必填
  major: string; // 必填 - 专业
  isFullTime: boolean; // 必填 - 是否全日制
  isOverseasStudy: boolean; // 必填 - 是否留学经历
  majorDescription?: string; // 选填 - 专业描述
  gpa?: string; // 选填
}

// 工作经验
interface WorkExperience {
  id: string;
  company: string;
  companyLogo?: string; // 公司Logo
  companyScale?: string; // 公司规模
  companyIndustry?: string; // 公司行业
  position: string;
  jobFunction: string; // 职能
  startDate: string;
  endDate: string;
  current: boolean;
  description: string[];
  achievements?: string[]; // 工作业绩
}

// 实习经历（必填）
interface InternshipExperience {
  id: string;
  company: string; // 必填
  startDate: string; // 必填 - 在职时间
  endDate: string; // 必填
  jobFunction: string; // 必填 - 职能
  position: string; // 必填 - 职位
  description: string; // 必填 - 工作描述
}

// 在校实践经历
interface CampusExperience {
  id: string;
  title: string; // 必填 - 职务名称
  startDate: string; // 必填 - 任职时间
  endDate: string; // 必填
  description?: string; // 选填 - 职务描述
}

// 资格能力证书
interface Certificate {
  id: string;
  name: string; // 必填 - 证书名称
  obtainDate: string; // 必填 - 获得时间
  level?: string; // 选填 - 等级
}

// 技能熟练度
interface Skill {
  id: string;
  name: string; // 必填 - 技能/语言
  proficiency: string; // 必填 - 熟练程度
  category: 'skill' | 'language';
}

// 校内荣誉
interface Honor {
  id: string;
  name: string; // 必填 - 获得奖项名称
  obtainDate: string; // 必填 - 获得时间
  level?: string; // 选填 - 奖项级别
}

// 个人作品
interface Portfolio {
  id: string;
  name: string; // 必填 - 作品名称
  uploadType: 'image' | 'link'; // 必填 - 上传方式
  content: string; // 作品图片URL或链接
  description?: string; // 选填 - 作品描述
}

// 项目经验（选填，作为补充）
interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  url?: string;
  startDate: string;
  endDate: string;
  role?: string; // 项目角色
}

export default function Resume51JobPage() {
  const [currentTab, setCurrentTab] = useState<'edit' | 'preview' | 'manage'>('edit');
  const [template, setTemplate] = useState('51job-standard');
  const printRef = useRef<HTMLDivElement>(null);
  const [birthDateInputType, setBirthDateInputType] = useState<'date' | 'text'>('date');
  
  // 认证和简历状态
  const { user, isLoading } = useAuth();
  const [savedResumes, setSavedResumes] = useState<any[]>([]);
  const [currentResumeId, setCurrentResumeId] = useState<number | null>(null);
  const [resumeTitle, setResumeTitle] = useState('我的简历');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingResumes, setIsLoadingResumes] = useState(false);

  // 51job 标准简历状态管理
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    name: '',
    englishName: '',
    gender: '',
    birthDate: '',
    age: undefined,
    workYears: undefined,
    phone: '',
    residenceCity: '',
    email: '',
    avatar: '',
    politicalStatus: '',
    videoIntro: ''
  });

  const [jobIntention, setJobIntention] = useState<JobIntention>({
    expectedLocations: [],
    expectedPositions: [],
    expectedSalary: '',
    jobType: '全职',
    arrivalTime: '随时',
    currentStatus: '目前正在寻找工作'
  });

  const [education, setEducation] = useState<Education[]>([]);
  const [workExperience, setWorkExperience] = useState<WorkExperience[]>([]);
  const [internshipExperience, setInternshipExperience] = useState<InternshipExperience[]>([]);
  const [campusExperience, setCampusExperience] = useState<CampusExperience[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [honors, setHonors] = useState<Honor[]>([]);
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [personalAdvantage, setPersonalAdvantage] = useState<string>(''); // 个人优势

  // 计算年龄的辅助函数
  const calculateAge = (birthDate: string): number => {
    if (!birthDate) return 0;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  // 计算工作年限的辅助函数
  const calculateWorkYears = (experiences: WorkExperience[]): number => {
    if (experiences.length === 0) return 0;
    
    let totalMonths = 0;
    experiences.forEach(exp => {
      if (exp.startDate && (exp.endDate || exp.current)) {
        const start = new Date(exp.startDate);
        const end = exp.current ? new Date() : new Date(exp.endDate);
        const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
        totalMonths += months;
      }
    });
    
    return Math.round(totalMonths / 12 * 10) / 10; // 保留一位小数
  };

  // 加载用户的所有简历
  const loadUserResumes = async () => {
    if (!user?.id) return;
    
    setIsLoadingResumes(true);
    try {
      const response = await fetch(`/api/resumes?userId=${user.id}`);
      if (response.ok) {
        const resumes = await response.json();
        setSavedResumes(resumes);
      }
    } catch (error) {
      console.error('加载简历失败:', error);
      toast.error('加载简历失败');
    } finally {
      setIsLoadingResumes(false);
    }
  };

  // 保存简历
  const saveResume = async (isNew = false) => {
    if (!user?.id) {
      toast.error('请先登录');
      return;
    }

    setIsSaving(true);
    try {
      const resumeData = {
        userId: user.id,
        title: resumeTitle,
        personalInfo,
        jobIntention,
        education,
        workExperience,
        internshipExp: internshipExperience,
        campusExp: campusExperience,
        certificates,
        skills,
        honors,
        portfolios,
        projects,
        personalAdvantage
      };

      let response;
      if (isNew || !currentResumeId) {
        // 创建新简历
        response = await fetch('/api/resumes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(resumeData)
        });
      } else {
        // 更新现有简历
        response = await fetch(`/api/resumes/${currentResumeId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(resumeData)
        });
      }

      if (response.ok) {
        const result = await response.json();
        if (isNew || !currentResumeId) {
          setCurrentResumeId(result.resumeId);
        }
        toast.success('简历保存成功');
        loadUserResumes(); // 重新加载简历列表
      } else {
        toast.error('保存失败');
      }
    } catch (error) {
      console.error('保存简历失败:', error);
      toast.error('保存简历失败');
    } finally {
      setIsSaving(false);
    }
  };

  // 加载特定简历
  const loadResume = async (resumeId: number) => {
    try {
      const response = await fetch(`/api/resumes/${resumeId}`);
      if (response.ok) {
        const resume = await response.json();
        
        // 更新所有状态
        setResumeTitle(resume.title);
        setPersonalInfo(resume.personalInfo);
        setJobIntention(resume.jobIntention);
        setEducation(resume.education);
        setWorkExperience(resume.workExperience);
        setInternshipExperience(resume.internshipExp);
        setCampusExperience(resume.campusExp);
        setCertificates(resume.certificates);
        setSkills(resume.skills);
        setHonors(resume.honors);
        setPortfolios(resume.portfolios);
        setProjects(resume.projects);
        setPersonalAdvantage(resume.personalAdvantage || '');
        setCurrentResumeId(resumeId);
        
        toast.success('简历加载成功');
      }
    } catch (error) {
      console.error('加载简历失败:', error);
      toast.error('加载简历失败');
    }
  };

  // 删除简历
  const deleteResume = async (resumeId: number) => {
    if (!confirm('确定要删除这份简历吗？')) return;

    try {
      const response = await fetch(`/api/resumes/${resumeId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        toast.success('简历删除成功');
        if (currentResumeId === resumeId) {
          setCurrentResumeId(null);
        }
        loadUserResumes();
      } else {
        toast.error('删除失败');
      }
    } catch (error) {
      console.error('删除简历失败:', error);
      toast.error('删除简历失败');
    }
  };

  // 组件加载时获取用户简历
  useEffect(() => {
    if (user && !isLoading) {
      loadUserResumes();
    }
  }, [user, isLoading]);

  // 51job 标准简历项目添加函数
  const addEducation = () => {
    const newEdu: Education = {
      id: Date.now().toString(),
      degree: '',
      school: '',
      startDate: '',
      endDate: '',
      major: '',
      isFullTime: true,
      isOverseasStudy: false,
      majorDescription: '',
      gpa: ''
    };
    setEducation([...education, newEdu]);
  };

  const addWorkExperience = () => {
    const newExp: WorkExperience = {
      id: Date.now().toString(),
      company: '',
      companyLogo: '',
      companyScale: '',
      companyIndustry: '',
      position: '',
      jobFunction: '',
      startDate: '',
      endDate: '',
      current: false,
      description: [''],
      achievements: ['']
    };
    setWorkExperience([...workExperience, newExp]);
  };

  const addInternshipExperience = () => {
    const newIntern: InternshipExperience = {
      id: Date.now().toString(),
      company: '',
      startDate: '',
      endDate: '',
      jobFunction: '',
      position: '',
      description: ''
    };
    setInternshipExperience([...internshipExperience, newIntern]);
  };

  const addCampusExperience = () => {
    const newCampus: CampusExperience = {
      id: Date.now().toString(),
      title: '',
      startDate: '',
      endDate: '',
      description: ''
    };
    setCampusExperience([...campusExperience, newCampus]);
  };

  const addCertificate = () => {
    const newCert: Certificate = {
      id: Date.now().toString(),
      name: '',
      obtainDate: '',
      level: ''
    };
    setCertificates([...certificates, newCert]);
  };

  const addSkill = () => {
    const newSkill: Skill = {
      id: Date.now().toString(),
      name: '',
      proficiency: '熟练',
      category: 'skill'
    };
    setSkills([...skills, newSkill]);
  };

  const addHonor = () => {
    const newHonor: Honor = {
      id: Date.now().toString(),
      name: '',
      obtainDate: '',
      level: ''
    };
    setHonors([...honors, newHonor]);
  };

  const addPortfolio = () => {
    const newPortfolio: Portfolio = {
      id: Date.now().toString(),
      name: '',
      uploadType: 'image',
      content: '',
      description: ''
    };
    setPortfolios([...portfolios, newPortfolio]);
  };

  const addProject = () => {
    const newProject: Project = {
      id: Date.now().toString(),
      name: '',
      description: '',
      technologies: [],
      url: '',
      startDate: '',
      endDate: '',
      role: ''
    };
    setProjects([...projects, newProject]);
  };

  const handlePrint = () => {
    if (printRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>51job标准简历 - ${personalInfo.name}</title>
              <style>
                body { font-family: "Microsoft YaHei", sans-serif; margin: 0; padding: 20px; }
                .resume-container { max-width: 800px; margin: 0 auto; }
                .section { margin-bottom: 20px; }
                .section h2 { color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 5px; }
                .required { color: #dc2626; }
                .work-item, .edu-item, .project-item { margin-bottom: 15px; }
                .skills-list { display: flex; flex-wrap: wrap; gap: 10px; }
                .skill-tag { background: #e5e7eb; padding: 5px 10px; border-radius: 15px; }
                @media print { 
                  body { margin: 0; } 
                  .no-print { display: none; }
                }
              </style>
            </head>
            <body>
              ${printRef.current.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  const exportJSON = () => {
    const resumeData = {
      personalInfo,
      jobIntention,
      education,
      workExperience,
      internshipExperience,
      campusExperience,
      certificates,
      skills,
      honors,
      portfolios,
      projects,
      personalAdvantage
    };
    
    const dataStr = JSON.stringify(resumeData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `51job-resume-${personalInfo.name || 'data'}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('51job标准简历数据已导出！');
  };

  // 简历完整度检查
  const getResumeCompleteness = () => {
    let completed = 0;
    let total = 0;
    
    // 个人基本信息必填项
    total += 5;
    if (personalInfo.name) completed++;
    if (personalInfo.gender) completed++;
    if (personalInfo.birthDate) completed++;
    if (personalInfo.phone) completed++;
    if (personalInfo.residenceCity) completed++;
    
    // 求职意向必填项
    total += 2;
    if (jobIntention.expectedLocations.length > 0) completed++;
    if (jobIntention.expectedPositions.length > 0) completed++;
    
    // 教育经历必填项
    total += 1;
    if (education.length > 0) completed++;
    
    // 实习经历必填项（对学生简历）
    if (workExperience.length === 0) {
      total += 1;
      if (internshipExperience.length > 0) completed++;
    }
    
    return Math.round((completed / total) * 100);
  };

  const ResumePreview = () => (
    <div ref={printRef} className="resume-container bg-white border border-gray-300" style={{width: '1002px', margin: '0 auto', fontFamily: 'Microsoft YaHei, sans-serif', fontSize: '14px'}}>
      {/* 个人信息头部 - 深蓝色背景 */}
      <div className="bg-gray-700 text-white" style={{backgroundColor: '#3f4160'}}>
        <div className="flex">
          {/* 左侧头像 */}
          <div className="flex items-center justify-center" style={{width: '185px', height: '154px', backgroundColor: '#3f4160'}}>
            <img 
              src={personalInfo.avatar || "https://img01.51jobcdn.com/im/2021/avatar/male/avatar_toc_male10.png"}
              alt="头像"
              className="block"
              style={{width: '85px', height: '104px'}}
            />
          </div>
          {/* 右侧个人信息 */}
          <div className="flex-1 p-6">
            <div className="text-white">
              <div className="text-2xl font-normal mb-4" style={{paddingBottom: '18px'}}>
                {personalInfo.name || '请填写姓名'}
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center text-white">
                  <img src="https://img01.51jobcdn.com/im/2016/resume/y4.png" width="20" height="20" className="mr-2" />
                  <span>{personalInfo.gender || '性别'}</span>
                  <span className="mx-2 text-gray-300">|</span>
                  <span>{personalInfo.birthDate ? `${calculateAge(personalInfo.birthDate)} 岁 (${personalInfo.birthDate.substring(0,7).replace('-','/')})` : '年龄'}</span>
                  <span className="mx-2 text-gray-300">|</span>
                  <span>{personalInfo.workYears || calculateWorkYears(workExperience) || 0}年工作经验</span>
                  {personalInfo.politicalStatus && (
                    <>
                      <span className="mx-2 text-gray-300">|</span>
                      <span>{personalInfo.politicalStatus}</span>
                    </>
                  )}
                  <span className="mx-2 text-gray-300">|</span>
                  <span>现居住于{personalInfo.residenceCity || '居住地'}</span>
                </div>
                <div className="flex items-center space-x-8 mt-4">
                  <div className="flex items-center">
                    <img src="https://img01.51jobcdn.com/im/2016/resume/y2.png" width="20" height="20" className="mr-2" />
                    <span>{personalInfo.phone || '手机号码'}</span>
                  </div>
                  <div className="flex items-center">
                    <img src="https://img01.51jobcdn.com/im/2016/resume/y3.png" width="20" height="20" className="mr-2" />
                    <span>{personalInfo.email || 'email@example.com'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 求职意向 */}
      {(jobIntention.expectedLocations.length > 0 || jobIntention.expectedPositions.length > 0) && (
        <div className="border-t-2 border-gray-200" style={{backgroundColor: '#ffffff'}}>
          <div className="h-12 flex items-center px-12 text-gray-600" style={{backgroundColor: '#fafafa', height: '54px', fontSize: '16px', fontWeight: 'bold', color: '#818ba3'}}>
            求职意向
          </div>
          <div className="px-12 py-4" style={{padding: '0 50px 15px'}}>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2" style={{lineHeight: '28px', color: '#333333'}}>
              {jobIntention.expectedPositions.length > 0 && (
                <div className="flex">
                  <span className="text-gray-600 w-20">期望职位：</span>
                  <span>{jobIntention.expectedPositions.join('、')}</span>
                </div>
              )}
              {jobIntention.expectedLocations.length > 0 && (
                <div className="flex">
                  <span className="text-gray-600 w-20">工作地区：</span>
                  <span>{jobIntention.expectedLocations.join('、')}</span>
                </div>
              )}
              {jobIntention.expectedSalary && (
                <div className="flex">
                  <span className="text-gray-600 w-20">期望薪资：</span>
                  <span>{jobIntention.expectedSalary}</span>
                </div>
              )}
              <div className="flex">
                <span className="text-gray-600 w-20">工作性质：</span>
                <span>{jobIntention.jobType}</span>
              </div>
              {jobIntention.currentStatus && (
                <div className="flex">
                  <span className="text-gray-600 w-20">求职状态：</span>
                  <span>{jobIntention.currentStatus}</span>
                </div>
              )}
              <div className="flex">
                <span className="text-gray-600 w-20">到岗时间：</span>
                <span>{jobIntention.arrivalTime}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 教育背景 */}
      {education.length > 0 && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">
            教育背景 <span className="text-red-600 text-xs">（必填）</span>
          </h2>
          {education.map(edu => (
            <div key={edu.id} className="edu-item mb-3 border-l-4 border-blue-200 pl-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">{edu.school}</h3>
                  <p className="text-gray-600">{edu.degree} • {edu.major}</p>
                  <div className="text-sm text-gray-500 mt-1">
                    {edu.isFullTime ? '全日制' : '非全日制'} • {edu.isOverseasStudy ? '留学经历' : '国内'}
                    {edu.gpa && <span> • GPA: {edu.gpa}</span>}
                  </div>
                  {edu.majorDescription && (
                    <p className="text-sm text-gray-600 mt-1">{edu.majorDescription}</p>
                  )}
                </div>
                <span className="text-sm text-gray-500">
                  {edu.startDate} - {edu.endDate}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 工作经验 */}
      {workExperience.length > 0 && (
        <div className="border-t-2 border-gray-200" style={{backgroundColor: '#ffffff'}}>
          <div className="h-12 flex items-center px-12 text-gray-600" style={{backgroundColor: '#fafafa', height: '54px', fontSize: '16px', fontWeight: 'bold', color: '#818ba3'}}>
            工作经验
          </div>
          <div className="px-0 py-0">
            {workExperience.map((exp, index) => (
              <div key={exp.id} className={`px-12 py-4 ${index > 0 ? 'border-t border-dashed border-gray-300' : ''}`} style={{padding: '15px 20px'}}>
                <div className="flex items-start gap-4">
                  {/* 公司Logo */}
                  <div className="flex-shrink-0" style={{width: '52px', height: '52px'}}>
                    <div className="w-12 h-12 bg-gray-100 border border-gray-300 rounded-lg flex items-center justify-center overflow-hidden">
                      {exp.companyLogo ? (
                        <img src={exp.companyLogo} alt="公司Logo" className="max-w-full max-h-full" />
                      ) : (
                        <img src="https://img04.51jobcdn.com/im/mkt/app/51job_phone/app/homelogo/home_logo_default.png" alt="默认Logo" width="48" height="48" />
                      )}
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <div>
                        <div className="font-bold text-gray-900 text-sm">
                          {exp.company}
                          {exp.companyScale && (
                            <span className="text-gray-500 font-normal ml-2">（{exp.companyScale}）</span>
                          )}
                        </div>
                        <div className="text-sm text-gray-700 mt-1">{exp.position}</div>
                      </div>
                      <div className="text-sm text-gray-500 text-right" style={{width: '120px'}}>
                        {exp.startDate}-{exp.current ? '至今' : exp.endDate}
                      </div>
                    </div>
                    
                    {/* 公司信息 */}
                    {(exp.companyIndustry || exp.companyScale) && (
                      <div className="text-sm text-gray-600 mb-2">
                        {exp.companyIndustry}
                        {exp.companyScale && exp.companyIndustry && <span className="mx-1">|</span>}
                        {exp.companyScale && !exp.companyIndustry && exp.companyScale}
                      </div>
                    )}
                    
                    {/* 工作描述 */}
                    <div className="mt-2">
                      <div className="flex">
                        <span className="text-gray-600 text-sm w-20 flex-shrink-0">工作描述：</span>
                        <div className="flex-1 text-sm text-gray-700" style={{lineHeight: '28px'}}>
                          {exp.description.join('；') || '暂无描述'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 实习经历 */}
      {internshipExperience.length > 0 && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">
            实习经历 <span className="text-red-600 text-xs">（学生简历必填）</span>
          </h2>
          {internshipExperience.map(intern => (
            <div key={intern.id} className="work-item mb-4 border-l-4 border-yellow-200 pl-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900">{intern.position}</h3>
                  <p className="text-gray-600">{intern.company} • {intern.jobFunction}</p>
                </div>
                <span className="text-sm text-gray-500">
                  {intern.startDate} - {intern.endDate}
                </span>
              </div>
              <p className="text-sm text-gray-700">{intern.description}</p>
            </div>
          ))}
        </div>
      )}

      {/* 在校实践经历 */}
      {campusExperience.length > 0 && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">在校实践经历</h2>
          {campusExperience.map(campus => (
            <div key={campus.id} className="work-item mb-3 border-l-4 border-purple-200 pl-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">{campus.title}</h3>
                  {campus.description && <p className="text-sm text-gray-700">{campus.description}</p>}
                </div>
                <span className="text-sm text-gray-500">
                  {campus.startDate} - {campus.endDate}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 资格能力证书 */}
      {certificates.length > 0 && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">资格能力证书</h2>
          <div className="grid grid-cols-2 gap-4">
            {certificates.map(cert => (
              <div key={cert.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <div>
                  <span className="font-medium">{cert.name}</span>
                  {cert.level && <span className="text-sm text-gray-600 ml-2">({cert.level})</span>}
                </div>
                <span className="text-sm text-gray-500">{cert.obtainDate}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 技能熟练度 */}
      {skills.length > 0 && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">专业技能</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-2">技能</h4>
              {skills.filter(s => s.category === 'skill').map(skill => (
                <div key={skill.id} className="flex justify-between items-center mb-1">
                  <span>{skill.name}</span>
                  <span className="text-sm text-blue-600">{skill.proficiency}</span>
                </div>
              ))}
            </div>
            <div>
              <h4 className="font-medium mb-2">语言能力</h4>
              {skills.filter(s => s.category === 'language').map(skill => (
                <div key={skill.id} className="flex justify-between items-center mb-1">
                  <span>{skill.name}</span>
                  <span className="text-sm text-blue-600">{skill.proficiency}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 校内荣誉 */}
      {honors.length > 0 && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">校内荣誉</h2>
          <div className="space-y-2">
            {honors.map(honor => (
              <div key={honor.id} className="flex justify-between items-center">
                <div>
                  <span className="font-medium">{honor.name}</span>
                  {honor.level && <span className="text-sm text-gray-600 ml-2">({honor.level})</span>}
                </div>
                <span className="text-sm text-gray-500">{honor.obtainDate}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 个人作品 */}
      {portfolios.length > 0 && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">个人作品</h2>
          <div className="space-y-3">
            {portfolios.map(portfolio => (
              <div key={portfolio.id} className="border rounded p-3">
                <h4 className="font-medium">{portfolio.name}</h4>
                {portfolio.description && <p className="text-sm text-gray-600">{portfolio.description}</p>}
                <div className="mt-2">
                  {portfolio.uploadType === 'link' ? (
                    <a href={portfolio.content} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">
                      查看作品链接
                    </a>
                  ) : (
                    <span className="text-sm text-gray-500">作品图片已上传</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 项目经验 */}
      {projects.length > 0 && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">项目经验</h2>
          {projects.map(project => (
            <div key={project.id} className="project-item mb-4 border-l-4 border-purple-200 pl-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900">{project.name}</h3>
                  {project.role && <p className="text-gray-600">项目角色：{project.role}</p>}
                </div>
                <span className="text-sm text-gray-500">
                  {project.startDate} - {project.endDate}
                </span>
              </div>
              {project.description && (
                <p className="text-sm text-gray-700 mb-2">{project.description}</p>
              )}
              {project.technologies.length > 0 && (
                <div className="mb-2">
                  <span className="text-sm font-medium text-gray-800">技术栈：</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {project.technologies.map((tech, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {project.url && (
                <div className="mt-2">
                  <a 
                    href={project.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-blue-600 hover:underline text-sm"
                  >
                    🔗 查看项目
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 个人优势 */}
      {personalAdvantage && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">个人优势</h2>
          <p className="text-gray-700 leading-relaxed">{personalAdvantage}</p>
        </div>
      )}

      {/* 简历完整度提示 */}
      <div className="text-center mt-8 p-4 bg-blue-50 rounded-lg">
        <div className="text-sm text-gray-600">
          简历完整度：<span className={`font-bold ${getResumeCompleteness() >= 80 ? 'text-green-600' : getResumeCompleteness() >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
            {getResumeCompleteness()}%
          </span>
          <div className="mt-1 text-xs">
            {getResumeCompleteness() < 80 && '建议完善必填项以提高简历投递成功率'}
            {getResumeCompleteness() >= 80 && '简历信息完整，可以投递职位'}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {/* 页面标题 */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold mb-4">📄 51Job标准简历制作器</h1>
            <p className="text-xl opacity-90">
              完全按照前程无忧(51Job)官方简历格式制作，提高投递成功率
            </p>
            <div className="mt-4 text-sm opacity-80">
              💡 包含所有51Job必填项：个人基本信息、求职意向、教育背景、实习经历等
            </div>
          </div>
        </div>

        {/* 选项卡导航 */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex space-x-8">
              {[
                { key: 'edit', label: '编辑简历', icon: '✏️' },
                { key: 'preview', label: '预览简历', icon: '👁️' },
                ...(user ? [{ key: 'manage', label: '我的简历', icon: '📂' }] : [])
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setCurrentTab(tab.key as any)}
                  className={`py-4 px-2 border-b-2 font-medium text-sm ${
                    currentTab === tab.key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* 未登录提示 */}
          {!user && !isLoading && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center">
                <div className="text-yellow-600 text-lg mr-3">⚠️</div>
                <div>
                  <h4 className="font-medium text-yellow-800">提示：登录后可保存简历</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    当前您正在匿名使用简历制作器，数据不会保存。
                    <a href="/auth/login" className="underline hover:text-yellow-800 ml-1">立即登录</a>
                    或
                    <a href="/auth/register" className="underline hover:text-yellow-800 ml-1">注册账号</a>
                    以保存您的简历。
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 简历完整度提示 */}
          <div className="mb-6 p-4 bg-white rounded-lg shadow-sm border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">简历完整度</h3>
                <p className="text-sm text-gray-600">按照51Job标准，完整度达到80%以上可用于投递</p>
              </div>
              <div className="text-right">
                <div className={`text-2xl font-bold ${getResumeCompleteness() >= 80 ? 'text-green-600' : getResumeCompleteness() >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {getResumeCompleteness()}%
                </div>
                <div className="text-xs text-gray-500">
                  {getResumeCompleteness() < 60 ? '需要完善' : getResumeCompleteness() < 80 ? '基本完整' : '完整简历'}
                </div>
              </div>
            </div>
          </div>

          {/* 编辑模式 */}
          {currentTab === 'edit' && (
            <div className="max-w-4xl mx-auto">
              {/* 简历标题和保存操作 */}
              {user && (
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 mr-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">简历标题</label>
                      <input
                        type="text"
                        value={resumeTitle}
                        onChange={(e) => setResumeTitle(e.target.value)}
                        placeholder="请输入简历标题"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      {currentResumeId && (
                        <p className="text-xs text-gray-500 mt-1">
                          当前编辑：简历ID #{currentResumeId}
                        </p>
                      )}
                    </div>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => saveResume(false)}
                        disabled={isSaving}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {isSaving ? '保存中...' : (currentResumeId ? '更新简历' : '保存简历')}
                      </button>
                      <button
                        onClick={() => saveResume(true)}
                        disabled={isSaving}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {isSaving ? '保存中...' : '另存为新简历'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              {/* 编辑表单 */}
              <div className="space-y-6">
                {/* 个人基本信息（51job必填项） */}
                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
                  <div className="flex items-center mb-4">
                    <h3 className="text-lg font-semibold">个人基本信息</h3>
                    <span className="ml-2 px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">必填</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">姓名 *</label>
                      <input
                        type="text"
                        placeholder="请输入姓名"
                        value={personalInfo.name}
                        onChange={(e) => setPersonalInfo({...personalInfo, name: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">英文名</label>
                      <input
                        type="text"
                        placeholder="English Name（选填）"
                        value={personalInfo.englishName}
                        onChange={(e) => setPersonalInfo({...personalInfo, englishName: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">性别 *</label>
                      <select
                        value={personalInfo.gender}
                        onChange={(e) => setPersonalInfo({...personalInfo, gender: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="">请选择性别</option>
                        <option value="男">男</option>
                        <option value="女">女</option>
                      </select>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-sm font-medium text-gray-700">出生日期 *</label>
                        <button
                          type="button"
                          onClick={() => setBirthDateInputType(birthDateInputType === 'date' ? 'text' : 'date')}
                          className="text-xs text-blue-600 hover:text-blue-800 underline"
                        >
                          {birthDateInputType === 'date' ? '改为文本输入' : '改为日期选择'}
                        </button>
                      </div>
                      <input
                        type={birthDateInputType}
                        value={personalInfo.birthDate}
                        onChange={(e) => setPersonalInfo({...personalInfo, birthDate: e.target.value})}
                        placeholder={birthDateInputType === 'text' ? '如：1995-01-15 或 1995年1月15日' : ''}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">手机号码 *</label>
                      <input
                        type="tel"
                        placeholder="请输入手机号码"
                        value={personalInfo.phone}
                        onChange={(e) => setPersonalInfo({...personalInfo, phone: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">工作年限</label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="50"
                        placeholder="如：6（自动计算，可手动调整）"
                        value={personalInfo.workYears || calculateWorkYears(workExperience)}
                        onChange={(e) => setPersonalInfo({...personalInfo, workYears: Number(e.target.value)})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">居住地 *</label>
                      <input
                        type="text"
                        placeholder="如：上海市浦东新区"
                        value={personalInfo.residenceCity}
                        onChange={(e) => setPersonalInfo({...personalInfo, residenceCity: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">邮箱地址</label>
                      <input
                        type="email"
                        placeholder="example@email.com（选填）"
                        value={personalInfo.email}
                        onChange={(e) => setPersonalInfo({...personalInfo, email: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">政治面貌</label>
                      <select
                        value={personalInfo.politicalStatus}
                        onChange={(e) => setPersonalInfo({...personalInfo, politicalStatus: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">请选择政治面貌</option>
                        <option value="中共党员">中共党员</option>
                        <option value="中共预备党员">中共预备党员</option>
                        <option value="共青团员">共青团员</option>
                        <option value="民主党派">民主党派</option>
                        <option value="群众">群众</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 求职意向（51job必填项） */}
                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
                  <div className="flex items-center mb-4">
                    <h3 className="text-lg font-semibold">求职意向</h3>
                    <span className="ml-2 px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">必填</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">期望工作地点 *</label>
                      <input
                        type="text"
                        placeholder="多个城市用逗号分隔，如：上海,北京,深圳"
                        value={jobIntention.expectedLocations.join(', ')}
                        onChange={(e) => setJobIntention({
                          ...jobIntention, 
                          expectedLocations: e.target.value.split(', ').filter(l => l.trim())
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">期望职能 *</label>
                      <input
                        type="text"
                        placeholder="多个职能用逗号分隔，如：前端开发,全栈工程师"
                        value={jobIntention.expectedPositions.join(', ')}
                        onChange={(e) => setJobIntention({
                          ...jobIntention, 
                          expectedPositions: e.target.value.split(', ').filter(p => p.trim())
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">期望薪资</label>
                      <input
                        type="text"
                        placeholder="如：8000-12000元/月"
                        value={jobIntention.expectedSalary}
                        onChange={(e) => setJobIntention({...jobIntention, expectedSalary: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">工作性质</label>
                      <select
                        value={jobIntention.jobType}
                        onChange={(e) => setJobIntention({...jobIntention, jobType: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="全职">全职</option>
                        <option value="兼职">兼职</option>
                        <option value="实习">实习</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">到岗时间</label>
                      <select
                        value={jobIntention.arrivalTime}
                        onChange={(e) => setJobIntention({...jobIntention, arrivalTime: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="随时">随时</option>
                        <option value="1周内">1周内</option>
                        <option value="2周内">2周内</option>
                        <option value="1个月内">1个月内</option>
                        <option value="3个月内">3个月内</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">求职状态</label>
                      <select
                        value={jobIntention.currentStatus}
                        onChange={(e) => setJobIntention({...jobIntention, currentStatus: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="目前正在寻找工作">目前正在寻找工作</option>
                        <option value="我目前在职，正考虑换个新环境">我目前在职，正考虑换个新环境</option>
                        <option value="我目前在职，但马上可以到岗">我目前在职，但马上可以到岗</option>
                        <option value="观望有好机会再考虑">观望有好机会再考虑</option>
                        <option value="应届毕业生">应届毕业生</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 教育背景（51job必填项） */}
                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <h3 className="text-lg font-semibold">教育背景</h3>
                      <span className="ml-2 px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">必填</span>
                    </div>
                    <button
                      onClick={addEducation}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      添加教育
                    </button>
                  </div>
                  {education.map((edu, index) => (
                    <div key={edu.id} className="border border-gray-200 rounded-lg p-4 mb-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">学历 *</label>
                          <select
                            value={edu.degree}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[index].degree = e.target.value;
                              setEducation(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          >
                            <option value="">请选择学历</option>
                            <option value="博士">博士</option>
                            <option value="硕士">硕士</option>
                            <option value="本科">本科</option>
                            <option value="大专">大专</option>
                            <option value="高中">高中</option>
                            <option value="中专">中专</option>
                            <option value="初中">初中</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">学校名称 *</label>
                          <input
                            type="text"
                            placeholder="学校名称"
                            value={edu.school}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[index].school = e.target.value;
                              setEducation(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">专业 *</label>
                          <input
                            type="text"
                            placeholder="专业名称"
                            value={edu.major}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[index].major = e.target.value;
                              setEducation(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">GPA</label>
                          <input
                            type="text"
                            placeholder="如：3.8/4.0（选填）"
                            value={edu.gpa}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[index].gpa = e.target.value;
                              setEducation(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">入学时间 *</label>
                          <input
                            type="month"
                            value={edu.startDate}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[index].startDate = e.target.value;
                              setEducation(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">毕业时间 *</label>
                          <input
                            type="month"
                            value={edu.endDate}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[index].endDate = e.target.value;
                              setEducation(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={edu.isFullTime}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[index].isFullTime = e.target.checked;
                              setEducation(updated);
                            }}
                            className="mr-2"
                          />
                          全日制 *
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={edu.isOverseasStudy}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[index].isOverseasStudy = e.target.checked;
                              setEducation(updated);
                            }}
                            className="mr-2"
                          />
                          留学经历 *
                        </label>
                      </div>
                      <textarea
                        rows={3}
                        placeholder="专业描述（选填）"
                        value={edu.majorDescription}
                        onChange={(e) => {
                          const updated = [...education];
                          updated[index].majorDescription = e.target.value;
                          setEducation(updated);
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => {
                          const updated = education.filter((_, i) => i !== index);
                          setEducation(updated);
                        }}
                        className="mt-2 px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
                      >
                        删除
                      </button>
                    </div>
                  ))}
                </div>

                {/* 工作经验（选填） */}
                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <h3 className="text-lg font-semibold">工作经验</h3>
                      <span className="ml-2 px-2 py-1 bg-green-100 text-green-600 text-xs rounded-full">选填</span>
                    </div>
                    <button
                      onClick={addWorkExperience}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                    >
                      添加工作经验
                    </button>
                  </div>
                  {workExperience.map((exp, index) => (
                    <div key={exp.id} className="border border-gray-200 rounded-lg p-4 mb-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">公司名称</label>
                          <input
                            type="text"
                            placeholder="公司名称"
                            value={exp.company}
                            onChange={(e) => {
                              const updated = [...workExperience];
                              updated[index].company = e.target.value;
                              setWorkExperience(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">公司规模</label>
                          <select
                            value={exp.companyScale}
                            onChange={(e) => {
                              const updated = [...workExperience];
                              updated[index].companyScale = e.target.value;
                              setWorkExperience(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">请选择公司规模</option>
                            <option value="少于50人">少于50人</option>
                            <option value="50-150人">50-150人</option>
                            <option value="150-500人">150-500人</option>
                            <option value="500-1000人">500-1000人</option>
                            <option value="1000-5000人">1000-5000人</option>
                            <option value="5000-10000人">5000-10000人</option>
                            <option value="10000人以上">10000人以上</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">公司行业</label>
                          <input
                            type="text"
                            placeholder="如：互联网/电子商务、金融业、制造业等"
                            value={exp.companyIndustry}
                            onChange={(e) => {
                              const updated = [...workExperience];
                              updated[index].companyIndustry = e.target.value;
                              setWorkExperience(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">职位名称</label>
                          <input
                            type="text"
                            placeholder="职位名称"
                            value={exp.position}
                            onChange={(e) => {
                              const updated = [...workExperience];
                              updated[index].position = e.target.value;
                              setWorkExperience(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">职能分类</label>
                          <input
                            type="text"
                            placeholder="如：软件开发、产品经理、UI设计"
                            value={exp.jobFunction}
                            onChange={(e) => {
                              const updated = [...workExperience];
                              updated[index].jobFunction = e.target.value;
                              setWorkExperience(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">入职时间</label>
                          <input
                            type="month"
                            value={exp.startDate}
                            onChange={(e) => {
                              const updated = [...workExperience];
                              updated[index].startDate = e.target.value;
                              setWorkExperience(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">离职时间</label>
                          <input
                            type="month"
                            value={exp.endDate}
                            disabled={exp.current}
                            onChange={(e) => {
                              const updated = [...workExperience];
                              updated[index].endDate = e.target.value;
                              setWorkExperience(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                          />
                        </div>
                        <div className="flex items-center">
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={exp.current}
                              onChange={(e) => {
                                const updated = [...workExperience];
                                updated[index].current = e.target.checked;
                                if (e.target.checked) updated[index].endDate = '';
                                setWorkExperience(updated);
                              }}
                              className="mr-2"
                            />
                            目前仍在此职位
                          </label>
                        </div>
                      </div>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">工作描述</label>
                        <textarea
                          rows={3}
                          placeholder="工作职责和描述（每行一个要点）"
                          value={exp.description.join('\n')}
                          onChange={(e) => {
                            const updated = [...workExperience];
                            updated[index].description = e.target.value.split('\n');
                            setWorkExperience(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">工作业绩</label>
                        <textarea
                          rows={2}
                          placeholder="工作业绩和成就（每行一个要点，选填）"
                          value={exp.achievements?.join('\n') || ''}
                          onChange={(e) => {
                            const updated = [...workExperience];
                            updated[index].achievements = e.target.value.split('\n');
                            setWorkExperience(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <button
                        onClick={() => {
                          const updated = workExperience.filter((_, i) => i !== index);
                          setWorkExperience(updated);
                        }}
                        className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
                      >
                        删除
                      </button>
                    </div>
                  ))}
                </div>

                {/* 实习经历（学生简历建议填写） */}
                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <h3 className="text-lg font-semibold">实习经历</h3>
                      <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-600 text-xs rounded-full">学生简历建议</span>
                    </div>
                    <button
                      onClick={addInternshipExperience}
                      className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors"
                    >
                      添加实习经历
                    </button>
                  </div>
                  {internshipExperience.map((intern, index) => (
                    <div key={intern.id} className="border border-gray-200 rounded-lg p-4 mb-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">实习公司 *</label>
                          <input
                            type="text"
                            placeholder="实习公司名称"
                            value={intern.company}
                            onChange={(e) => {
                              const updated = [...internshipExperience];
                              updated[index].company = e.target.value;
                              setInternshipExperience(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">实习职位 *</label>
                          <input
                            type="text"
                            placeholder="实习职位名称"
                            value={intern.position}
                            onChange={(e) => {
                              const updated = [...internshipExperience];
                              updated[index].position = e.target.value;
                              setInternshipExperience(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">职能分类 *</label>
                          <input
                            type="text"
                            placeholder="如：前端开发、市场营销、数据分析"
                            value={intern.jobFunction}
                            onChange={(e) => {
                              const updated = [...internshipExperience];
                              updated[index].jobFunction = e.target.value;
                              setInternshipExperience(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">实习开始时间 *</label>
                          <input
                            type="month"
                            value={intern.startDate}
                            onChange={(e) => {
                              const updated = [...internshipExperience];
                              updated[index].startDate = e.target.value;
                              setInternshipExperience(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">实习结束时间 *</label>
                          <input
                            type="month"
                            value={intern.endDate}
                            onChange={(e) => {
                              const updated = [...internshipExperience];
                              updated[index].endDate = e.target.value;
                              setInternshipExperience(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          />
                        </div>
                      </div>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">实习工作描述 *</label>
                        <textarea
                          rows={3}
                          placeholder="详细描述实习期间的工作内容、职责和收获"
                          value={intern.description}
                          onChange={(e) => {
                            const updated = [...internshipExperience];
                            updated[index].description = e.target.value;
                            setInternshipExperience(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <button
                        onClick={() => {
                          const updated = internshipExperience.filter((_, i) => i !== index);
                          setInternshipExperience(updated);
                        }}
                        className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
                      >
                        删除
                      </button>
                    </div>
                  ))}
                </div>

                {/* 项目经验（选填） */}
                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <h3 className="text-lg font-semibold">项目经验</h3>
                      <span className="ml-2 px-2 py-1 bg-green-100 text-green-600 text-xs rounded-full">选填</span>
                    </div>
                    <button
                      onClick={addProject}
                      className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                    >
                      添加项目
                    </button>
                  </div>
                  {projects.map((project, index) => (
                    <div key={project.id} className="border border-gray-200 rounded-lg p-4 mb-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">项目名称</label>
                          <input
                            type="text"
                            placeholder="项目名称"
                            value={project.name}
                            onChange={(e) => {
                              const updated = [...projects];
                              updated[index].name = e.target.value;
                              setProjects(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">项目角色</label>
                          <input
                            type="text"
                            placeholder="如：项目负责人、前端开发、UI设计师"
                            value={project.role}
                            onChange={(e) => {
                              const updated = [...projects];
                              updated[index].role = e.target.value;
                              setProjects(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
                          <input
                            type="month"
                            value={project.startDate}
                            onChange={(e) => {
                              const updated = [...projects];
                              updated[index].startDate = e.target.value;
                              setProjects(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
                          <input
                            type="month"
                            value={project.endDate}
                            onChange={(e) => {
                              const updated = [...projects];
                              updated[index].endDate = e.target.value;
                              setProjects(updated);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">项目描述</label>
                        <textarea
                          rows={3}
                          placeholder="详细描述项目背景、目标、你的职责和贡献"
                          value={project.description}
                          onChange={(e) => {
                            const updated = [...projects];
                            updated[index].description = e.target.value;
                            setProjects(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">技术栈/工具</label>
                        <input
                          type="text"
                          placeholder="使用的技术、工具和框架，用逗号分隔"
                          value={project.technologies.join(', ')}
                          onChange={(e) => {
                            const updated = [...projects];
                            updated[index].technologies = e.target.value.split(', ').filter(t => t.trim());
                            setProjects(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">项目链接</label>
                        <input
                          type="url"
                          placeholder="项目演示链接、GitHub链接等（选填）"
                          value={project.url}
                          onChange={(e) => {
                            const updated = [...projects];
                            updated[index].url = e.target.value;
                            setProjects(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <button
                        onClick={() => {
                          const updated = projects.filter((_, i) => i !== index);
                          setProjects(updated);
                        }}
                        className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
                      >
                        删除
                      </button>
                    </div>
                  ))}
                </div>

                {/* 个人优势（选填） */}
                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
                  <div className="flex items-center mb-4">
                    <h3 className="text-lg font-semibold">个人优势</h3>
                    <span className="ml-2 px-2 py-1 bg-green-100 text-green-600 text-xs rounded-full">选填</span>
                  </div>
                  <textarea
                    rows={4}
                    placeholder="简要描述个人优势、特长、职业目标等"
                    value={personalAdvantage}
                    onChange={(e) => setPersonalAdvantage(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 预览模式 */}
          {currentTab === 'preview' && (
            <div className="max-w-4xl mx-auto">
              <div className="flex justify-center space-x-4 mb-6">
                <button
                  onClick={handlePrint}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  🖨️ 打印简历
                </button>
                <button
                  onClick={exportJSON}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  💾 导出数据
                </button>
              </div>
              <ResumePreview />
            </div>
          )}

          {/* 简历管理模式 */}
          {currentTab === 'manage' && user && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">我的简历</h2>
                  <button
                    onClick={() => {
                      // 清空当前简历，创建新的
                      setCurrentResumeId(null);
                      setResumeTitle('我的简历');
                      setCurrentTab('edit');
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    ➕ 新建简历
                  </button>
                </div>

                {isLoadingResumes ? (
                  <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p className="mt-2 text-gray-600">加载中...</p>
                  </div>
                ) : savedResumes.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-gray-400 text-6xl mb-4">📄</div>
                    <p className="text-gray-600 mb-4">还没有保存的简历</p>
                    <button
                      onClick={() => {
                        setCurrentTab('edit');
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      立即创建
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedResumes.map((resume) => (
                      <div key={resume.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-900">{resume.title}</h3>
                            <p className="text-sm text-gray-600">
                              {resume.personalInfo?.name || '未填写姓名'}
                            </p>
                            {resume.isDefault && (
                              <span className="inline-block mt-1 px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded-full">
                                默认简历
                              </span>
                            )}
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                loadResume(resume.id);
                                setCurrentTab('edit');
                              }}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="编辑"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => {
                                loadResume(resume.id);
                                setCurrentTab('preview');
                              }}
                              className="p-1 text-green-600 hover:bg-green-50 rounded"
                              title="预览"
                            >
                              👁️
                            </button>
                            <button
                              onClick={() => deleteResume(resume.id)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="删除"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                        
                        <div className="text-xs text-gray-500 space-y-1">
                          <div>创建时间：{new Date(resume.createdAt).toLocaleDateString()}</div>
                          <div>更新时间：{new Date(resume.updatedAt).toLocaleDateString()}</div>
                          {resume.jobIntention?.expectedPositions?.length > 0 && (
                            <div>期望职位：{resume.jobIntention.expectedPositions.join('、')}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}