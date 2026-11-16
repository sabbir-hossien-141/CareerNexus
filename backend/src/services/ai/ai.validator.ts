/**
 * AI Response Validation Module
 * Validates, normalizes, and sanitizes AI outputs before saving to DB or sending to client.
 */

export interface ValidatedCvAnalysis {
  overallScore: number;
  summaryCritique: string;
  strengths: string[];
  weaknesses: string[];
  keywordSuggestions: string[];
  sectionImprovements: Array<{
    section: string;
    currentObservation: string;
    recommendedAction: string;
  }>;
}

export interface ValidatedSkillGap {
  targetRole: string;
  matchPercentage: number;
  matchedSkills: Array<{
    skill: string;
    candidateProficiency: string;
    requiredProficiency: string;
    matchStatus: 'MATCHED' | 'PARTIAL';
  }>;
  missingSkills: Array<{
    skill: string;
    importance: 'HIGH' | 'MEDIUM' | 'LOW';
    recommendedCourseTopic: string;
    reason: string;
  }>;
  learningSteps: string[];
  summary: string;
}

export interface ValidatedCareerRoadmap {
  targetRole: string;
  horizonMonths: number;
  milestones: Array<{
    milestoneNumber: number;
    skill: string;
    learningObjective: string;
    suggestedResource: string;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    estimatedDuration: string;
    estimatedDurationLabel: string;
  }>;
  strategicAdvice: string;
}

export function validateCvAnalysis(data: any): ValidatedCvAnalysis {
  if (!data || typeof data !== 'object') {
    throw new Error('CV Analysis output must be a valid JSON object');
  }

  const rawScore = Number(data.overallScore);
  const overallScore = isNaN(rawScore) ? 70 : Math.max(0, Math.min(100, Math.round(rawScore)));

  const summaryCritique = typeof data.summaryCritique === 'string' && data.summaryCritique.trim()
    ? data.summaryCritique.trim()
    : 'Comprehensive profile assessment completed.';

  const strengths = Array.isArray(data.strengths)
    ? data.strengths.filter((s: any) => typeof s === 'string' && s.trim()).map((s: string) => s.trim())
    : ['Strong core education background.'];

  const weaknesses = Array.isArray(data.weaknesses)
    ? data.weaknesses.filter((w: any) => typeof w === 'string' && w.trim()).map((w: string) => w.trim())
    : ['Could provide more quantifiable project metrics.'];

  const keywordSuggestions = Array.isArray(data.keywordSuggestions)
    ? data.keywordSuggestions.filter((k: any) => typeof k === 'string' && k.trim()).map((k: string) => k.trim())
    : ['REST APIs', 'CI/CD', 'Docker', 'Testing'];

  const sectionImprovements = Array.isArray(data.sectionImprovements)
    ? data.sectionImprovements.map((item: any) => ({
        section: String(item.section || 'General'),
        currentObservation: String(item.currentObservation || 'No issues found.'),
        recommendedAction: String(item.recommendedAction || 'Review section details.'),
      }))
    : [
        {
          section: 'Projects',
          currentObservation: 'Descriptions are concise.',
          recommendedAction: 'Add metric-driven business outcomes.',
        },
      ];

  return {
    overallScore,
    summaryCritique,
    strengths,
    weaknesses,
    keywordSuggestions,
    sectionImprovements,
  };
}

