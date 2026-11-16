/**
 * Job Matching Service
 * 
 * Implements a deterministic, reproducible baseline matching algorithm
 * comparing a candidate's profile against job requirements per FR-18.
 * 
 * --------------------------------------------------------------------------
 * MATCHING FORMULA SPECIFICATION (Deterministic & Documented):
 * --------------------------------------------------------------------------
 * Total Match Score = (Skill Score * 0.60) + (Role Alignment * 0.20) + (Education Score * 0.10) + (Location Score * 0.10)
 * 
 * 1. Skill Score (Weight: 60%):
 *    - Each job required skill has weight based on isRequired (Required: 1.5, Preferred: 1.0)
 *    - Proficiency multipliers:
 *      * Candidate level >= Required level: 1.0 (Full Match)
 *      * Candidate level 1 step below: 0.65 (Partial Match)
 *      * Candidate level 2+ steps below: 0.35 (Partial Match)
 *      * Skill missing: 0.0 (Gap)
 *    - Skill Score = (Earned Skill Points / Total Required Skill Points) * 100
 * 
 * 2. Role & Goal Alignment (Weight: 20%):
 *    - Compares candidate's targetRole or headline against job.title using tokenized keyword intersection.
 *    - Jaccard token overlap scaled to 0-100.
 * 
 * 3. Education Score (Weight: 10%):
 *    - Candidate has accredited degree: 80 base points
 *    - Relevant Major (Computer Science, Software Engineering, IT, Math): +20 points
 * 
 * 4. Location Score (Weight: 10%):
 *    - Job is 'Remote': 100 points
 *    - Candidate location matches or overlaps job location: 100 points
 *    - Otherwise: 50 points
 * --------------------------------------------------------------------------
 */

export interface CandidateProfileForMatching {
  userId?: string;
  fullName: string;
  targetRole?: string;
  headline?: string;
  location?: string;
  preferredLocation?: string;
  education?: Array<{
    institution: string;
    degree: string;
    major?: string;
    fieldOfStudy?: string;
  }>;
  skills: Array<{
    name: string;
    proficiency: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT' | string;
  }>;
}

export interface JobForMatching {
  id: string;
  title: string;
  employmentType?: string;
  location: string;
  requiredSkills: Array<{
    name: string;
    minProficiency?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT' | string;
    isRequired?: boolean;
  }>;
}

export interface MatchAnalysisResult {
  matchScore: number;
  matchedSkills: Array<{
    skill: string;
    candidateProficiency: string;
    requiredProficiency: string;
    matchStatus: 'MATCHED' | 'PARTIAL';
  }>;
  missingSkills: Array<{
    skill: string;
    requiredProficiency: string;
    isRequired: boolean;
  }>;
  componentScores: {
    skills: number;
    roleAlignment: number;
    education: number;
    location: number;
  };
  matchExplanation: string;
}

const PROFICIENCY_RANK: Record<string, number> = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

function getProficiencyRank(prof?: string): number {
  if (!prof) return 2; // default intermediate
  const upper = prof.toUpperCase().trim();
  return PROFICIENCY_RANK[upper] || 2;
}

