export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'COMPANY' | 'ADMIN' | 'OWNER' | 'GATEWAY';
  avatar?: string;
  headline?: string;
  university?: string;
  major?: string;
  graduationYear?: number;
  gpa?: number;
  bio?: string;
  phone?: string;
  location?: string;
  targetRole?: string;
  targetSalary?: string;
  summaryText?: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  grade: string;
  activities: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'DevOps' | 'Soft Skills' | 'AI / Data';
  proficiency: number; // 1-100%
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  yearsExperience: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  role: string;
  description: string;
  techStack: string[];
  projectUrl?: string;
  githubUrl?: string;
  startDate: string;
  endDate: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  expirationDate?: string;
  credentialId?: string;
  credentialUrl?: string;
}

export interface CareerGoalItem {
  id: string;
  targetRole: string;
  targetIndustry: string;
  preferredLocations: string[];
  targetSalaryMin?: number;
  targetSalaryMax?: number;
  timeline: string;
}

export interface JobItem {
  id: string;
  title: string;
  companyName: string;
  companyLogo?: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Internship' | 'Contract' | 'Remote';
  salaryMin: number;
  salaryMax: number;
  currency: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  requiredSkills: string[];
  deadline: string;
  status: 'PUBLISHED' | 'DRAFT' | 'CLOSED';
  postedAt: string;
  applicantsCount: number;
  featured?: boolean;
}

export interface JobApplicationItem {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentHeadline: string;
  appliedDate: string;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'SHORTLISTED' | 'SELECTED' | 'REJECTED';
  matchScore: number;
  coverLetter: string;
  cvSnapshot: {
    name: string;
    email: string;
    summary: string;
    skills: string[];
    education: string;
    projectsCount: number;
  };
  notes?: string;
}

export interface CourseItem {
  id: string;
  title: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  instructor: string;
  instructorRole: string;
  description: string;
  durationHours: number;
  price: number;
  isFree: boolean;
  lessonsCount: number;
  enrolled?: boolean;
  progress?: number;
  rating: number;
  studentsCount: number;
  tags: string[];
}

export const INITIAL_STUDENT_PROFILE: UserProfile = {
  id: 'usr_student_01',
  name: 'Alex Morgan',
  email: 'alex.morgan@university.edu',
  role: 'STUDENT',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  headline: 'Senior Computer Science Major & Aspiring Full-Stack Software Engineer',
  university: 'State University of Technology',
  major: 'B.S. in Computer Science & Engineering',
  graduationYear: 2026,
  gpa: 3.88,
  bio: 'Honors student focusing on cloud architectures, interactive React systems, and distributed databases. Passionate about building robust, accessible products that solve real problems.',
  phone: '+1 (555) 234-5678',
  location: 'Seattle, WA / Open to Remote',
  targetRole: 'Associate Full-Stack Engineer / Frontend Engineer',
  targetSalary: '$85,000 - $110,000 USD',
  summaryText: 'Motivated software engineer with deep practical experience in React, TypeScript, Express, and PostgreSQL. Proven track record of leading academic team capstones and publishing open-source software tools.',
};

export const INITIAL_EDUCATION: EducationItem[] = [
  {
    id: 'edu_1',
    institution: 'State University of Technology',
    degree: 'Bachelor of Science',
    fieldOfStudy: 'Computer Science and Software Engineering',
    startDate: '2022-09',
    endDate: '2026-05',
    grade: '3.88 / 4.00 (Dean’s Honor List)',
    activities: 'President of Web Development Club, ACM Student Chapter Member, Peer Tutor in Data Structures & Algorithms.',
  },
  {
    id: 'edu_2',
    institution: 'City Preparatory STEM Academy',
    degree: 'High School Diploma',
    fieldOfStudy: 'Advanced Placement Computer Science & Mathematics',
    startDate: '2018-09',
    endDate: '2022-06',
    grade: 'Valedictorian (4.0 GPA)',
    activities: 'Robotics Team Captain, Science Olympiad Gold Medalist.',
  },
];

