'use client';

import { useState, useRef } from 'react';
import { toast } from 'react-toastify';

// 51job 简历标准数据结构

// 个人基本信息（必填）
interface PersonalInfo {
  name: string; // 必填
  englishName?: string;
  gender: string; // 必填
  birthDate: string; // 必填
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

// 项目经验（保留原有，作为补充）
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

export default function ResumePage() {
  const [currentTab, setCurrentTab] = useState<'edit' | 'preview' | 'templates'>('edit');
  const [template, setTemplate] = useState('modern');
  const printRef = useRef<HTMLDivElement>(null);

  // 51job 标准简历状态管理
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>({
    name: '',
    englishName: '',
    gender: '',
    birthDate: '',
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
    arrivalTime: '随时'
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
              <title>简历 - ${personalInfo.name}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
                .resume-container { max-width: 800px; margin: 0 auto; }
                .section { margin-bottom: 20px; }
                .section h2 { color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 5px; }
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

  const templates = [
    { id: 'modern', name: '现代简约', preview: '🎨 现代风格' },
    { id: 'classic', name: '经典商务', preview: '📋 经典风格' },
    { id: 'creative', name: '创意设计', preview: '🎭 创意风格' }
  ];

  const ResumePreview = () => (
    <div ref={printRef} className={`resume-container bg-white p-8 shadow-lg ${template === 'modern' ? 'modern-template' : template === 'classic' ? 'classic-template' : 'creative-template'}`}>
      {/* 个人信息 */}
      <div className="text-center mb-8">
        {personalInfo.avatar && (
          <img 
            src={personalInfo.avatar} 
            alt="头像" 
            className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
          />
        )}
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{personalInfo.name || '您的姓名'}</h1>
        <h2 className="text-xl text-blue-600 mb-4">{personalInfo.title || '职位标题'}</h2>
        <div className="flex justify-center space-x-4 text-sm text-gray-600">
          {personalInfo.phone && <span>📞 {personalInfo.phone}</span>}
          {personalInfo.email && <span>📧 {personalInfo.email}</span>}
          {personalInfo.location && <span>📍 {personalInfo.location}</span>}
        </div>
      </div>

      {/* 个人简介 */}
      {personalInfo.summary && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">个人简介</h2>
          <p className="text-gray-700 leading-relaxed">{personalInfo.summary}</p>
        </div>
      )}

      {/* 工作经验 */}
      {workExperience.length > 0 && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">工作经验</h2>
          {workExperience.map(exp => (
            <div key={exp.id} className="work-item mb-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900">{exp.position}</h3>
                  <p className="text-gray-600">{exp.company}</p>
                </div>
                <span className="text-sm text-gray-500">
                  {exp.startDate} - {exp.current ? '至今' : exp.endDate}
                </span>
              </div>
              <ul className="list-disc list-inside text-sm text-gray-700">
                {exp.description.map((desc, index) => (
                  desc && <li key={index}>{desc}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* 教育背景 */}
      {education.length > 0 && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">教育背景</h2>
          {education.map(edu => (
            <div key={edu.id} className="edu-item mb-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">{edu.school}</h3>
                  <p className="text-gray-600">{edu.degree} · {edu.major}</p>
                  {edu.gpa && <p className="text-sm text-gray-500">GPA: {edu.gpa}</p>}
                </div>
                <span className="text-sm text-gray-500">
                  {edu.startDate} - {edu.endDate}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 项目经验 */}
      {projects.length > 0 && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">项目经验</h2>
          {projects.map(project => (
            <div key={project.id} className="project-item mb-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-gray-900">{project.name}</h3>
                <span className="text-sm text-gray-500">
                  {project.startDate} - {project.endDate}
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-2">{project.description}</p>
              {project.technologies.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {project.technologies.map((tech, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded">
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 技能 */}
      {skills.length > 0 && (
        <div className="section mb-8">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">专业技能</h2>
          <div className="skills-list flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <span key={index} className="skill-tag px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 语言能力 */}
      {languages.length > 0 && (
        <div className="section">
          <h2 className="text-lg font-semibold text-blue-600 mb-3 border-b-2 border-blue-600 pb-1">语言能力</h2>
          <div className="flex flex-wrap gap-4 text-sm text-gray-700">
            {languages.map((language, index) => (
              <span key={index}>{language}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full">
        {/* 页面标题 */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold mb-4">📄 在线简历制作器</h1>
            <p className="text-xl opacity-90">
              专业简历模板，一键生成，助力职场成功
            </p>
          </div>
        </div>

        {/* 选项卡导航 */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex space-x-8">
              {[
                { key: 'edit', label: '编辑简历', icon: '✏️' },
                { key: 'preview', label: '预览简历', icon: '👁️' },
                { key: 'templates', label: '选择模板', icon: '🎨' }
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
          {/* 编辑模式 */}
          {currentTab === 'edit' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* 左侧编辑表单 */}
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
                      <label className="block text-sm font-medium text-gray-700 mb-1">出生日期 *</label>
                      <input
                        type="date"
                        value={personalInfo.birthDate}
                        onChange={(e) => setPersonalInfo({...personalInfo, birthDate: e.target.value})}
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
                  </div>
                </div>

                {/* 工作经验 */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">工作经验</h3>
                    <button
                      onClick={addWorkExperience}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      添加经验
                    </button>
                  </div>
                  {workExperience.map((exp, index) => (
                    <div key={exp.id} className="border border-gray-200 rounded-lg p-4 mb-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
                        <input
                          type="month"
                          placeholder="开始时间"
                          value={exp.startDate}
                          onChange={(e) => {
                            const updated = [...workExperience];
                            updated[index].startDate = e.target.value;
                            setWorkExperience(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="month"
                          placeholder="结束时间"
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
                      <label className="flex items-center mb-4">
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
                      <textarea
                        rows={3}
                        placeholder="工作描述（每行一个要点）"
                        value={exp.description.join('\n')}
                        onChange={(e) => {
                          const updated = [...workExperience];
                          updated[index].description = e.target.value.split('\n');
                          setWorkExperience(updated);
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => {
                          const updated = workExperience.filter((_, i) => i !== index);
                          setWorkExperience(updated);
                        }}
                        className="mt-2 px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
                      >
                        删除
                      </button>
                    </div>
                  ))}
                </div>

                {/* 教育背景 */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">教育背景</h3>
                    <button
                      onClick={addEducation}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                    >
                      添加教育
                    </button>
                  </div>
                  {education.map((edu, index) => (
                    <div key={edu.id} className="border border-gray-200 rounded-lg p-4 mb-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
                        />
                        <input
                          type="text"
                          placeholder="学历 (如：本科、硕士)"
                          value={edu.degree}
                          onChange={(e) => {
                            const updated = [...education];
                            updated[index].degree = e.target.value;
                            setEducation(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="text"
                          placeholder="专业"
                          value={edu.major}
                          onChange={(e) => {
                            const updated = [...education];
                            updated[index].major = e.target.value;
                            setEducation(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="text"
                          placeholder="GPA (可选)"
                          value={edu.gpa}
                          onChange={(e) => {
                            const updated = [...education];
                            updated[index].gpa = e.target.value;
                            setEducation(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="month"
                          placeholder="开始时间"
                          value={edu.startDate}
                          onChange={(e) => {
                            const updated = [...education];
                            updated[index].startDate = e.target.value;
                            setEducation(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="month"
                          placeholder="结束时间"
                          value={edu.endDate}
                          onChange={(e) => {
                            const updated = [...education];
                            updated[index].endDate = e.target.value;
                            setEducation(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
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

                {/* 项目经验 */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">项目经验</h3>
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
                        <input
                          type="url"
                          placeholder="项目链接 (可选)"
                          value={project.url}
                          onChange={(e) => {
                            const updated = [...projects];
                            updated[index].url = e.target.value;
                            setProjects(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="month"
                          placeholder="开始时间"
                          value={project.startDate}
                          onChange={(e) => {
                            const updated = [...projects];
                            updated[index].startDate = e.target.value;
                            setProjects(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="month"
                          placeholder="结束时间"
                          value={project.endDate}
                          onChange={(e) => {
                            const updated = [...projects];
                            updated[index].endDate = e.target.value;
                            setProjects(updated);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <textarea
                        rows={3}
                        placeholder="项目描述"
                        value={project.description}
                        onChange={(e) => {
                          const updated = [...projects];
                          updated[index].description = e.target.value;
                          setProjects(updated);
                        }}
                        className="w-full mb-4 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="使用技术 (用逗号分隔)"
                        value={project.technologies.join(', ')}
                        onChange={(e) => {
                          const updated = [...projects];
                          updated[index].technologies = e.target.value.split(', ').filter(t => t.trim());
                          setProjects(updated);
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => {
                          const updated = projects.filter((_, i) => i !== index);
                          setProjects(updated);
                        }}
                        className="mt-2 px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
                      >
                        删除
                      </button>
                    </div>
                  ))}
                </div>

                {/* 技能标签 */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">专业技能</h3>
                  <input
                    type="text"
                    placeholder="输入技能，用逗号分隔"
                    value={skills.join(', ')}
                    onChange={(e) => setSkills(e.target.value.split(', ').filter(s => s.trim()))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex flex-wrap gap-2 mt-3">
                    {skills.map((skill, index) => (
                      <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 语言能力 */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">语言能力</h3>
                  <input
                    type="text"
                    placeholder="语言能力，用逗号分隔 (如：中文(母语)，英语(流利)，日语(基础))"
                    value={languages.join(', ')}
                    onChange={(e) => setLanguages(e.target.value.split(', ').filter(l => l.trim()))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex flex-wrap gap-2 mt-3">
                    {languages.map((language, index) => (
                      <span key={index} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                        {language}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* 右侧实时预览 */}
              <div className="lg:sticky lg:top-4">
                <ResumePreview />
              </div>
            </div>
          )}

          {/* 预览模式 */}
          {currentTab === 'preview' && (
            <div>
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
              <div className="flex justify-center">
                <ResumePreview />
              </div>
            </div>
          )}

          {/* 模板选择 */}
          {currentTab === 'templates' && (
            <div>
              <h3 className="text-xl font-semibold mb-6">选择简历模板</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {templates.map(tmpl => (
                  <div
                    key={tmpl.id}
                    onClick={() => setTemplate(tmpl.id)}
                    className={`cursor-pointer p-6 rounded-lg border-2 transition-colors ${
                      template === tmpl.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-4xl mb-4">{tmpl.preview}</div>
                      <h4 className="text-lg font-semibold">{tmpl.name}</h4>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}