export function validateSkillGap(data: any, fallbackTargetRole: string): ValidatedSkillGap {
  if (!data || typeof data !== 'object') {
    throw new Error('Skill Gap output must be a valid JSON object');
  }

  const targetRole = typeof data.targetRole === 'string' && data.targetRole.trim()
    ? data.targetRole.trim()
    : fallbackTargetRole;

  const rawMatch = Number(data.matchPercentage);
  const matchPercentage = isNaN(rawMatch) ? 75 : Math.max(0, Math.min(100, Math.round(rawMatch)));

  const matchedSkills = Array.isArray(data.matchedSkills)
    ? data.matchedSkills.map((m: any) => ({
        skill: String(m.skill || 'Core Competency'),
        candidateProficiency: String(m.candidateProficiency || 'INTERMEDIATE'),
        requiredProficiency: String(m.requiredProficiency || 'INTERMEDIATE'),
        matchStatus: (m.matchStatus === 'PARTIAL' ? 'PARTIAL' : 'MATCHED') as 'MATCHED' | 'PARTIAL',
      }))
    : [];

  const missingSkills = Array.isArray(data.missingSkills)
    ? data.missingSkills.map((ms: any) => {
        const imp = String(ms.importance || 'MEDIUM').toUpperCase();
        return {
          skill: String(ms.skill || 'Recommended Skill'),
          importance: (['HIGH', 'MEDIUM', 'LOW'].includes(imp) ? imp : 'MEDIUM') as 'HIGH' | 'MEDIUM' | 'LOW',
          recommendedCourseTopic: String(ms.recommendedCourseTopic || 'Software Engineering'),
          reason: String(ms.reason || 'Common industry standard for this position.'),
        };
      })
    : [];

  const learningSteps = Array.isArray(data.learningSteps)
    ? data.learningSteps.filter((ls: any) => typeof ls === 'string' && ls.trim()).map((ls: string) => ls.trim())
    : ['Enroll in recommended coursework', 'Implement hands-on capstone project'];

  const summary = typeof data.summary === 'string' && data.summary.trim()
    ? data.summary.trim()
    : `Candidate has strong baseline alignment for ${targetRole} with specific growth opportunities.`;

  return {
    targetRole,
    matchPercentage,
    matchedSkills,
    missingSkills,
    learningSteps,
    summary,
  };
}

export function validateCareerRoadmap(data: any, fallbackTargetRole: string): ValidatedCareerRoadmap {
  if (!data || typeof data !== 'object') {
    throw new Error('Career Roadmap output must be a valid JSON object');
  }

  const targetRole = typeof data.targetRole === 'string' && data.targetRole.trim()
    ? data.targetRole.trim()
    : fallbackTargetRole;

  const rawHorizon = Number(data.horizonMonths);
  const horizonMonths = isNaN(rawHorizon) ? 6 : Math.max(1, Math.min(24, Math.round(rawHorizon)));

  const milestones = Array.isArray(data.milestones) && data.milestones.length > 0
    ? data.milestones.map((m: any, idx: number) => {
        const prio = String(m.priority || 'MEDIUM').toUpperCase();
        return {
          milestoneNumber: Number(m.milestoneNumber) || idx + 1,
          skill: String(m.skill || `Skill Milestone ${idx + 1}`),
          learningObjective: String(m.learningObjective || 'Master core principles and apply in code.'),
          suggestedResource: String(m.suggestedResource || 'Interactive Course & Documentation'),
          priority: (['HIGH', 'MEDIUM', 'LOW'].includes(prio) ? prio : 'MEDIUM') as 'HIGH' | 'MEDIUM' | 'LOW',
          estimatedDuration: String(m.estimatedDuration || '3-4 weeks'),
          estimatedDurationLabel: 'AI Suggestion',
        };
      })
    : [
        {
          milestoneNumber: 1,
          skill: 'Foundation Reinforcement',
          learningObjective: 'Consolidate core design patterns and architecture.',
          suggestedResource: 'Full-Stack Development Curriculum',
          priority: 'HIGH' as const,
          estimatedDuration: '4 weeks',
          estimatedDurationLabel: 'AI Suggestion',
        },
      ];

  const strategicAdvice = typeof data.strategicAdvice === 'string' && data.strategicAdvice.trim()
    ? data.strategicAdvice.trim()
    : 'Follow milestones sequentially while continuing to build and commit open-source projects.';

  return {
    targetRole,
    horizonMonths,
    milestones,
    strategicAdvice,
  };
}