export const INITIAL_SKILLS: SkillItem[] = [
  { id: 'sk_1', name: 'React 19 & Next.js', category: 'Frontend', proficiency: 92, level: 'Expert', yearsExperience: 3 },
  { id: 'sk_2', name: 'TypeScript & JavaScript', category: 'Frontend', proficiency: 90, level: 'Expert', yearsExperience: 3 },
  { id: 'sk_3', name: 'Node.js & Express REST APIs', category: 'Backend', proficiency: 85, level: 'Advanced', yearsExperience: 2 },
  { id: 'sk_4', name: 'PostgreSQL & Prisma ORM', category: 'Database', proficiency: 80, level: 'Advanced', yearsExperience: 2 },
  { id: 'sk_5', name: 'Tailwind CSS & Design Systems', category: 'Frontend', proficiency: 95, level: 'Expert', yearsExperience: 3 },
  { id: 'sk_6', name: 'Docker & Microservices', category: 'DevOps', proficiency: 68, level: 'Intermediate', yearsExperience: 1 },
  { id: 'sk_7', name: 'Git & GitHub CI/CD', category: 'DevOps', proficiency: 88, level: 'Advanced', yearsExperience: 3 },
  { id: 'sk_8', name: 'Agile & Team Collaboration', category: 'Soft Skills', proficiency: 90, level: 'Expert', yearsExperience: 3 },
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 'proj_1',
    title: 'CareerNexus Job & Career System',
    role: 'Lead Architect & Full-Stack Developer',
    description: 'Designed and built a multi-tenant university career advancement portal with real-time health diagnostics, dynamic CV compilation, and AI job recommendation engine.',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Express', 'Prisma', 'PostgreSQL'],
    projectUrl: 'https://careernexus.demo.app',
    githubUrl: 'https://github.com/careernexus/capstone',
    startDate: '2026-01',
    endDate: '2026-04',
  },
  {
    id: 'proj_2',
    title: 'CloudSync Distributed File Vault',
    role: 'Backend Developer',
    description: 'Constructed an end-to-end encrypted file synchronization service featuring chunked parallel uploading, deduplication, and automated token invalidation.',
    techStack: ['Node.js', 'Express', 'Redis', 'AWS S3', 'PostgreSQL'],
    projectUrl: 'https://cloudsync-vault.example.org',
    githubUrl: 'https://github.com/alexmorgan/cloudsync',
    startDate: '2025-06',
    endDate: '2025-09',
  },
  {
    id: 'proj_3',
    title: 'Campus Food Rescue Real-Time Dispatch',
    role: 'Frontend Engineer',
    description: 'Civic tech app connecting campus dining halls with student food pantries, reducing food waste by 40% across three university campuses.',
    techStack: ['React', 'Leaflet Maps', 'WebSocket', 'Tailwind CSS'],
    githubUrl: 'https://github.com/alexmorgan/campus-rescue',
    startDate: '2024-10',
    endDate: '2024-12',
  },
];

export const INITIAL_CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'cert_1',
    name: 'AWS Certified Cloud Practitioner',
    issuingOrganization: 'Amazon Web Services',
    issueDate: '2024-11-15',
    expirationDate: '2027-11-15',
    credentialId: 'AWS-CCP-987211',
    credentialUrl: 'https://aws.amazon.com/verification',
  },
];

export const INITIAL_CAREER_GOALS: CareerGoalItem[] = [
  {
    id: 'goal_1',
    targetRole: 'Full Stack Software Engineer',
    targetIndustry: 'Enterprise SaaS & Cloud Infrastructure',
    preferredLocations: ['Seattle, WA', 'San Francisco, CA', 'Remote'],
    targetSalaryMin: 95000,
    targetSalaryMax: 120000,
    timeline: 'Summer 2026 (Graduation)',
  },
];

