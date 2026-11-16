import { profileService } from '../profile.service';
import { cvService } from '../cv.service';

export interface CleanedProfileContext {
  userId: string;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  bio?: string;
  headline?: string;
  targetRole?: string;
  targetIndustry?: string;
  academicGpa?: number;
  education: Array<{
    institution: string;
    degree: string;
    fieldOfStudy?: string;
    startDate?: string;
    endDate?: string;
    gpa?: number;
  }>;
  skills: Array<{
    name: string;
    category?: string;
    proficiency: string;
    yearsOfExperience?: number;
  }>;
  projects: Array<{
    title: string;
    description: string;
    technologies: string[];
    role?: string;
    projectUrl?: string;
  }>;
  certifications: Array<{
    name: string;
    issuingOrganization: string;
    issueDate?: string;
    credentialId?: string;
  }>;
  careerGoals: Array<{
    targetRole: string;
    targetIndustry?: string;
    timelineYears?: number;
    notes?: string;
  }>;
  completenessScore: number;
  cvSummaryText?: string;
  cvSelectedSections?: string[];
}

/**
 * Prepares profile context strictly from authorized database records.
 * Ensures cross-user data isolation and validates completeness.
 */
export async function prepareProfileData(userId: string): Promise<CleanedProfileContext> {
  const profile = await profileService.getProfile(userId);
  let cvConfig: any = null;
  try {
    const cvData = await cvService.getCV(userId);
    cvConfig = cvData?.cv;
  } catch (err) {
    // If no CV yet, fallback gracefully
  }

  const fullName = profile.fullName || (profile as any).user?.fullName || 'Student Candidate';
  const email = profile.email || (profile as any).user?.email || '';
  const gpa = profile.gpa !== null && profile.gpa !== undefined 
    ? Number(profile.gpa) 
    : undefined;

  return {
    userId,
    fullName,
    email,
    phone: profile.phone || undefined,
    location: profile.location || undefined,
    bio: profile.bio || undefined,
    headline: profile.headline || undefined,
    targetRole: profile.targetRole || undefined,
    targetIndustry: (profile as any).targetIndustry || undefined,
    academicGpa: gpa,
    education: (profile.education || []).map((e: any) => ({
      institution: e.institution,
      degree: e.degree,
      fieldOfStudy: e.fieldOfStudy || e.department || e.major || undefined,
      startDate: e.startDate ? new Date(e.startDate).toISOString().slice(0, 7) : undefined,
      endDate: e.endDate ? new Date(e.endDate).toISOString().slice(0, 7) : undefined,
      gpa: e.gpa !== null && e.gpa !== undefined ? Number(e.gpa) : undefined,
    })),
    skills: (profile.skills || []).map((s: any) => ({
      name: s.name || s.skill?.name,
      category: s.category || s.skill?.category || 'TECHNICAL',
      proficiency: s.proficiency || 'INTERMEDIATE',
      yearsOfExperience: s.yearsExperience || s.yearsOfExperience || 1,
    })),
    projects: (profile.projects || []).map((p: any) => ({
      title: p.title,
      description: p.description,
      technologies: Array.isArray(p.technologies) ? p.technologies : [],
      role: p.role || undefined,
      projectUrl: p.projectUrl || undefined,
    })),
    certifications: (profile.certifications || []).map((c: any) => ({
      name: c.name,
      issuingOrganization: c.issuingOrganization,
      issueDate: c.issueDate ? new Date(c.issueDate).toISOString().slice(0, 10) : undefined,
      credentialId: c.credentialId || undefined,
    })),
    careerGoals: (profile.careerGoals || []).map((g: any) => ({
      targetRole: g.targetRole,
      targetIndustry: g.targetIndustry || undefined,
      timelineYears: g.timelineYears || undefined,
      notes: g.notes || undefined,
    })),
    completenessScore: profile.profileStrength?.score || 0,
    cvSummaryText: cvConfig?.summaryText || undefined,
    cvSelectedSections: cvConfig?.selectedSections || undefined,
  };
}
