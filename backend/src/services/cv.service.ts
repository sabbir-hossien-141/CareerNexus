import { prisma, isDatabaseConnected } from '../config/db';
import { profileService } from './profile.service';
import { AppError } from '../middleware/errorHandler';
import { generateCVPdf, CVProfileData, CVPdfOptions } from '../utils/pdfGenerator';

interface MemoryCV {
  id: string;
  userId: string;
  title: string;
  summaryText: string;
  sectionOrder: string[];
  selectedSections: string[];
  theme: string;
  includePhone: boolean;
  includeGpa: boolean;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const memoryCVs: Map<string, MemoryCV> = new Map();

// Default section list
const DEFAULT_SECTIONS = ['summary', 'education', 'skills', 'projects', 'certifications'];

function getOrCreateMemoryCV(userId: string, defaultSummary?: string): MemoryCV {
  if (!memoryCVs.has(userId)) {
    memoryCVs.set(userId, {
      id: `cv_${userId}`,
      userId,
      title: 'Primary Capstone Resume',
      summaryText:
        defaultSummary ||
        'Senior software engineering student with proven project leadership in modern full-stack web applications, scalable REST APIs, and database modeling.',
      sectionOrder: [...DEFAULT_SECTIONS],
      selectedSections: [...DEFAULT_SECTIONS],
      theme: 'modern',
      includePhone: true,
      includeGpa: true,
      isDefault: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
  return memoryCVs.get(userId)!;
}

export const cvService = {
  /**
   * Retrieve CV configuration along with populated candidate profile data for live preview
   */
  async getCV(userId: string) {
    const profile = await profileService.getProfile(userId);
    const isDbLive = await isDatabaseConnected();

    let cvConfig: any = null;

    if (isDbLive && prisma) {
      try {
        let seeker = await prisma.jobSeekerProfile.findUnique({ where: { userId } });
        if (!seeker) {
          seeker = await prisma.jobSeekerProfile.create({ data: { userId } });
        }

        let existingCV = await prisma.cV.findFirst({
          where: { jobSeekerId: seeker.id, isDefault: true },
        });

        if (!existingCV) {
          existingCV = await prisma.cV.create({
            data: {
              jobSeekerId: seeker.id,
              title: 'Primary Capstone Resume',
              summaryText: profile.summaryText || profile.bio || '',
              sectionOrder: DEFAULT_SECTIONS,
              selectedSections: DEFAULT_SECTIONS,
              theme: 'modern',
              includePhone: true,
              includeGpa: true,
              isDefault: true,
            },
          });
        }

        cvConfig = existingCV;
      } catch (err) {
        console.warn('Prisma getCV error, falling back to memory store:', err);
      }
    }

    if (!cvConfig) {
      cvConfig = getOrCreateMemoryCV(userId, profile.summaryText || profile.bio);
    }

    // Ensure selectedSections has defaults if empty
    if (!cvConfig.selectedSections || cvConfig.selectedSections.length === 0) {
      cvConfig.selectedSections = [...DEFAULT_SECTIONS];
    }
    if (!cvConfig.sectionOrder || cvConfig.sectionOrder.length === 0) {
      cvConfig.sectionOrder = [...DEFAULT_SECTIONS];
    }

    const cvProfileData: CVProfileData = {
      fullName: profile.fullName || 'Candidate',
      email: profile.email || '',
      phone: profile.phone,
      location: profile.location,
      headline: profile.headline,
      summaryText: cvConfig.summaryText || profile.summaryText || profile.bio,
      university: profile.university,
      major: profile.major,
      gpa: profile.gpa,
      education: profile.education?.map((e: any) => ({
        id: e.id,
        institution: e.institution,
        degree: e.degree,
        fieldOfStudy: e.fieldOfStudy,
        startDate: e.startDate ? String(e.startDate).substring(0, 10) : '',
        endDate: e.endDate ? String(e.endDate).substring(0, 10) : '',
        grade: e.grade,
        activities: e.activities,
      })),
      skills: profile.skills?.map((s: any) => ({
        id: s.id,
        name: s.name,
        category: s.category,
        proficiency: s.proficiency,
        level: s.level,
        yearsExperience: s.yearsExperience,
      })),
      projects: profile.projects?.map((p: any) => ({
        id: p.id,
        title: p.title,
        role: p.role,
        description: p.description,
        techStack: p.techStack,
        projectUrl: p.projectUrl,
        githubUrl: p.githubUrl,
        startDate: p.startDate ? String(p.startDate).substring(0, 10) : '',
        endDate: p.endDate ? String(p.endDate).substring(0, 10) : '',
      })),
      certifications: profile.certifications?.map((c: any) => ({
        id: c.id,
        name: c.name,
        issuingOrganization: c.issuingOrganization,
        issueDate: c.issueDate ? String(c.issueDate).substring(0, 10) : '',
        expirationDate: c.expirationDate ? String(c.expirationDate).substring(0, 10) : undefined,
        credentialId: c.credentialId,
        credentialUrl: c.credentialUrl,
      })),
      careerGoals: profile.careerGoals?.map((g: any) => ({
        id: g.id,
        targetRole: g.targetRole,
        targetIndustry: g.targetIndustry,
        timeline: g.timeline,
        preferredLocations: g.preferredLocations,
      })),
    };

    return {
      cv: cvConfig,
      profile: cvProfileData,
      isProfileComplete: Boolean(
        profile.fullName && profile.education?.length > 0 && profile.skills?.length > 0
      ),
      profileStrength: profile.profileStrength,
    };
  },

  /**
   * Save or update complete CV configuration
   */
  async saveCV(userId: string, data: any) {
    let normalizedSectionOrder = data.sectionOrder;
    if (normalizedSectionOrder !== undefined) {
      if (!Array.isArray(normalizedSectionOrder)) {
        throw new AppError('sectionOrder must be an array of section names.', 400, 'VALIDATION_ERROR');
      }
      normalizedSectionOrder = normalizedSectionOrder.map((s: unknown) => String(s).trim()).filter(Boolean);
    }

    let normalizedSelectedSections = data.selectedSections;
    if (normalizedSelectedSections !== undefined) {
      if (Array.isArray(normalizedSelectedSections)) {
        normalizedSelectedSections = normalizedSelectedSections.map((s: unknown) => String(s).trim()).filter(Boolean);
      } else if (normalizedSelectedSections && typeof normalizedSelectedSections === 'object') {
        normalizedSelectedSections = Object.keys(normalizedSelectedSections).filter((k) =>
          Boolean(normalizedSelectedSections[k])
        );
      } else {
        throw new AppError('selectedSections must be an array or section toggle map.', 400, 'VALIDATION_ERROR');
      }
    }

    const isDbLive = await isDatabaseConnected();

    if (isDbLive && prisma) {
      try {
        let seeker = await prisma.jobSeekerProfile.findUnique({ where: { userId } });
        if (!seeker) {
          seeker = await prisma.jobSeekerProfile.create({ data: { userId } });
        }

        let existingCV = await prisma.cV.findFirst({
          where: { jobSeekerId: seeker.id, isDefault: true },
        });

        if (existingCV) {
          const updated = await prisma.cV.update({
            where: { id: existingCV.id },
            data: {
              title: data.title !== undefined ? data.title : existingCV.title,
              summaryText: data.summaryText !== undefined ? data.summaryText : existingCV.summaryText,
              sectionOrder: normalizedSectionOrder || existingCV.sectionOrder,
              selectedSections: normalizedSelectedSections || existingCV.selectedSections,
              theme: data.theme || existingCV.theme,
              includePhone: data.includePhone !== undefined ? Boolean(data.includePhone) : existingCV.includePhone,
              includeGpa: data.includeGpa !== undefined ? Boolean(data.includeGpa) : existingCV.includeGpa,
            },
          });
          return updated;
        } else {
          const created = await prisma.cV.create({
            data: {
              jobSeekerId: seeker.id,
              title: data.title || 'Primary Capstone Resume',
              summaryText: data.summaryText || '',
              sectionOrder: normalizedSectionOrder || DEFAULT_SECTIONS,
              selectedSections: normalizedSelectedSections || DEFAULT_SECTIONS,
              theme: data.theme || 'modern',
              includePhone: data.includePhone !== undefined ? Boolean(data.includePhone) : true,
              includeGpa: data.includeGpa !== undefined ? Boolean(data.includeGpa) : true,
              isDefault: true,
            },
          });
          return created;
        }
      } catch (err) {
        console.warn('Prisma saveCV error, using memory store:', err);
      }
    }

    const memCV = getOrCreateMemoryCV(userId);
    memCV.title = data.title !== undefined ? data.title : memCV.title;
    memCV.summaryText = data.summaryText !== undefined ? data.summaryText : memCV.summaryText;
    if (normalizedSectionOrder) memCV.sectionOrder = normalizedSectionOrder;
    if (normalizedSelectedSections) memCV.selectedSections = normalizedSelectedSections;
    if (data.theme) memCV.theme = data.theme;
    if (data.includePhone !== undefined) memCV.includePhone = Boolean(data.includePhone);
    if (data.includeGpa !== undefined) memCV.includeGpa = Boolean(data.includeGpa);
    memCV.updatedAt = new Date();

    return memCV;
  },

  /**
   * Generate downloadable PDF buffer for candidate's active CV configuration
   */
  async generatePDF(userId: string, overrides: Partial<CVPdfOptions> & { summaryText?: string } = {}) {
    const { cv, profile } = await this.getCV(userId);

    const pdfOptions: CVPdfOptions = {
      theme: (overrides.theme || cv.theme || 'modern') as any,
      sectionOrder: overrides.sectionOrder || cv.sectionOrder || DEFAULT_SECTIONS,
      selectedSections: overrides.selectedSections || cv.selectedSections || DEFAULT_SECTIONS,
      includePhone: overrides.includePhone !== undefined ? overrides.includePhone : cv.includePhone,
      includeGpa: overrides.includeGpa !== undefined ? overrides.includeGpa : cv.includeGpa,
    };

    const customizedProfile: CVProfileData = {
      ...profile,
      summaryText: overrides.summaryText !== undefined ? overrides.summaryText : cv.summaryText || profile.summaryText,
    };

    const pdfBuffer = await generateCVPdf(customizedProfile, pdfOptions);

    const safeCandidateName = (profile.fullName || 'Candidate')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_');
    const filename = `${safeCandidateName}_CareerNexus_CV.pdf`;

    return {
      buffer: pdfBuffer,
      filename,
      profile: customizedProfile,
      options: pdfOptions,
    };
  },
};