export const INITIAL_JOBS: JobItem[] = [
  {
    id: 'job_1',
    title: 'Associate Full-Stack Software Engineer',
    companyName: 'TechCorp Cloud Solutions',
    companyLogo: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=100&auto=format&fit=crop&q=80',
    location: 'Seattle, WA (Hybrid / 2 Days Remote)',
    type: 'Full-time',
    salaryMin: 92000,
    salaryMax: 115000,
    currency: 'USD',
    description: 'We are seeking an ambitious Junior or Associate Full-Stack Engineer to join our core cloud platform team. You will build user-facing enterprise management portals with React and develop scalable microservices with Node.js and PostgreSQL.',
    requirements: [
      'B.S. in Computer Science, Software Engineering, or related field (Graduating by Summer 2026)',
      'Hands-on proficiency in React, TypeScript, and modern CSS frameworks',
      'Knowledge of RESTful API principles and relational database modeling (PostgreSQL preferred)',
      'Familiarity with Git version control and automated unit testing',
      'Excellent verbal and written technical communication skills',
    ],
    responsibilities: [
      'Write modular, well-tested frontend components in React and TypeScript',
      'Collaborate with product designers to implement responsive, accessible UI specifications',
      'Implement robust backend API endpoints and optimize database queries using Prisma',
      'Participate actively in code reviews and bi-weekly sprint planning sessions',
    ],
    requiredSkills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
    deadline: '2026-12-15',
    status: 'PUBLISHED',
    postedAt: '2026-10-28',
    applicantsCount: 14,
    featured: true,
  },
  {
    id: 'job_2',
    title: 'Frontend Developer - Design Systems',
    companyName: 'Fintech Vanguard',
    companyLogo: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=100&auto=format&fit=crop&q=80',
    location: 'Remote (US & Canada)',
    type: 'Full-time',
    salaryMin: 88000,
    salaryMax: 105000,
    currency: 'USD',
    description: 'Join our dedicated Design System engineering squad creating enterprise financial UI components with strict WCAG AA accessibility standards, responsive tokens, and zero lag.',
    requirements: [
      'Proven expertise in modern React 18/19 component architecture',
      'Strong understanding of CSS layout models, Tailwind CSS, and accessibility (ARIA)',
      'Experience building reusable NPM component packages or component libraries',
      'Detail-oriented mindset with high visual standards',
    ],
    responsibilities: [
      'Build and maintain accessible, battle-tested UI primitives used by 40+ engineering teams',
      'Write interactive Storybook documentation and automated visual regression tests',
      'Work closely with Principal Brand Designers to translate tokens into production code',
    ],
    requiredSkills: ['React', 'TypeScript', 'Tailwind CSS', 'Accessibility (WCAG)', 'Storybook'],
    deadline: '2026-11-30',
    status: 'PUBLISHED',
    postedAt: '2026-11-01',
    applicantsCount: 22,
    featured: true,
  },
  {
    id: 'job_3',
    title: 'Junior Cloud Systems Engineer (Intern to Hire)',
    companyName: 'Nexus Global Telemetry',
    companyLogo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&auto=format&fit=crop&q=80',
    location: 'Austin, TX (On-site)',
    type: 'Internship',
    salaryMin: 65000,
    salaryMax: 78000,
    currency: 'USD',
    description: 'A 6-month structured rotational internship for graduating seniors with direct conversion to Full-Time Cloud Systems Engineer upon successful graduation.',
    requirements: [
      'Current student graduating in 2026 with a degree in CS, IT, or Computer Engineering',
      'Fundamental understanding of Linux systems, networking, and Docker containers',
      'Scripting knowledge in JavaScript, Python, or Go',
      'Hunger to learn enterprise infrastructure and telemetry pipelines',
    ],
    responsibilities: [
      'Assist senior cloud engineers with monitoring server fleets and database clusters',
      'Write automated scripts for container health checks and synthetic uptime probes',
      'Document system runbooks and disaster recovery protocols',
    ],
    requiredSkills: ['Linux', 'Docker', 'Node.js', 'PostgreSQL', 'Git'],
    deadline: '2026-12-01',
    status: 'PUBLISHED',
    postedAt: '2026-10-25',
    applicantsCount: 31,
  },
  {
    id: 'job_4',
    title: 'AI Product Specialist & Web Developer',
    companyName: 'Synthetix Cognitive Labs',
    companyLogo: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=100&auto=format&fit=crop&q=80',
    location: 'San Francisco, CA (Hybrid)',
    type: 'Full-time',
    salaryMin: 105000,
    salaryMax: 130000,
    currency: 'USD',
    description: 'We are engineering the future of human-AI collaboration. Build interfaces that make complex LLM reasoning and multimodal workflows natural, explainable, and instantaneous.',
    requirements: [
      'Demonstrated experience building interactive web applications with React & modern APIs',
      'Experience integrating GenAI models (Gemini API, OpenAI SDK, or open-source weights)',
      'Understanding of streaming HTTP responses, WebSockets, and state synchronization',
      'Passion for explainable AI and clean user experiences',
    ],
    responsibilities: [
      'Prototype and deploy end-user AI chat, document analysis, and code generation UIs',
      'Optimize client-side latency for streaming tokens and tool calls',
      'Collaborate with machine learning researchers on product evaluation benchmarks',
    ],
    requiredSkills: ['React', 'TypeScript', 'Gemini API', 'Tailwind CSS', 'Node.js'],
    deadline: '2026-12-20',
    status: 'PUBLISHED',
    postedAt: '2026-11-03',
    applicantsCount: 9,
    featured: true,
  },
];

