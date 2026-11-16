import { AppError } from '../middleware/errorHandler';
import { sanitizeText, validateSafeUrl } from '../utils/sanitize';

export function validateProfileUpdate(body: any) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Invalid request body. Expected object.', 400, 'INVALID_BODY');
  }

  if (body.gpa !== undefined && body.gpa !== null && body.gpa !== '') {
    const gpaNum = Number(body.gpa);
    if (isNaN(gpaNum) || gpaNum < 0 || gpaNum > 4.0) {
      throw new AppError('GPA must be a valid number between 0.00 and 4.00.', 400, 'INVALID_GPA');
    }
  }

  if (body.graduationYear !== undefined && body.graduationYear !== null && body.graduationYear !== '') {
    const yr = Number(body.graduationYear);
    if (isNaN(yr) || yr < 1950 || yr > 2050) {
      throw new AppError('Graduation year must be between 1950 and 2050.', 400, 'INVALID_GRAD_YEAR');
    }
  }

  return {
    fullName: body.fullName ? sanitizeText(body.fullName) : undefined,
    phone: body.phone !== undefined ? sanitizeText(body.phone) : undefined,
    headline: body.headline !== undefined ? sanitizeText(body.headline) : undefined,
    bio: body.bio !== undefined ? sanitizeText(body.bio) : undefined,
    university: body.university !== undefined ? sanitizeText(body.university) : undefined,
    major: body.major !== undefined ? sanitizeText(body.major) : undefined,
    gpa: body.gpa ? Number(body.gpa) : undefined,
    graduationYear: body.graduationYear ? Number(body.graduationYear) : undefined,
    targetRole: body.targetRole !== undefined ? sanitizeText(body.targetRole) : undefined,
    targetSalary: body.targetSalary !== undefined ? sanitizeText(body.targetSalary) : undefined,
    location: body.location !== undefined ? sanitizeText(body.location) : undefined,
    summaryText: body.summaryText !== undefined ? sanitizeText(body.summaryText) : undefined,
  };
}

export function validateEducation(body: any) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Invalid education payload.', 400, 'INVALID_PAYLOAD');
  }

  const institution = sanitizeText(body.institution);
  const degree = sanitizeText(body.degree);

  if (!institution || institution.length < 2) {
    throw new AppError('Institution name is required (min 2 characters).', 400, 'MISSING_INSTITUTION');
  }

  if (!degree || degree.length < 2) {
    throw new AppError('Degree is required (e.g. B.S. in Computer Science).', 400, 'MISSING_DEGREE');
  }

  if (!body.startDate) {
    throw new AppError('Start date is required.', 400, 'MISSING_START_DATE');
  }

  const startDate = new Date(body.startDate);
  if (isNaN(startDate.getTime())) {
    throw new AppError('Invalid start date format.', 400, 'INVALID_START_DATE');
  }

  let endDate: Date | undefined = undefined;
  if (body.endDate) {
    endDate = new Date(body.endDate);
    if (isNaN(endDate.getTime())) {
      throw new AppError('Invalid end date format.', 400, 'INVALID_END_DATE');
    }
    if (endDate < startDate) {
      throw new AppError('End date cannot be earlier than start date.', 400, 'INVALID_DATE_RANGE');
    }
  }

  return {
    institution,
    degree,
    fieldOfStudy: body.fieldOfStudy ? sanitizeText(body.fieldOfStudy) : '',
    startDate,
    endDate,
    grade: body.grade ? sanitizeText(body.grade) : '',
    activities: body.activities ? sanitizeText(body.activities) : '',
  };
}

export function validateSkill(body: any) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Invalid skill payload.', 400, 'INVALID_PAYLOAD');
  }

  const name = sanitizeText(body.name);
  if (!name || name.length < 1) {
    throw new AppError('Skill name is required.', 400, 'MISSING_SKILL_NAME');
  }

  const validProficiencies = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];
  let proficiency = String(body.proficiency || 'INTERMEDIATE').toUpperCase();
  if (!validProficiencies.includes(proficiency)) {
    proficiency = 'INTERMEDIATE';
  }

  const yearsExperience = body.yearsExperience !== undefined ? Math.max(0, Number(body.yearsExperience) || 0) : 1;

  return {
    name,
    category: body.category ? sanitizeText(body.category) : 'Technical',
    proficiency,
    yearsExperience,
  };
}