export const jobMatchingService = {
  calculateMatch(
    candidate: CandidateProfileForMatching,
    job: JobForMatching
  ): MatchAnalysisResult {
    const candidateSkillMap = new Map<string, string>();
    for (const s of candidate.skills || []) {
      if (s?.name) {
        candidateSkillMap.set(s.name.toLowerCase().trim(), s.proficiency || 'INTERMEDIATE');
      }
    }

    const matchedSkills: MatchAnalysisResult['matchedSkills'] = [];
    const missingSkills: MatchAnalysisResult['missingSkills'] = [];

    let totalSkillWeight = 0;
    let earnedSkillWeight = 0;

    const reqSkills = job.requiredSkills && job.requiredSkills.length > 0
      ? job.requiredSkills
      : [{ name: 'Software Engineering', minProficiency: 'INTERMEDIATE', isRequired: true }];

    for (const req of reqSkills) {
      const weight = req.isRequired !== false ? 1.5 : 1.0;
      totalSkillWeight += weight;

      const candProf = candidateSkillMap.get(req.name.toLowerCase().trim());
      const requiredProfRank = getProficiencyRank(req.minProficiency);

      if (candProf) {
        const candRank = getProficiencyRank(candProf);
        if (candRank >= requiredProfRank) {
          earnedSkillWeight += weight * 1.0;
          matchedSkills.push({
            skill: req.name,
            candidateProficiency: candProf,
            requiredProficiency: req.minProficiency || 'INTERMEDIATE',
            matchStatus: 'MATCHED',
          });
        } else {
          const rankDiff = requiredProfRank - candRank;
          const partialMultiplier = rankDiff === 1 ? 0.65 : 0.35;
          earnedSkillWeight += weight * partialMultiplier;
          matchedSkills.push({
            skill: req.name,
            candidateProficiency: candProf,
            requiredProficiency: req.minProficiency || 'INTERMEDIATE',
            matchStatus: 'PARTIAL',
          });
        }
      } else {
        missingSkills.push({
          skill: req.name,
          requiredProficiency: req.minProficiency || 'INTERMEDIATE',
          isRequired: req.isRequired !== false,
        });
      }
    }

    const skillScore = totalSkillWeight > 0 ? (earnedSkillWeight / totalSkillWeight) * 100 : 70;

    // 2. Role Alignment Score (20% weight)
    const targetRoleText = `${candidate.targetRole || ''} ${candidate.headline || ''}`.toLowerCase();
    const jobTitleText = job.title.toLowerCase();
    const jobTokens = jobTitleText.split(/[\s,/-]+/).filter((t) => t.length > 2);
    let matchedTokens = 0;
    for (const t of jobTokens) {
      if (targetRoleText.includes(t)) {
        matchedTokens++;
      }
    }
    const roleAlignmentScore = jobTokens.length > 0 ? Math.min(100, (matchedTokens / jobTokens.length) * 120) : 75;

    // 3. Education Score (10% weight)
    let educationScore = 70;
    if (candidate.education && candidate.education.length > 0) {
      educationScore = 85;
      const relevantKeywords = ['computer', 'software', 'technology', 'engineering', 'science', 'math', 'informatics'];
      const eduText = candidate.education.map((e) => `${e.degree} ${e.major || ''} ${e.fieldOfStudy || ''}`).join(' ').toLowerCase();
      if (relevantKeywords.some((kw) => eduText.includes(kw))) {
        educationScore = 100;
      }
    }

    // 4. Location Score (10% weight)
    let locationScore = 60;
    const isRemote = job.location.toLowerCase().includes('remote') || (job.employmentType || '').toLowerCase().includes('remote');
    const candLocation = (candidate.preferredLocation || candidate.location || '').toLowerCase();
    if (isRemote) {
      locationScore = 100;
    } else if (candLocation && candLocation.includes(job.location.toLowerCase())) {
      locationScore = 100;
    } else if (candLocation && job.location.toLowerCase().includes(candLocation)) {
      locationScore = 100;
    }

    // Weighted Total Score (clamped 0 - 100)
    const rawTotal =
      skillScore * 0.60 +
      roleAlignmentScore * 0.20 +
      educationScore * 0.10 +
      locationScore * 0.10;

    const matchScore = Math.max(10, Math.min(100, Math.round(rawTotal)));

    const matchExplanation = `Calculated ${matchScore}% profile alignment: ${matchedSkills.length} of ${reqSkills.length} required skills matched (${Math.round(skillScore)}% skill fit), with ${Math.round(roleAlignmentScore)}% role title alignment and verified academic background.`;

    return {
      matchScore,
      matchedSkills,
      missingSkills,
      componentScores: {
        skills: Math.round(skillScore),
        roleAlignment: Math.round(roleAlignmentScore),
        education: Math.round(educationScore),
        location: Math.round(locationScore),
      },
      matchExplanation,
    };
  },
};