export const INITIAL_APPLICATIONS: JobApplicationItem[] = [
  {
    id: 'app_1',
    jobId: 'job_1',
    jobTitle: 'Associate Full-Stack Software Engineer',
    companyName: 'TechCorp Cloud Solutions',
    studentId: 'usr_student_01',
    studentName: 'Alex Morgan',
    studentEmail: 'alex.morgan@university.edu',
    studentHeadline: 'Senior CS Student at State University of Technology',
    appliedDate: '2026-10-30',
    status: 'SHORTLISTED',
    matchScore: 94,
    coverLetter: 'I am thrilled to submit my application for the Associate Full-Stack Engineer position at TechCorp. Having built comprehensive full-stack systems using React, TypeScript, and PostgreSQL, I believe my practical architecture background and rigorous academic foundation align directly with your engineering vision.',
    cvSnapshot: {
      name: 'Alex Morgan',
      email: 'alex.morgan@university.edu',
      summary: 'Motivated software engineer with deep practical experience in React, TypeScript, Express, and PostgreSQL.',
      skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
      education: 'B.S. in Computer Science (3.88 GPA)',
      projectsCount: 3,
    },
    notes: 'Strong candidate profile. Recruiter scheduled phone screen for Nov 8.',
  },
  {
    id: 'app_2',
    jobId: 'job_2',
    jobTitle: 'Frontend Developer - Design Systems',
    companyName: 'Fintech Vanguard',
    studentId: 'usr_student_01',
    studentName: 'Alex Morgan',
    studentEmail: 'alex.morgan@university.edu',
    studentHeadline: 'Senior CS Student at State University of Technology',
    appliedDate: '2026-11-02',
    status: 'UNDER_REVIEW',
    matchScore: 89,
    coverLetter: 'With a keen passion for component accessibility, zero-pill typography, and clean design tokens, I would love to contribute to the Fintech Vanguard Design System team.',
    cvSnapshot: {
      name: 'Alex Morgan',
      email: 'alex.morgan@university.edu',
      summary: 'Demonstrated proficiency in building design systems with Tailwind and React.',
      skills: ['React', 'TypeScript', 'Tailwind CSS', 'Accessibility (WCAG)'],
      education: 'B.S. in Computer Science (3.88 GPA)',
      projectsCount: 3,
    },
  },
  {
    id: 'app_3',
    jobId: 'job_4',
    jobTitle: 'AI Product Specialist & Web Developer',
    companyName: 'Synthetix Cognitive Labs',
    studentId: 'usr_student_01',
    studentName: 'Alex Morgan',
    studentEmail: 'alex.morgan@university.edu',
    studentHeadline: 'Senior CS Student at State University of Technology',
    appliedDate: '2026-11-04',
    status: 'SUBMITTED',
    matchScore: 91,
    coverLetter: 'Synthetix Cognitive Labs is pioneering exceptional human-AI UX. I have incorporated Google Gemini APIs into real-world applications and am eager to apply my skills to your platform.',
    cvSnapshot: {
      name: 'Alex Morgan',
      email: 'alex.morgan@university.edu',
      summary: 'Experienced with LLM integrations and React frontends.',
      skills: ['React', 'TypeScript', 'Node.js', 'Gemini API'],
      education: 'B.S. in Computer Science (3.88 GPA)',
      projectsCount: 3,
    },
  },
];

