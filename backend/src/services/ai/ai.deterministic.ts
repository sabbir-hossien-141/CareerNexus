import { CleanedProfileContext } from './ai.data';
import { ValidatedCvAnalysis, ValidatedSkillGap, ValidatedCareerRoadmap } from './ai.validator';

export const DEMO_ADVISORY_NOTICE = 'Advisory Demo Recommendation: Generated deterministically using profile data and industry software engineering benchmarks (Offline Sandbox Mode). Output is for career guidance and does not guarantee employment.';

// Standard benchmark skill requirements per software engineering target role
const ROLE_BENCHMARKS: Record<string, Array<{ name: string; requiredProficiency: string; importance: 'HIGH' | 'MEDIUM' | 'LOW'; course: string }>> = {
  'Associate Full-Stack Software Engineer': [
    { name: 'React', requiredProficiency: 'INTERMEDIATE', importance: 'HIGH', course: 'Modern Full-Stack Development with React & Node.js' },
    { name: 'TypeScript', requiredProficiency: 'INTERMEDIATE', importance: 'HIGH', course: 'Modern Full-Stack Development with React & Node.js' },
    { name: 'Node.js', requiredProficiency: 'INTERMEDIATE', importance: 'HIGH', course: 'Modern Full-Stack Development with React & Node.js' },
    { name: 'PostgreSQL', requiredProficiency: 'INTERMEDIATE', importance: 'HIGH', course: 'Modern Full-Stack Development with React & Node.js' },
    { name: 'Docker', requiredProficiency: 'INTERMEDIATE', importance: 'MEDIUM', course: 'Production System Design & Scalable Microservices' },
    { name: 'Redis', requiredProficiency: 'BEGINNER', importance: 'MEDIUM', course: 'Production System Design & Scalable Microservices' },
    { name: 'CI/CD Pipelines', requiredProficiency: 'BEGINNER', importance: 'LOW', course: 'Production System Design & Scalable Microservices' },
    { name: 'System Design', requiredProficiency: 'INTERMEDIATE', importance: 'MEDIUM', course: 'Production System Design & Scalable Microservices' },
  ],
  'Frontend Developer': [
    { name: 'React', requiredProficiency: 'ADVANCED', importance: 'HIGH', course: 'Modern Full-Stack Development with React & Node.js' },
    { name: 'TypeScript', requiredProficiency: 'INTERMEDIATE', importance: 'HIGH', course: 'Modern Full-Stack Development with React & Node.js' },
    { name: 'Tailwind CSS', requiredProficiency: 'ADVANCED', importance: 'HIGH', course: 'Modern Full-Stack Development with React & Node.js' },
    { name: 'HTML/CSS/Accessibility', requiredProficiency: 'INTERMEDIATE', importance: 'MEDIUM', course: 'Modern Full-Stack Development with React & Node.js' },
    { name: 'Automated UI Testing', requiredProficiency: 'INTERMEDIATE', importance: 'MEDIUM', course: 'Technical Interview Mastery' },
    { name: 'Performance Optimization', requiredProficiency: 'BEGINNER', importance: 'MEDIUM', course: 'Production System Design & Scalable Microservices' },
  ],
  'Backend & Cloud Engineer': [
    { name: 'Node.js', requiredProficiency: 'ADVANCED', importance: 'HIGH', course: 'Modern Full-Stack Development with React & Node.js' },
    { name: 'PostgreSQL', requiredProficiency: 'ADVANCED', importance: 'HIGH', course: 'Production System Design & Scalable Microservices' },
    { name: 'Docker', requiredProficiency: 'ADVANCED', importance: 'HIGH', course: 'Production System Design & Scalable Microservices' },
    { name: 'Microservices Architecture', requiredProficiency: 'INTERMEDIATE', importance: 'HIGH', course: 'Production System Design & Scalable Microservices' },
    { name: 'Redis Caching', requiredProficiency: 'INTERMEDIATE', importance: 'MEDIUM', course: 'Production System Design & Scalable Microservices' },
    { name: 'Message Queues', requiredProficiency: 'BEGINNER', importance: 'MEDIUM', course: 'Production System Design & Scalable Microservices' },
  ],
  'AI Solutions & Full-Stack Engineer': [
    { name: 'TypeScript', requiredProficiency: 'INTERMEDIATE', importance: 'HIGH', course: 'AI Engineering & LLM Integration for Developers' },
    { name: 'Python', requiredProficiency: 'INTERMEDIATE', importance: 'HIGH', course: 'AI Engineering & LLM Integration for Developers' },
    { name: 'LLM Prompt Engineering', requiredProficiency: 'ADVANCED', importance: 'HIGH', course: 'AI Engineering & LLM Integration for Developers' },
    { name: 'RAG & Vector Embeddings', requiredProficiency: 'INTERMEDIATE', importance: 'HIGH', course: 'AI Engineering & LLM Integration for Developers' },
    { name: 'React', requiredProficiency: 'INTERMEDIATE', importance: 'MEDIUM', course: 'Modern Full-Stack Development with React & Node.js' },
    { name: 'REST APIs', requiredProficiency: 'INTERMEDIATE', importance: 'MEDIUM', course: 'Modern Full-Stack Development with React & Node.js' },
  ],
};

