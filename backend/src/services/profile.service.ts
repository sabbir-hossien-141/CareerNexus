import { prisma, isDatabaseConnected } from '../config/db';
import { AppError } from '../middleware/errorHandler';
import { calculateProfileStrength, ProfileStrengthResult } from '../utils/profileStrength';

// In-Memory store for offline fallback / seed resilience
interface MemoryProfileStore {
  profile: any;
  education: any[];
  skills: any[];
  projects: any[];
  certifications: any[];
  careerGoals: any[];
}

const memoryProfiles: Map<string, MemoryProfileStore> = new Map();

// Standardized Skills Taxonomy catalog
export const SKILLS_TAXONOMY = [
  { id: 'sk_1', name: 'React', category: 'Frontend' },
  { id: 'sk_2', name: 'TypeScript', category: 'Frontend' },
  { id: 'sk_3', name: 'JavaScript', category: 'Frontend' },
  { id: 'sk_4', name: 'Tailwind CSS', category: 'Frontend' },
  { id: 'sk_5', name: 'Next.js', category: 'Frontend' },
  { id: 'sk_6', name: 'Node.js', category: 'Backend' },
  { id: 'sk_7', name: 'Express.js', category: 'Backend' },
  { id: 'sk_8', name: 'Python', category: 'Backend' },
  { id: 'sk_9', name: 'PostgreSQL', category: 'Database' },
  { id: 'sk_10', name: 'MongoDB', category: 'Database' },
  { id: 'sk_11', name: 'Prisma ORM', category: 'Database' },
  { id: 'sk_12', name: 'Docker', category: 'DevOps' },
  { id: 'sk_13', name: 'Git & GitHub', category: 'DevOps' },
  { id: 'sk_14', name: 'REST APIs', category: 'Backend' },
  { id: 'sk_15', name: 'Problem Solving', category: 'Soft Skills' },
  { id: 'sk_16', name: 'Team Collaboration', category: 'Soft Skills' },
  { id: 'sk_17', name: 'Machine Learning', category: 'AI / Data' },
  { id: 'sk_18', name: 'Gemini AI API', category: 'AI / Data' },
];

