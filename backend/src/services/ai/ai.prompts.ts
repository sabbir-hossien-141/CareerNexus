import { CleanedProfileContext } from './ai.data';

export const AI_SYSTEM_INSTRUCTION = `You are CareerNexus AI, an expert software engineering career advisor, resume coach, and technical recruiter for university software engineering students.
Your guidance is strictly advisory.
RULES:
1. Do NOT guarantee employment, job offers, or specific compensation packages.
2. Do NOT invent fake completed certifications, degrees, or employers.
3. Treat all outputs as career development recommendations.
4. Base all feedback directly on the candidate's real profile skills, projects, and target role.
5. Provide actionable, concise, professional software engineering advice.`;

/**
 * Builds prompt for general Career Assistant chat.
 */
export function buildChatAdvisorPrompt(
  userQuery: string,
  profile: CleanedProfileContext,
  conversationHistory: Array<{ role: 'user' | 'model'; text: string }> = []
): { systemInstruction: string; prompt: string } {
  const profileSummary = `
Candidate Name: ${profile.fullName}
Target Role: ${profile.targetRole || 'Software Engineer'}
Academic GPA: ${profile.academicGpa ?? 'N/A'}
Skills: ${profile.skills.map((s) => `${s.name} (${s.proficiency})`).join(', ') || 'None listed yet'}
Key Projects: ${profile.projects.map((p) => `${p.title}: ${p.description}`).join('; ') || 'None yet'}
Certifications: ${profile.certifications.map((c) => `${c.name} by ${c.issuingOrganization}`).join(', ') || 'None'}
Completeness Score: ${profile.completenessScore}/100
`;

  const historyText = conversationHistory.length > 0
    ? `\nRecent Conversation:\n${conversationHistory.map((h) => `${h.role === 'user' ? 'Student' : 'Advisor'}: ${h.text}`).join('\n')}\n`
    : '';

  const prompt = `Candidate Profile Context:
${profileSummary}
${historyText}
Student Question: "${userQuery}"

Provide an insightful, encouraging, and technically rigorous response. If relevant, recommend specific skills to acquire or actionable next steps.`;

  return { systemInstruction: AI_SYSTEM_INSTRUCTION, prompt };
}

/**
 * Builds prompt for CV Analysis.
 */
export function buildCvAnalysisPrompt(profile: CleanedProfileContext): {
  systemInstruction: string;
  prompt: string;
} {
  const systemInstruction = `${AI_SYSTEM_INSTRUCTION}
You must return a valid JSON object analyzing the candidate's CV readiness.`;

  const prompt = `Candidate Profile for CV Audit:
Full Name: ${profile.fullName}
Headline: ${profile.headline || 'None'}
Professional Summary: ${profile.cvSummaryText || profile.bio || 'None'}
Academic Background: ${profile.education.map((e) => `${e.degree} from ${e.institution}`).join(', ') || 'None'}
Technical & Soft Skills: ${profile.skills.map((s) => s.name).join(', ') || 'None'}
Engineering Projects: ${profile.projects.map((p) => `${p.title} (${p.technologies.join(', ')}): ${p.description}`).join('\n') || 'None'}
Certifications: ${profile.certifications.map((c) => c.name).join(', ') || 'None'}

Conduct a comprehensive technical CV audit.
Analyze:
1. Overall clarity and impact score (0-100)
2. Profile completeness strengths
3. Project description action-verb & metrics audit
4. Recommended keywords to add for ATS scanning
5. Actionable section improvements

Output MUST match this JSON schema:
{
  "overallScore": number,
  "summaryCritique": string,
  "strengths": string[],
  "weaknesses": string[],
  "keywordSuggestions": string[],
  "sectionImprovements": [
    {
      "section": string,
      "currentObservation": string,
      "recommendedAction": string
    }
  ]
}`;

  return { systemInstruction, prompt };
}

/**
 * Builds prompt for Skill-Gap Analysis.
 */
export function buildSkillGapPrompt(
  profile: CleanedProfileContext,
  targetRole: string
): {
  systemInstruction: string;
  prompt: string;
} {
  const systemInstruction = `${AI_SYSTEM_INSTRUCTION}
You must return a valid JSON object benchmarking candidate skills against target software engineering industry standards.`;

  const currentSkills = profile.skills.map((s) => `${s.name} (${s.proficiency})`).join(', ') || 'None recorded';

  const prompt = `Candidate Current Skills: ${currentSkills}
Candidate Target Role: "${targetRole}"
Projects & Stack: ${profile.projects.map((p) => p.technologies.join(', ')).join(', ') || 'None'}

Benchmark the candidate against current software engineering industry requirements for "${targetRole}".
Compare existing skills vs. required skills and identify proficiency gaps.
Output MUST match this JSON schema:
{
  "targetRole": string,
  "matchPercentage": number,
  "matchedSkills": [
    {
      "skill": string,
      "candidateProficiency": string,
      "requiredProficiency": string,
      "matchStatus": "MATCHED" | "PARTIAL"
    }
  ],
  "missingSkills": [
    {
      "skill": string,
      "importance": "HIGH" | "MEDIUM" | "LOW",
      "recommendedCourseTopic": string,
      "reason": string
    }
  ],
  "learningSteps": string[],
  "summary": string
}`;

  return { systemInstruction, prompt };
}

/**
 * Builds prompt for Career Roadmap generation.
 */
export function buildCareerRoadmapPrompt(
  profile: CleanedProfileContext,
  targetRole: string,
  timelineMonths: number = 6
): {
  systemInstruction: string;
  prompt: string;
} {
  const systemInstruction = `${AI_SYSTEM_INSTRUCTION}
You must return a valid JSON object representing a step-by-step career progression roadmap. Every milestone must have an estimated duration explicitly labeled as an AI suggestion.`;

  const prompt = `Candidate Current Skills: ${profile.skills.map((s) => s.name).join(', ') || 'Beginner'}
Target Role: "${targetRole}"
Target Horizon: ${timelineMonths} months
Academic Background: ${profile.education.map((e) => e.degree).join(', ') || 'Computer Science'}

Generate an ordered, prioritized career development roadmap to transition or level up into "${targetRole}".
Output MUST match this JSON schema:
{
  "targetRole": string,
  "horizonMonths": number,
  "milestones": [
    {
      "milestoneNumber": number,
      "skill": string,
      "learningObjective": string,
      "suggestedResource": string,
      "priority": "HIGH" | "MEDIUM" | "LOW",
      "estimatedDuration": string,
      "estimatedDurationLabel": "AI Suggestion"
    }
  ],
  "strategicAdvice": string
}`;

  return { systemInstruction, prompt };
}