function getBenchmarkForRole(targetRole: string) {
  // Normalize match
  const lower = targetRole.toLowerCase();
  if (lower.includes('front') || lower.includes('ui')) {
    return { title: 'Frontend Developer', skills: ROLE_BENCHMARKS['Frontend Developer'] };
  }
  if (lower.includes('back') || lower.includes('cloud') || lower.includes('devops')) {
    return { title: 'Backend & Cloud Engineer', skills: ROLE_BENCHMARKS['Backend & Cloud Engineer'] };
  }
  if (lower.includes('ai') || lower.includes('ml') || lower.includes('data')) {
    return { title: 'AI Solutions & Full-Stack Engineer', skills: ROLE_BENCHMARKS['AI Solutions & Full-Stack Engineer'] };
  }
  return { title: 'Associate Full-Stack Software Engineer', skills: ROLE_BENCHMARKS['Associate Full-Stack Software Engineer'] };
}

export const deterministicAiService = {
  /**
   * Deterministic Career Advisor Chat
   */
  generateChatAdvice(
    query: string,
    profile: CleanedProfileContext
  ): {
    reply: string;
    suggestedAction?: { label: string; screen: string };
    isDemo: boolean;
    engine: string;
    advisoryNotice: string;
  } {
    const q = query.toLowerCase();
    const candidateSkills = profile.skills.map((s) => s.name).join(', ') || 'software engineering';
    const candidateName = profile.fullName || 'Student';

    let reply = '';
    let suggestedAction: { label: string; screen: string } | undefined = undefined;

    if (q.includes('cv') || q.includes('resume')) {
      reply = `Hello ${candidateName}. Based on your profile (Completeness: ${profile.completenessScore}%, ${profile.skills.length} skills recorded):
• Your core competencies in ${profile.skills.slice(0, 3).map((s) => s.name).join(', ') || 'engineering'} present a solid foundation.
• For project descriptions, ensure you highlight quantifiable impact (e.g. latency reductions, automated test coverage, transaction throughput).
• Verify that all active links (GitHub repository, live demo) are accessible.`;
      suggestedAction = { label: 'Open CV Builder', screen: 'ui03' };
    } else if (q.includes('gap') || q.includes('skill') || q.includes('missing')) {
      const benchmark = getBenchmarkForRole(profile.targetRole || 'Full-Stack Software Engineer');
      const studentSkillSet = new Set(profile.skills.map((s) => s.name.toLowerCase()));
      const missing = benchmark.skills.filter((b) => !studentSkillSet.has(b.name.toLowerCase()));
      reply = `Skill-Gap Benchmark for "${profile.targetRole || benchmark.title}":
• Current Strong Alignment: ${profile.skills.slice(0, 4).map((s) => s.name).join(', ') || 'Core foundation'}.
• Recommended Next Additions: ${missing.slice(0, 3).map((m) => m.name).join(', ') || 'Docker, System Design'}.
• Closing these gaps will elevate your qualification profile for enterprise recruitment pipelines.`;
      suggestedAction = { label: 'Explore Learning Catalogue', screen: 'courses' };
    } else if (q.includes('roadmap') || q.includes('milestone') || q.includes('path')) {
      reply = `Recommended 3-Phase Progression Roadmap for ${candidateName}:
1. Month 1 (Portfolio & Depth): Polish full-stack projects with automated end-to-end testing and CI/CD.
2. Month 2 (Architecture & Systems): Complete "Production System Design" and practice distributed caching with Redis.
3. Month 3 (Recruitment & Interviews): Engage with university partner company vacancies on CareerNexus with custom CV snapshots.`;
      suggestedAction = { label: 'Browse 40+ Open Roles', screen: 'ui06' };
    } else {
      reply = `Hello ${candidateName}! I have synthesized your career profile (${profile.skills.length} technical skills, ${profile.projects.length} portfolio projects, ${profile.education[0]?.degree || 'Computer Science degree'}).
As an aspiring ${profile.targetRole || 'Software Engineer'}, your strongest strategy is coupling responsive frontend proficiency with robust backend system design. How can I assist you further with CV review, skill-gap analysis, or roadmap planning?`;
      suggestedAction = { label: 'Run Skill-Gap Analysis', screen: 'ai-gap' };
    }

    return {
      reply,
      suggestedAction,
      isDemo: true,
      engine: 'Deterministic Capstone Engine (Offline Safe)',
      advisoryNotice: DEMO_ADVISORY_NOTICE,
    };
  },

  /**
   * Deterministic CV Analysis
   */
  generateCvAnalysis(profile: CleanedProfileContext): ValidatedCvAnalysis & {
    isDemo: boolean;
    engine: string;
    advisoryNotice: string;
  } {
    // Score based on real completeness metrics
    const baseScore = Math.max(50, Math.min(95, profile.completenessScore));
    const studentSkills = profile.skills.map((s) => s.name);

    const strengths: string[] = [];
    const weaknesses: string[] = [];

    if (profile.education.length > 0) {
      strengths.push(`Accredited degree from ${profile.education[0].institution} with verified coursework.`);
    }
    if (profile.skills.length >= 4) {
      strengths.push(`Well-diversified technical skill set spanning ${profile.skills.slice(0, 4).map((s) => s.name).join(', ')}.`);
    }
    if (profile.projects.length > 0) {
      strengths.push(`Concrete engineering portfolio demonstrating practical implementation capability.`);
    } else {
      weaknesses.push('No software projects documented yet. Add at least 1-2 featured projects.');
    }

    if (profile.academicGpa && profile.academicGpa >= 3.5) {
      strengths.push(`Distinguished academic GPA (${profile.academicGpa.toFixed(2)}/4.00) highlighted.`);
    }

    if (weaknesses.length === 0) {
      weaknesses.push('Project descriptions could benefit from more quantifiable outcome metrics (e.g., % latency drop, user volume).');
      weaknesses.push('Include automated testing frameworks (Jest, Playwright) to signal enterprise production readiness.');
    }

    const keywordSuggestions = [
      'Docker Containerization',
      'PostgreSQL Optimization',
      'RESTful API Design',
      'CI/CD GitHub Actions',
      'State Management',
      'WCAG AA Accessibility',
    ].filter((k) => !studentSkills.some((s) => s.toLowerCase() === k.toLowerCase()));

    return {
      overallScore: baseScore,
      summaryCritique: `Profile demonstrates strong academic and technical foundations for ${profile.targetRole || 'Full-Stack Software Engineering'}. Refine project descriptions with metric-driven outcomes to maximize ATS interview conversion.`,
      strengths,
      weaknesses,
      keywordSuggestions: keywordSuggestions.slice(0, 5),
      sectionImprovements: [
        {
          section: 'Professional Summary',
          currentObservation: profile.cvSummaryText ? 'Summary is configured.' : 'Currently using default bio.',
          recommendedAction: 'Keep summary under 4 concise sentences highlighting specific engineering competencies.',
        },
        {
          section: 'Projects & Portfolio',
          currentObservation: `${profile.projects.length} project(s) recorded in inventory.`,
          recommendedAction: 'Structure each bullet using the Google XYZ formula: "Accomplished [X] as measured by [Y] by doing [Z]".',
        },
        {
          section: 'Certifications',
          currentObservation: `${profile.certifications.length} verified credential(s) listed.`,
          recommendedAction: 'Pursue foundational cloud accreditation (AWS Cloud Practitioner or Docker Certified).',
        },
      ],
      isDemo: true,
      engine: 'Deterministic Capstone Engine (Offline Safe)',
      advisoryNotice: DEMO_ADVISORY_NOTICE,
    };
  },

  /**
   * Deterministic Skill-Gap Analysis
   */
  generateSkillGap(
    profile: CleanedProfileContext,
    targetRole: string
  ): ValidatedSkillGap & {
    isDemo: boolean;
    engine: string;
    advisoryNotice: string;
  } {
    const benchmark = getBenchmarkForRole(targetRole);
    const candidateSkillMap = new Map(
      profile.skills.map((s) => [s.name.toLowerCase().trim(), s.proficiency])
    );

    const matchedSkills: ValidatedSkillGap['matchedSkills'] = [];
    const missingSkills: ValidatedSkillGap['missingSkills'] = [];

    let totalPoints = 0;
    let earnedPoints = 0;

    for (const b of benchmark.skills) {
      const weight = b.importance === 'HIGH' ? 3 : b.importance === 'MEDIUM' ? 2 : 1;
      totalPoints += weight;

      const candProf = candidateSkillMap.get(b.name.toLowerCase().trim());
      if (candProf) {
        earnedPoints += weight;
        matchedSkills.push({
          skill: b.name,
          candidateProficiency: candProf,
          requiredProficiency: b.requiredProficiency,
          matchStatus: candProf === 'BEGINNER' && b.requiredProficiency !== 'BEGINNER' ? 'PARTIAL' : 'MATCHED',
        });
      } else {
        missingSkills.push({
          skill: b.name,
          importance: b.importance,
          recommendedCourseTopic: b.course,
          reason: `Standard requirement for ${targetRole} positions across enterprise employers.`,
        });
      }
    }

    const matchPercentage = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 70;

    return {
      targetRole,
      matchPercentage,
      matchedSkills,
      missingSkills,
      learningSteps: [
        `Enroll in "${missingSkills[0]?.recommendedCourseTopic || 'Production System Design'}" to close top priority gaps.`,
        'Implement an asynchronous queuing microservice in your portfolio project to demonstrate system resilience.',
        'Review algorithmic problem-solving patterns in preparation for technical recruitment rounds.',
      ],
      summary: `You match ${matchedSkills.length} of ${benchmark.skills.length} core competencies (${matchPercentage}% alignment) for ${targetRole}. Focus on ${missingSkills.slice(0, 2).map((m) => m.skill).join(' and ') || 'advanced system architecture'} to reach 95%+ alignment.`,
      isDemo: true,
      engine: 'Deterministic Capstone Engine (Offline Safe)',
      advisoryNotice: DEMO_ADVISORY_NOTICE,
    };
  },

  /**
   * Deterministic Career Roadmap
   */
  generateCareerRoadmap(
    profile: CleanedProfileContext,
    targetRole: string,
    horizonMonths: number = 6
  ): ValidatedCareerRoadmap & {
    isDemo: boolean;
    engine: string;
    advisoryNotice: string;
  } {
    const benchmark = getBenchmarkForRole(targetRole);
    const candidateSkillSet = new Set(profile.skills.map((s) => s.name.toLowerCase().trim()));
    const missing = benchmark.skills.filter((b) => !candidateSkillSet.has(b.name.toLowerCase().trim()));

    const milestones: ValidatedCareerRoadmap['milestones'] = [
      {
        milestoneNumber: 1,
        skill: missing[0]?.name || 'Docker & Containerization',
        learningObjective: 'Containerize backend Node.js and PostgreSQL applications into multi-stage Docker builds.',
        suggestedResource: 'Production System Design & Scalable Microservices',
        priority: 'HIGH',
        estimatedDuration: '3-4 weeks',
        estimatedDurationLabel: 'AI Suggestion',
      },
      {
        milestoneNumber: 2,
        skill: missing[1]?.name || 'Distributed Caching with Redis',
        learningObjective: 'Implement in-memory caching patterns to reduce database round-trips and handle high traffic.',
        suggestedResource: 'Production System Design & Scalable Microservices',
        priority: 'HIGH',
        estimatedDuration: '2-3 weeks',
        estimatedDurationLabel: 'AI Suggestion',
      },
      {
        milestoneNumber: 3,
        skill: 'Production Automated Testing (Playwright & Jest)',
        learningObjective: 'Write unit tests, API integration tests, and browser automated journeys with 80%+ test coverage.',
        suggestedResource: 'Technical Interview Mastery: Algorithms & System Walkthroughs',
        priority: 'MEDIUM',
        estimatedDuration: '2-3 weeks',
        estimatedDurationLabel: 'AI Suggestion',
      },
      {
        milestoneNumber: 4,
        skill: 'Technical System Architecture & Whiteboard Defense',
        learningObjective: 'Practice trade-off analyses (CAP theorem, indexing, caching) and behavioral STAR answers.',
        suggestedResource: 'Technical Interview Mastery: Algorithms & System Walkthroughs',
        priority: 'MEDIUM',
        estimatedDuration: '3-4 weeks',
        estimatedDurationLabel: 'AI Suggestion',
      },
    ];

    return {
      targetRole,
      horizonMonths,
      milestones,
      strategicAdvice: `Execute milestones chronologically over the next ${horizonMonths} months. After completing Milestone 2, update your CareerNexus CV and submit applications to university partner company listings.`,
      isDemo: true,
      engine: 'Deterministic Capstone Engine (Offline Safe)',
      advisoryNotice: DEMO_ADVISORY_NOTICE,
    };
  },
};