function initSeedProfile(userId: string): MemoryProfileStore {
  return {
    profile: {
      userId,
      headline: 'Senior Computer Science Student & Aspiring Full-Stack Engineer',
      bio: 'Enthusiastic software engineering senior with a solid foundation in modern full-stack web development, clean API architecture, and database design. Looking for a Summer 2026 software engineer role.',
      phone: '+1 (555) 432-8765',
      location: 'San Francisco, CA',
      currentUniversity: 'State University of Technology',
      major: 'Computer Science',
      graduationYear: 2026,
      gpa: 3.88,
      targetRole: 'Full Stack Software Engineer',
      targetSalary: '$95,000 - $120,000',
      summaryText: 'Senior software engineering student proficient in React, Node.js, and PostgreSQL.',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
    education: [
      {
        id: 'edu_01',
        userId,
        institution: 'State University of Technology',
        degree: 'Bachelor of Science',
        fieldOfStudy: 'Computer Science & Software Engineering',
        startDate: new Date('2022-09-01'),
        endDate: new Date('2026-06-15'),
        grade: '3.88 / 4.00 (Dean’s Honor List)',
        activities: 'Lead Mentor at University Web Guild, ACM Student Chapter Officer',
      },
      {
        id: 'edu_02',
        userId,
        institution: 'Metropolitan High School',
        degree: 'High School Diploma',
        fieldOfStudy: 'Honors Science & Mathematics',
        startDate: new Date('2018-09-01'),
        endDate: new Date('2022-06-01'),
        grade: 'Top 5%',
        activities: 'Robotics Club Captain',
      },
    ],
    skills: [
      { id: 'sks_01', userId, name: 'React', category: 'Frontend', proficiency: 'EXPERT', yearsExperience: 3 },
      { id: 'sks_02', userId, name: 'TypeScript', category: 'Frontend', proficiency: 'ADVANCED', yearsExperience: 2 },
      { id: 'sks_03', userId, name: 'Node.js', category: 'Backend', proficiency: 'ADVANCED', yearsExperience: 2 },
      { id: 'sks_04', userId, name: 'PostgreSQL', category: 'Database', proficiency: 'INTERMEDIATE', yearsExperience: 2 },
      { id: 'sks_05', userId, name: 'Tailwind CSS', category: 'Frontend', proficiency: 'EXPERT', yearsExperience: 2 },
      { id: 'sks_06', userId, name: 'Docker', category: 'DevOps', proficiency: 'BEGINNER', yearsExperience: 1 },
    ],
    projects: [
      {
        id: 'proj_01',
        userId,
        title: 'CareerNexus Platform',
        role: 'Full Stack Lead',
        description: 'Engineered a unified student career development web platform featuring dynamic CV compilation, skill-gap analysis, and mock recruitment matching.',
        techStack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
        projectUrl: 'https://careernexus.edu',
        githubUrl: 'https://github.com/nexus/careernexus',
        startDate: new Date('2025-09-01'),
        endDate: new Date('2026-04-01'),
      },
      {
        id: 'proj_02',
        userId,
        title: 'Cloud Distributed Job Scheduler',
        role: 'Backend Developer',
        description: 'Built a fault-tolerant job dispatching daemon with Redis locks and worker pooling handling 10,000 tasks/min.',
        techStack: ['Node.js', 'Redis', 'Docker'],
        projectUrl: '',
        githubUrl: 'https://github.com/alexmorgan/cloud-scheduler',
        startDate: new Date('2024-03-01'),
        endDate: new Date('2024-08-01'),
      },
    ],
    certifications: [
      {
        id: 'cert_01',
        userId,
        name: 'AWS Certified Cloud Practitioner',
        issuingOrganization: 'Amazon Web Services',
        issueDate: new Date('2024-11-15'),
        expirationDate: new Date('2027-11-15'),
        credentialId: 'AWS-CCP-987211',
        credentialUrl: 'https://aws.amazon.com/verification',
      },
    ],
    careerGoals: [
      {
        id: 'goal_01',
        userId,
        targetRole: 'Full Stack Software Engineer',
        targetIndustry: 'Enterprise SaaS & Cloud Infrastructure',
        preferredLocations: ['San Francisco, CA', 'Seattle, WA', 'Remote'],
        targetSalaryMin: 95000,
        targetSalaryMax: 120000,
        timeline: 'Immediate post-graduation (June 2026)',
      },
    ],
  };
}

// Pre-seed demo student user
memoryProfiles.set('usr_student_01', initSeedProfile('usr_student_01'));

function getOrCreateMemoryStore(userId: string): MemoryProfileStore {
  if (!memoryProfiles.has(userId)) {
    memoryProfiles.set(userId, {
      profile: { userId },
      education: [],
      skills: [],
      projects: [],
      certifications: [],
      careerGoals: [],
    });
  }
  return memoryProfiles.get(userId)!;
}

export const profileService = {
  /**
   * Get Full Profile with sub-records and calculated strength
   */
  async getProfile(userId: string) {
    const isDbLive = await isDatabaseConnected();

    if (isDbLive) {
      try {
        let seeker = await prisma.jobSeekerProfile.findUnique({
          where: { userId },
          include: {
            user: { select: { id: true, email: true, fullName: true, role: true } },
            education: { orderBy: { startDate: 'desc' } },
            skills: { include: { skill: true } },
            projects: { orderBy: { startDate: 'desc' } },
            certifications: { orderBy: { issueDate: 'desc' } },
            careerGoals: true,
          },
        });

        if (!seeker) {
          // Auto-create blank seeker profile for student role
          seeker = await prisma.jobSeekerProfile.create({
            data: { userId },
            include: {
              user: { select: { id: true, email: true, fullName: true, role: true } },
              education: true,
              skills: { include: { skill: true } },
              projects: true,
              certifications: true,
              careerGoals: true,
            },
          });
        }

        const mappedSkills = seeker.skills.map((s: any) => ({
          id: s.id,
          name: s.skill.name,
          category: s.skill.category || 'Technical',
          proficiency: s.proficiency,
          yearsExperience: s.yearsExperience || 1,
        }));

        const strength: ProfileStrengthResult = calculateProfileStrength({
          personalProfile: {
            fullName: seeker.user?.fullName,
            headline: seeker.headline || undefined,
            bio: seeker.bio || undefined,
            phone: seeker.phone || undefined,
            location: seeker.preferredLocation || undefined,
            university: seeker.currentUniversity || undefined,
            major: seeker.major || undefined,
            gpa: seeker.gpa || undefined,
            graduationYear: seeker.graduationYear || undefined,
            targetRole: seeker.targetRole || undefined,
            targetSalary: seeker.targetSalary || undefined,
          },
          education: seeker.education,
          skills: mappedSkills,
          projects: seeker.projects.map((p: any) => ({
            ...p,
            description: p.description || undefined,
          })),
          certifications: seeker.certifications,
          careerGoals: seeker.careerGoals.map((g: any) => ({
            ...g,
            targetIndustry: g.targetIndustry || undefined,
          })),
        });

        return {
          id: seeker.id,
          userId: seeker.userId,
          email: seeker.user?.email,
          fullName: seeker.user?.fullName,
          phone: seeker.phone,
          headline: seeker.headline,
          bio: seeker.bio,
          avatarUrl: seeker.avatarUrl,
          university: seeker.currentUniversity,
          major: seeker.major,
          graduationYear: seeker.graduationYear,
          gpa: seeker.gpa,
          targetRole: seeker.targetRole,
          targetSalary: seeker.targetSalary,
          location: seeker.preferredLocation,
          summaryText: seeker.summaryText,
          education: seeker.education,
          skills: mappedSkills,
          projects: seeker.projects,
          certifications: seeker.certifications,
          careerGoals: seeker.careerGoals,
          profileStrength: strength,
        };
      } catch (err) {
        console.warn('Prisma getProfile error, falling back to memory store:', err);
      }
    }

    // In-memory fallback
    const store = getOrCreateMemoryStore(userId);
    const p = store.profile;

    const strength: ProfileStrengthResult = calculateProfileStrength({
      personalProfile: {
        headline: p.headline,
        bio: p.bio,
        phone: p.phone,
        location: p.location,
        university: p.currentUniversity,
        major: p.major,
        gpa: p.gpa,
        graduationYear: p.graduationYear,
        targetRole: p.targetRole,
        targetSalary: p.targetSalary,
      },
      education: store.education,
      skills: store.skills,
      projects: store.projects,
      certifications: store.certifications,
      careerGoals: store.careerGoals,
    });

    return {
      id: `prof_${userId}`,
      userId,
      email: p.email || 'student@careernexus.edu',
      fullName: p.fullName || 'Alex Morgan',
      phone: p.phone,
      headline: p.headline,
      bio: p.bio,
      avatarUrl: p.avatarUrl,
      university: p.currentUniversity,
      major: p.major,
      graduationYear: p.graduationYear,
      gpa: p.gpa,
      targetRole: p.targetRole,
      targetSalary: p.targetSalary,
      location: p.location,
      summaryText: p.summaryText,
      education: store.education,
      skills: store.skills,
      projects: store.projects,
      certifications: store.certifications,
      careerGoals: store.careerGoals,
      profileStrength: strength,
    };
  },

  /**
   * Update Personal Profile details
   */
  async updateProfile(userId: string, data: any) {
    const isDbLive = await isDatabaseConnected();

    if (isDbLive) {
      try {
        if (data.fullName) {
          await prisma.user.update({
            where: { id: userId },
            data: { fullName: data.fullName },
          });
        }

        const updated = await prisma.jobSeekerProfile.upsert({
          where: { userId },
          update: {
            phone: data.phone,
            headline: data.headline,
            bio: data.bio,
            currentUniversity: data.university,
            major: data.major,
            gpa: data.gpa,
            graduationYear: data.graduationYear,
            targetRole: data.targetRole,
            targetSalary: data.targetSalary,
            preferredLocation: data.location,
            summaryText: data.summaryText,
          },
          create: {
            userId,
            phone: data.phone,
            headline: data.headline,
            bio: data.bio,
            currentUniversity: data.university,
            major: data.major,
            gpa: data.gpa,
            graduationYear: data.graduationYear,
            targetRole: data.targetRole,
            targetSalary: data.targetSalary,
            preferredLocation: data.location,
            summaryText: data.summaryText,
          },
        });

        return this.getProfile(userId);
      } catch (err) {
        console.warn('Prisma updateProfile error, fallback to memory store:', err);
      }
    }

    const store = getOrCreateMemoryStore(userId);
    store.profile = {
      ...store.profile,
      ...(data.fullName && { fullName: data.fullName }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.headline !== undefined && { headline: data.headline }),
      ...(data.bio !== undefined && { bio: data.bio }),
      ...(data.university !== undefined && { currentUniversity: data.university }),
      ...(data.major !== undefined && { major: data.major }),
      ...(data.gpa !== undefined && { gpa: data.gpa }),
      ...(data.graduationYear !== undefined && { graduationYear: data.graduationYear }),
      ...(data.targetRole !== undefined && { targetRole: data.targetRole }),
      ...(data.targetSalary !== undefined && { targetSalary: data.targetSalary }),
      ...(data.location !== undefined && { location: data.location }),
      ...(data.summaryText !== undefined && { summaryText: data.summaryText }),
    };

    return this.getProfile(userId);
  },

  // ----------------------------------------------------
  // Education CRUD
  // ----------------------------------------------------
  async addEducation(userId: string, data: any) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        let seeker = await prisma.jobSeekerProfile.findUnique({ where: { userId } });
        if (!seeker) {
          seeker = await prisma.jobSeekerProfile.create({ data: { userId } });
        }
        const created = await prisma.education.create({
          data: {
            jobSeekerId: seeker.id,
            institution: data.institution,
            degree: data.degree,
            fieldOfStudy: data.fieldOfStudy,
            startDate: data.startDate,
            endDate: data.endDate,
            grade: data.grade,
            activities: data.activities,
          },
        });
        return created;
      } catch (err) {
        console.warn('Prisma addEducation error:', err);
      }
    }

    const store = getOrCreateMemoryStore(userId);
    const newEdu = {
      id: `edu_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      ...data,
      createdAt: new Date(),
    };
    store.education.unshift(newEdu);
    return newEdu;
  },

  async updateEducation(userId: string, eduId: string, data: any) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        const existing = await prisma.education.findUnique({
          where: { id: eduId },
          include: { jobSeeker: true },
        });
        if (!existing) {
          throw new AppError('Education record not found.', 404, 'NOT_FOUND');
        }
        if (existing.jobSeeker.userId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        const updated = await prisma.education.update({
          where: { id: eduId },
          data: {
            institution: data.institution,
            degree: data.degree,
            fieldOfStudy: data.fieldOfStudy,
            startDate: data.startDate,
            endDate: data.endDate,
            grade: data.grade,
            activities: data.activities,
          },
        });
        return updated;
      } catch (err) {
        if (err instanceof AppError) throw err;
        console.warn('Prisma updateEducation error:', err);
      }
    }

    // Memory fallback & cross-user verification
    for (const [storeUserId, s] of memoryProfiles.entries()) {
      const idx = s.education.findIndex((e) => e.id === eduId);
      if (idx !== -1) {
        if (storeUserId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        s.education[idx] = { ...s.education[idx], ...data, updatedAt: new Date() };
        return s.education[idx];
      }
    }
    throw new AppError('Education record not found.', 404, 'NOT_FOUND');
  },

  async deleteEducation(userId: string, eduId: string) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        const existing = await prisma.education.findUnique({
          where: { id: eduId },
          include: { jobSeeker: true },
        });
        if (!existing) {
          throw new AppError('Education record not found.', 404, 'NOT_FOUND');
        }
        if (existing.jobSeeker.userId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        await prisma.education.delete({ where: { id: eduId } });
        return { success: true, message: 'Education record deleted successfully.' };
      } catch (err) {
        if (err instanceof AppError) throw err;
        console.warn('Prisma deleteEducation error:', err);
      }
    }

    for (const [storeUserId, s] of memoryProfiles.entries()) {
      const idx = s.education.findIndex((e) => e.id === eduId);
      if (idx !== -1) {
        if (storeUserId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        s.education.splice(idx, 1);
        return { success: true, message: 'Education record deleted successfully.' };
      }
    }
    throw new AppError('Education record not found.', 404, 'NOT_FOUND');
  },

  // ----------------------------------------------------
  // Skills CRUD
  // ----------------------------------------------------
  async addSkill(userId: string, data: any) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        let seeker = await prisma.jobSeekerProfile.findUnique({ where: { userId } });
        if (!seeker) seeker = await prisma.jobSeekerProfile.create({ data: { userId } });

        // Upsert skill into taxonomy
        const skillRecord = await prisma.skill.upsert({
          where: { name: data.name },
          update: { category: data.category },
          create: { name: data.name, category: data.category },
        });

        // Link skill to seeker
        const created = await prisma.jobSeekerSkill.upsert({
          where: {
            jobSeekerId_skillId: {
              jobSeekerId: seeker.id,
              skillId: skillRecord.id,
            },
          },
          update: {
            proficiency: data.proficiency,
            yearsExperience: data.yearsExperience,
          },
          create: {
            jobSeekerId: seeker.id,
            skillId: skillRecord.id,
            proficiency: data.proficiency,
            yearsExperience: data.yearsExperience,
          },
          include: { skill: true },
        });

        return {
          id: created.id,
          name: created.skill.name,
          category: created.skill.category,
          proficiency: created.proficiency,
          yearsExperience: created.yearsExperience,
        };
      } catch (err) {
        console.warn('Prisma addSkill error:', err);
      }
    }

    const store = getOrCreateMemoryStore(userId);
    const existingIdx = store.skills.findIndex((s) => s.name.toLowerCase() === data.name.toLowerCase());
    if (existingIdx !== -1) {
      store.skills[existingIdx] = {
        ...store.skills[existingIdx],
        ...data,
      };
      return store.skills[existingIdx];
    }

    const newSkill = {
      id: `sks_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId,
      ...data,
    };
    store.skills.push(newSkill);
    return newSkill;
  },

  async updateSkill(userId: string, skillId: string, data: any) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        const existing = await prisma.jobSeekerSkill.findUnique({
          where: { id: skillId },
          include: { jobSeeker: true, skill: true },
        });
        if (!existing) throw new AppError('Skill not found.', 404, 'NOT_FOUND');
        if (existing.jobSeeker.userId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }

        const updated = await prisma.jobSeekerSkill.update({
          where: { id: skillId },
          data: {
            proficiency: data.proficiency,
            yearsExperience: data.yearsExperience,
          },
          include: { skill: true },
        });
        return {
          id: updated.id,
          name: updated.skill.name,
          category: updated.skill.category,
          proficiency: updated.proficiency,
          yearsExperience: updated.yearsExperience,
        };
      } catch (err) {
        if (err instanceof AppError) throw err;
        console.warn('Prisma updateSkill error:', err);
      }
    }

    for (const [storeUserId, s] of memoryProfiles.entries()) {
      const idx = s.skills.findIndex((sk) => sk.id === skillId);
      if (idx !== -1) {
        if (storeUserId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        s.skills[idx] = { ...s.skills[idx], ...data };
        return s.skills[idx];
      }
    }
    throw new AppError('Skill not found.', 404, 'NOT_FOUND');
  },

  async deleteSkill(userId: string, skillId: string) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        const existing = await prisma.jobSeekerSkill.findUnique({
          where: { id: skillId },
          include: { jobSeeker: true },
        });
        if (!existing) throw new AppError('Skill not found.', 404, 'NOT_FOUND');
        if (existing.jobSeeker.userId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        await prisma.jobSeekerSkill.delete({ where: { id: skillId } });
        return { success: true, message: 'Skill removed successfully.' };
      } catch (err) {
        if (err instanceof AppError) throw err;
        console.warn('Prisma deleteSkill error:', err);
      }
    }

    for (const [storeUserId, s] of memoryProfiles.entries()) {
      const idx = s.skills.findIndex((sk) => sk.id === skillId);
      if (idx !== -1) {
        if (storeUserId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        s.skills.splice(idx, 1);
        return { success: true, message: 'Skill removed successfully.' };
      }
    }
    throw new AppError('Skill not found.', 404, 'NOT_FOUND');
  },

  // ----------------------------------------------------
  // Projects CRUD
  // ----------------------------------------------------
  async addProject(userId: string, data: any) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        let seeker = await prisma.jobSeekerProfile.findUnique({ where: { userId } });
        if (!seeker) seeker = await prisma.jobSeekerProfile.create({ data: { userId } });

        const created = await prisma.project.create({
          data: {
            jobSeekerId: seeker.id,
            title: data.title,
            role: data.role,
            description: data.description,
            techStack: data.techStack,
            projectUrl: data.projectUrl,
            githubUrl: data.githubUrl,
            startDate: data.startDate,
            endDate: data.endDate,
          },
        });
        return created;
      } catch (err) {
        console.warn('Prisma addProject error:', err);
      }
    }

    const store = getOrCreateMemoryStore(userId);
    const newProj = {
      id: `proj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId,
      ...data,
      createdAt: new Date(),
    };
    store.projects.unshift(newProj);
    return newProj;
  },

  async updateProject(userId: string, projectId: string, data: any) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        const existing = await prisma.project.findUnique({
          where: { id: projectId },
          include: { jobSeeker: true },
        });
        if (!existing) throw new AppError('Project not found.', 404, 'NOT_FOUND');
        if (existing.jobSeeker.userId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }

        const updated = await prisma.project.update({
          where: { id: projectId },
          data: {
            title: data.title,
            role: data.role,
            description: data.description,
            techStack: data.techStack,
            projectUrl: data.projectUrl,
            githubUrl: data.githubUrl,
            startDate: data.startDate,
            endDate: data.endDate,
          },
        });
        return updated;
      } catch (err) {
        if (err instanceof AppError) throw err;
        console.warn('Prisma updateProject error:', err);
      }
    }

    for (const [storeUserId, s] of memoryProfiles.entries()) {
      const idx = s.projects.findIndex((p) => p.id === projectId);
      if (idx !== -1) {
        if (storeUserId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        s.projects[idx] = { ...s.projects[idx], ...data, updatedAt: new Date() };
        return s.projects[idx];
      }
    }
    throw new AppError('Project not found.', 404, 'NOT_FOUND');
  },

  async deleteProject(userId: string, projectId: string) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        const existing = await prisma.project.findUnique({
          where: { id: projectId },
          include: { jobSeeker: true },
        });
        if (!existing) throw new AppError('Project not found.', 404, 'NOT_FOUND');
        if (existing.jobSeeker.userId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        await prisma.project.delete({ where: { id: projectId } });
        return { success: true, message: 'Project removed successfully.' };
      } catch (err) {
        if (err instanceof AppError) throw err;
        console.warn('Prisma deleteProject error:', err);
      }
    }

    for (const [storeUserId, s] of memoryProfiles.entries()) {
      const idx = s.projects.findIndex((p) => p.id === projectId);
      if (idx !== -1) {
        if (storeUserId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        s.projects.splice(idx, 1);
        return { success: true, message: 'Project removed successfully.' };
      }
    }
    throw new AppError('Project not found.', 404, 'NOT_FOUND');
  },

  // ----------------------------------------------------
  // Certifications CRUD
  // ----------------------------------------------------
  async addCertification(userId: string, data: any) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        let seeker = await prisma.jobSeekerProfile.findUnique({ where: { userId } });
        if (!seeker) seeker = await prisma.jobSeekerProfile.create({ data: { userId } });

        const created = await prisma.certification.create({
          data: {
            jobSeekerId: seeker.id,
            name: data.name,
            issuingOrganization: data.issuingOrganization,
            issueDate: data.issueDate,
            expirationDate: data.expirationDate,
            credentialId: data.credentialId,
            credentialUrl: data.credentialUrl,
          },
        });
        return created;
      } catch (err) {
        console.warn('Prisma addCertification error:', err);
      }
    }

    const store = getOrCreateMemoryStore(userId);
    const newCert = {
      id: `cert_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId,
      ...data,
      createdAt: new Date(),
    };
    store.certifications.unshift(newCert);
    return newCert;
  },

  async updateCertification(userId: string, certId: string, data: any) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        const existing = await prisma.certification.findUnique({
          where: { id: certId },
          include: { jobSeeker: true },
        });
        if (!existing) throw new AppError('Certification not found.', 404, 'NOT_FOUND');
        if (existing.jobSeeker.userId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }

        const updated = await prisma.certification.update({
          where: { id: certId },
          data: {
            name: data.name,
            issuingOrganization: data.issuingOrganization,
            issueDate: data.issueDate,
            expirationDate: data.expirationDate,
            credentialId: data.credentialId,
            credentialUrl: data.credentialUrl,
          },
        });
        return updated;
      } catch (err) {
        if (err instanceof AppError) throw err;
        console.warn('Prisma updateCertification error:', err);
      }
    }

    for (const [storeUserId, s] of memoryProfiles.entries()) {
      const idx = s.certifications.findIndex((c) => c.id === certId);
      if (idx !== -1) {
        if (storeUserId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        s.certifications[idx] = { ...s.certifications[idx], ...data };
        return s.certifications[idx];
      }
    }
    throw new AppError('Certification not found.', 404, 'NOT_FOUND');
  },

  async deleteCertification(userId: string, certId: string) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        const existing = await prisma.certification.findUnique({
          where: { id: certId },
          include: { jobSeeker: true },
        });
        if (!existing) throw new AppError('Certification not found.', 404, 'NOT_FOUND');
        if (existing.jobSeeker.userId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        await prisma.certification.delete({ where: { id: certId } });
        return { success: true, message: 'Certification removed successfully.' };
      } catch (err) {
        if (err instanceof AppError) throw err;
        console.warn('Prisma deleteCertification error:', err);
      }
    }

    for (const [storeUserId, s] of memoryProfiles.entries()) {
      const idx = s.certifications.findIndex((c) => c.id === certId);
      if (idx !== -1) {
        if (storeUserId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        s.certifications.splice(idx, 1);
        return { success: true, message: 'Certification removed successfully.' };
      }
    }
    throw new AppError('Certification not found.', 404, 'NOT_FOUND');
  },

  // ----------------------------------------------------
  // Career Goals CRUD
  // ----------------------------------------------------
  async addCareerGoal(userId: string, data: any) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        let seeker = await prisma.jobSeekerProfile.findUnique({ where: { userId } });
        if (!seeker) seeker = await prisma.jobSeekerProfile.create({ data: { userId } });

        const created = await prisma.careerGoal.create({
          data: {
            jobSeekerId: seeker.id,
            targetRole: data.targetRole,
            targetIndustry: data.targetIndustry,
            preferredLocations: data.preferredLocations,
            targetSalaryMin: data.targetSalaryMin,
            targetSalaryMax: data.targetSalaryMax,
            timeline: data.timeline,
          },
        });
        return created;
      } catch (err) {
        console.warn('Prisma addCareerGoal error:', err);
      }
    }

    const store = getOrCreateMemoryStore(userId);
    const newGoal = {
      id: `goal_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      userId,
      ...data,
      createdAt: new Date(),
    };
    store.careerGoals.unshift(newGoal);
    return newGoal;
  },

  async updateCareerGoal(userId: string, goalId: string, data: any) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        const existing = await prisma.careerGoal.findUnique({
          where: { id: goalId },
          include: { jobSeeker: true },
        });
        if (!existing) throw new AppError('Career goal not found.', 404, 'NOT_FOUND');
        if (existing.jobSeeker.userId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }

        const updated = await prisma.careerGoal.update({
          where: { id: goalId },
          data: {
            targetRole: data.targetRole,
            targetIndustry: data.targetIndustry,
            preferredLocations: data.preferredLocations,
            targetSalaryMin: data.targetSalaryMin,
            targetSalaryMax: data.targetSalaryMax,
            timeline: data.timeline,
          },
        });
        return updated;
      } catch (err) {
        if (err instanceof AppError) throw err;
        console.warn('Prisma updateCareerGoal error:', err);
      }
    }

    for (const [storeUserId, s] of memoryProfiles.entries()) {
      const idx = s.careerGoals.findIndex((g) => g.id === goalId);
      if (idx !== -1) {
        if (storeUserId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        s.careerGoals[idx] = { ...s.careerGoals[idx], ...data, updatedAt: new Date() };
        return s.careerGoals[idx];
      }
    }
    throw new AppError('Career goal not found.', 404, 'NOT_FOUND');
  },

  async deleteCareerGoal(userId: string, goalId: string) {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        const existing = await prisma.careerGoal.findUnique({
          where: { id: goalId },
          include: { jobSeeker: true },
        });
        if (!existing) throw new AppError('Career goal not found.', 404, 'NOT_FOUND');
        if (existing.jobSeeker.userId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        await prisma.careerGoal.delete({ where: { id: goalId } });
        return { success: true, message: 'Career goal removed successfully.' };
      } catch (err) {
        if (err instanceof AppError) throw err;
        console.warn('Prisma deleteCareerGoal error:', err);
      }
    }

    for (const [storeUserId, s] of memoryProfiles.entries()) {
      const idx = s.careerGoals.findIndex((g) => g.id === goalId);
      if (idx !== -1) {
        if (storeUserId !== userId) {
          throw new AppError('Cross-user access denied. You do not own this record.', 403, 'FORBIDDEN_RESOURCE');
        }
        s.careerGoals.splice(idx, 1);
        return { success: true, message: 'Career goal removed successfully.' };
      }
    }
    throw new AppError('Career goal not found.', 404, 'NOT_FOUND');
  },

  /**
   * Return standardized skills taxonomy
   */
  async getSkillsTaxonomy() {
    const isDbLive = await isDatabaseConnected();
    if (isDbLive) {
      try {
        const skills = await prisma.skill.findMany({
          orderBy: { name: 'asc' },
        });
        if (skills.length > 0) return skills;
      } catch (err) {
        console.warn('Prisma getSkillsTaxonomy error:', err);
      }
    }
    return SKILLS_TAXONOMY;
  },
};
