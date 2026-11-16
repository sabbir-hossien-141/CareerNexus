export interface ProfileStrengthInput {
  personalProfile?: {
    fullName?: string;
    headline?: string;
    bio?: string;
    phone?: string;
    location?: string;
    university?: string;
    major?: string;
    gpa?: number;
    graduationYear?: number;
    targetRole?: string;
    targetSalary?: string;
  };
  education?: Array<{
    institution?: string;
    degree?: string;
    startDate?: string | Date;
  }>;
  skills?: Array<{
    name?: string;
    proficiency?: string | number;
  }>;
  projects?: Array<{
    title?: string;
    description?: string;
    techStack?: string[] | string;
    projectUrl?: string;
    githubUrl?: string;
  }>;
  certifications?: Array<{
    name?: string;
    issuingOrganization?: string;
  }>;
  careerGoals?: Array<{
    targetRole?: string;
    targetIndustry?: string;
  }>;
}

export interface ScoreCategory {
  id: string;
  name: string;
  weight: number; // max points
  earned: number;
  description: string;
  status: 'complete' | 'partial' | 'empty';
  criteria: {
    label: string;
    met: boolean;
    points: number;
  }[];
}

export interface ProfileStrengthResult {
  score: number; // 0 to 100
  percentage: number; // 0 to 100
  level: 'Needs Work' | 'Fair' | 'Good' | 'Strong' | 'All-Star';
  categories: ScoreCategory[];
  completedItems: string[];
  missingItems: string[];
  recommendations: string[];
}

/**
 * Calculates a deterministic profile strength score based on completeness.
 * Total points: 100
 * - Personal Profile: 20 pts
 * - Education: 20 pts
 * - Skills: 20 pts
 * - Projects: 20 pts
 * - Certifications: 10 pts
 * - Career Goals: 10 pts
 */