export const INITIAL_COURSES: CourseItem[] = [
  {
    id: 'crs_1',
    title: 'Modern Full-Stack Development with React & Node.js',
    category: 'Software Engineering',
    level: 'Beginner',
    instructor: 'Dr. Angela Miller',
    instructorRole: 'Professor of Software Systems',
    description: 'Master the fundamentals of end-to-end web engineering. Build reactive client applications, design RESTful Express APIs, and manage relational database models with Prisma.',
    durationHours: 18,
    price: 0,
    isFree: true,
    lessonsCount: 24,
    enrolled: true,
    progress: 75,
    rating: 4.9,
    studentsCount: 1420,
    tags: ['React', 'Express', 'Prisma', 'REST API'],
  },
  {
    id: 'crs_2',
    title: 'Production System Design & Scalable Microservices',
    category: 'Architecture & DevOps',
    level: 'Advanced',
    instructor: 'Marcus Chen',
    instructorRole: 'Principal Cloud Architect',
    description: 'Learn high-availability design patterns, distributed caching with Redis, asynchronous queues, database sharding, and container orchestration with Docker.',
    durationHours: 28,
    price: 49.99,
    isFree: false,
    lessonsCount: 32,
    enrolled: true,
    progress: 30,
    rating: 4.8,
    studentsCount: 890,
    tags: ['System Design', 'Docker', 'PostgreSQL', 'Microservices'],
  },
  {
    id: 'crs_3',
    title: 'AI Engineering & LLM Integration for Developers',
    category: 'Artificial Intelligence',
    level: 'Intermediate',
    instructor: 'Dr. Sofia Ramos',
    instructorRole: 'Head of Applied AI Research',
    description: 'A comprehensive, practical curriculum for software engineers. Learn Gemini SDK patterns, structured JSON schema generation, retrieval augmented generation (RAG), and prompt engineering.',
    durationHours: 16,
    price: 29.99,
    isFree: false,
    lessonsCount: 18,
    enrolled: false,
    rating: 4.95,
    studentsCount: 1640,
    tags: ['GenAI', 'Gemini API', 'TypeScript', 'RAG'],
  },
  {
    id: 'crs_4',
    title: 'Technical Interview Mastery: Algorithms & System Walkthroughs',
    category: 'Career Development',
    level: 'Intermediate',
    instructor: 'David Vance',
    instructorRole: 'Former FAANG Senior Director',
    description: 'Rigorous preparation for software engineering technical rounds. Covers data structure trade-offs, live coding strategies, behavioral STAR technique, and resume positioning.',
    durationHours: 14,
    price: 0,
    isFree: true,
    lessonsCount: 20,
    enrolled: true,
    progress: 100,
    rating: 4.85,
    studentsCount: 2300,
    tags: ['Algorithms', 'Interviewing', 'Career Prep', 'STAR Method'],
  },
];

export const INITIAL_USERS_MANAGEMENT = [
  { id: 'usr_1', name: 'Alex Morgan', email: 'alex.morgan@university.edu', role: 'STUDENT', status: 'ACTIVE', joinedDate: '2026-09-01', applications: 3 },
  { id: 'usr_2', name: 'Sarah Jenkins', email: 'recruiter@techcorp.com', role: 'COMPANY', status: 'ACTIVE', joinedDate: '2026-08-15', jobsCount: 2 },
  { id: 'usr_3', name: 'Prof. David Vance', email: 'admin@careernexus.edu', role: 'ADMIN', status: 'ACTIVE', joinedDate: '2026-07-10' },
  { id: 'usr_4', name: 'Elena Rostova', email: 'owner@careernexus.edu', role: 'OWNER', status: 'ACTIVE', joinedDate: '2026-06-01' },
  { id: 'usr_5', name: 'Jordan Lee', email: 'jordan.lee@campus.edu', role: 'STUDENT', status: 'ACTIVE', joinedDate: '2026-09-12', applications: 1 },
  { id: 'usr_6', name: 'Apex Logistics Inc.', email: 'hr@apexlogistics.com', role: 'COMPANY', status: 'PENDING_VERIFICATION', joinedDate: '2026-11-02', jobsCount: 0 },
  { id: 'usr_7', name: 'Spam Bot Account', email: 'suspicious@fake.xyz', role: 'STUDENT', status: 'SUSPENDED', joinedDate: '2026-10-18', applications: 0 },
];