export function validateProject(body: any) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Invalid project payload.', 400, 'INVALID_PAYLOAD');
  }

  const title = sanitizeText(body.title);
  const description = sanitizeText(body.description);

  if (!title || title.length < 2) {
    throw new AppError('Project title is required (min 2 characters).', 400, 'MISSING_PROJECT_TITLE');
  }

  if (!description || description.length < 5) {
    throw new AppError('Project description is required (min 5 characters).', 400, 'MISSING_PROJECT_DESCRIPTION');
  }

  let techStack: string[] = [];
  if (Array.isArray(body.techStack)) {
    techStack = body.techStack.map((t: unknown) => sanitizeText(t)).filter(Boolean);
  } else if (typeof body.techStack === 'string') {
    techStack = body.techStack.split(',').map((t: string) => sanitizeText(t)).filter(Boolean);
  }

  const projectUrl = body.projectUrl ? validateSafeUrl(body.projectUrl, 'projectUrl') : '';
  const githubUrl = body.githubUrl ? validateSafeUrl(body.githubUrl, 'githubUrl') : '';

  return {
    title,
    role: body.role ? sanitizeText(body.role) : 'Contributor',
    description,
    techStack,
    projectUrl,
    githubUrl,
    startDate: body.startDate ? new Date(body.startDate) : undefined,
    endDate: body.endDate ? new Date(body.endDate) : undefined,
  };
}

export function validateCertification(body: any) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Invalid certification payload.', 400, 'INVALID_PAYLOAD');
  }

  const name = sanitizeText(body.name);
  const issuingOrganization = sanitizeText(body.issuingOrganization);

  if (!name || name.length < 2) {
    throw new AppError('Certification name is required.', 400, 'MISSING_CERT_NAME');
  }

  if (!issuingOrganization || issuingOrganization.length < 2) {
    throw new AppError('Issuing organization is required.', 400, 'MISSING_CERT_ISSUER');
  }

  const issueDate = body.issueDate ? new Date(body.issueDate) : new Date();
  const expirationDate = body.expirationDate ? new Date(body.expirationDate) : undefined;
  const credentialUrl = body.credentialUrl ? validateSafeUrl(body.credentialUrl, 'credentialUrl') : '';

  return {
    name,
    issuingOrganization,
    issueDate,
    expirationDate,
    credentialId: body.credentialId ? sanitizeText(body.credentialId) : '',
    credentialUrl,
  };
}

export function validateCareerGoal(body: any) {
  if (!body || typeof body !== 'object') {
    throw new AppError('Invalid career goal payload.', 400, 'INVALID_PAYLOAD');
  }

  const targetRole = sanitizeText(body.targetRole);
  if (!targetRole || targetRole.length < 2) {
    throw new AppError('Target role is required.', 400, 'MISSING_TARGET_ROLE');
  }

  let preferredLocations: string[] = [];
  if (Array.isArray(body.preferredLocations)) {
    preferredLocations = body.preferredLocations.map((l: unknown) => sanitizeText(l)).filter(Boolean);
  } else if (typeof body.preferredLocations === 'string') {
    preferredLocations = body.preferredLocations.split(',').map((l: string) => sanitizeText(l)).filter(Boolean);
  }

  return {
    targetRole,
    targetIndustry: body.targetIndustry ? sanitizeText(body.targetIndustry) : '',
    preferredLocations,
    targetSalaryMin: body.targetSalaryMin ? Number(body.targetSalaryMin) : undefined,
    targetSalaryMax: body.targetSalaryMax ? Number(body.targetSalaryMax) : undefined,
    timeline: body.timeline ? sanitizeText(body.timeline) : '6-12 months',
  };
}