export function calculateProfileStrength(data: ProfileStrengthInput): ProfileStrengthResult {
  const categories: ScoreCategory[] = [];
  const completedItems: string[] = [];
  const missingItems: string[] = [];
  const recommendations: string[] = [];

  // 1. Personal Profile (20 pts)
  const p = data.personalProfile || {};
  const hasHeadline = Boolean(p.headline && p.headline.trim().length >= 5);
  const hasBio = Boolean(p.bio && p.bio.trim().length >= 20);
  const hasContact = Boolean((p.phone && p.phone.trim().length > 0) || (p.location && p.location.trim().length > 0));
  const hasAcademicCore = Boolean(p.university && p.major);
  const hasTargetRole = Boolean(p.targetRole && p.targetRole.trim().length > 0);

  const personalCriteria = [
    { label: 'Professional headline (min 5 chars)', met: hasHeadline, points: 4 },
    { label: 'Detailed personal summary / bio (min 20 chars)', met: hasBio, points: 4 },
    { label: 'Contact details (Phone or Location)', met: hasContact, points: 4 },
    { label: 'Academic affiliation (University & Major)', met: hasAcademicCore, points: 4 },
    { label: 'Target career role', met: hasTargetRole, points: 4 },
  ];

  const personalEarned = personalCriteria.reduce((sum, c) => sum + (c.met ? c.points : 0), 0);
  categories.push({
    id: 'personal',
    name: 'Personal & Academic Profile',
    weight: 20,
    earned: personalEarned,
    description: 'Headline, biography, contact information, university, and target role',
    status: personalEarned === 20 ? 'complete' : personalEarned > 0 ? 'partial' : 'empty',
    criteria: personalCriteria,
  });

  if (hasHeadline) completedItems.push('Professional headline configured');
  else {
    missingItems.push('Add a descriptive headline (e.g. Senior CS Student)');
    recommendations.push('Add a professional headline so recruiters see your focus immediately.');
  }

  if (hasBio) completedItems.push('Personal biography provided');
  else {
    missingItems.push('Write a professional bio (at least 20 characters)');
    recommendations.push('Write a brief bio outlining your technical background and passion.');
  }

  if (hasContact) completedItems.push('Contact and location details saved');
  else missingItems.push('Add phone number and location');

  if (hasAcademicCore) completedItems.push('University and major recorded');
  else missingItems.push('Specify your university and degree major');

  // 2. Education (20 pts)
  const eduList = data.education || [];
  const hasEduRecord = eduList.length > 0;
  const eduValid = eduList.some((e) => e.institution && e.degree);

  const eduCriteria = [
    { label: 'At least one education record added', met: hasEduRecord, points: 10 },
    { label: 'Institution and degree details specified', met: eduValid, points: 10 },
  ];
  const eduEarned = eduCriteria.reduce((sum, c) => sum + (c.met ? c.points : 0), 0);
  categories.push({
    id: 'education',
    name: 'Education History',
    weight: 20,
    earned: eduEarned,
    description: 'Degree program, university credentials, and academic standing',
    status: eduEarned === 20 ? 'complete' : eduEarned > 0 ? 'partial' : 'empty',
    criteria: eduCriteria,
  });

  if (eduValid) completedItems.push('Academic qualifications documented');
  else {
    missingItems.push('Add your university degree under Education');
    recommendations.push('Add your degree and graduation timeline so companies can verify eligibility.');
  }

  // 3. Skills (20 pts)
  const skillsList = data.skills || [];
  const skillCount = skillsList.length;
  const has1Skill = skillCount >= 1;
  const has3Skills = skillCount >= 3;
  const has5Skills = skillCount >= 5;

  const skillCriteria = [
    { label: 'Added at least 1 technical or soft skill', met: has1Skill, points: 8 },
    { label: 'Added at least 3 verified skills', met: has3Skills, points: 7 },
    { label: 'Added 5 or more skills with proficiency levels', met: has5Skills, points: 5 },
  ];
  const skillEarned = skillCriteria.reduce((sum, c) => sum + (c.met ? c.points : 0), 0);
  categories.push({
    id: 'skills',
    name: 'Skills & Competencies',
    weight: 20,
    earned: skillEarned,
    description: 'Technical, soft, framework, and language proficiencies',
    status: skillEarned === 20 ? 'complete' : skillEarned > 0 ? 'partial' : 'empty',
    criteria: skillCriteria,
  });

  if (has5Skills) completedItems.push('Comprehensive skill profile (5+ skills)');
  else if (has1Skill) {
    completedItems.push(`${skillCount} skill(s) listed`);
    missingItems.push(`Add ${5 - skillCount} more skills to reach full competency score`);
    recommendations.push('List at least 5 skills across backend, frontend, and databases.');
  } else {
    missingItems.push('Add at least 3-5 technical or soft skills');
    recommendations.push('Add your core technical skills (e.g. React, TypeScript, PostgreSQL).');
  }

  // 4. Projects (20 pts)
  const projList = data.projects || [];
  const projCount = projList.length;
  const has1Proj = projCount >= 1;
  const has2Proj = projCount >= 2;
  const hasLinks = projList.some((pr) => Boolean(pr.projectUrl || pr.githubUrl));

  const projCriteria = [
    { label: 'At least one project showcase', met: has1Proj, points: 10 },
    { label: 'Multiple projects (2+) demonstrating breadth', met: has2Proj, points: 6 },
    { label: 'Repository or live demo link provided', met: hasLinks, points: 4 },
  ];
  const projEarned = projCriteria.reduce((sum, c) => sum + (c.met ? c.points : 0), 0);
  categories.push({
    id: 'projects',
    name: 'Projects & Portfolio',
    weight: 20,
    earned: projEarned,
    description: 'Practical engineering and team capstone projects with links',
    status: projEarned === 20 ? 'complete' : projEarned > 0 ? 'partial' : 'empty',
    criteria: projCriteria,
  });

  if (has1Proj) completedItems.push(`${projCount} project(s) showcased`);
  else {
    missingItems.push('Add at least one technical project with description and tech stack');
    recommendations.push('Add your capstone or side projects to demonstrate practical engineering experience.');
  }

  if (!hasLinks && has1Proj) {
    missingItems.push('Attach GitHub or live demo URL to your projects');
    recommendations.push('Add GitHub or live demo links to your projects to improve recruiter credibility.');
  }

  // 5. Certifications (10 pts)
  const certList = data.certifications || [];
  const hasCert = certList.length > 0;
  const certCriteria = [
    { label: 'At least one professional certification or license', met: hasCert, points: 10 },
  ];
  const certEarned = certCriteria.reduce((sum, c) => sum + (c.met ? c.points : 0), 0);
  categories.push({
    id: 'certifications',
    name: 'Certifications & Credentials',
    weight: 10,
    earned: certEarned,
    description: 'Verified industry licenses and accredited course completions',
    status: certEarned === 10 ? 'complete' : 'empty',
    criteria: certCriteria,
  });

  if (hasCert) completedItems.push('Professional certification recorded');
  else {
    missingItems.push('Add a professional certification (AWS, Cisco, Coursera, etc.)');
    recommendations.push('Add certifications or complete CareerNexus courses to earn badges.');
  }

  // 6. Career Goals (10 pts)
  const goalsList = data.careerGoals || [];
  const hasGoal = goalsList.length > 0 && Boolean(goalsList[0].targetRole);
  const goalCriteria = [
    { label: 'Clear target career trajectory and industry specified', met: hasGoal, points: 10 },
  ];
  const goalEarned = goalCriteria.reduce((sum, c) => sum + (c.met ? c.points : 0), 0);
  categories.push({
    id: 'careerGoals',
    name: 'Career Trajectory & Goals',
    weight: 10,
    earned: goalEarned,
    description: 'Target job roles, desired industry, and development milestones',
    status: goalEarned === 10 ? 'complete' : 'empty',
    criteria: goalCriteria,
  });

  if (hasGoal) completedItems.push('Career goals and milestones defined');
  else {
    missingItems.push('Define your target role, industry, and timeline in Career Goals');
    recommendations.push('Set your career goals so the AI Job Bot can recommend matching opportunities.');
  }

  // Total Score calculation
  const totalScore = personalEarned + eduEarned + skillEarned + projEarned + certEarned + goalEarned;
  const percentage = Math.min(100, Math.max(0, totalScore));

  let level: ProfileStrengthResult['level'] = 'Needs Work';
  if (percentage >= 90) level = 'All-Star';
  else if (percentage >= 75) level = 'Strong';
  else if (percentage >= 50) level = 'Good';
  else if (percentage >= 30) level = 'Fair';

  return {
    score: percentage,
    percentage,
    level,
    categories,
    completedItems,
    missingItems,
    recommendations,
  };
}
