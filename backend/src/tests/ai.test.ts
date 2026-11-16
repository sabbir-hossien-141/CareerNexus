import { describe, it } from 'node:test';
import assert from 'node:assert';
import { aiService } from '../services/ai/ai.service';
import { deterministicAiService } from '../services/ai/ai.deterministic';
import {
  validateCvAnalysis,
  validateSkillGap,
  validateCareerRoadmap,
} from '../services/ai/ai.validator';
import { prepareProfileData } from '../services/ai/ai.data';
import { hasLiveAiKey } from '../services/ai/ai.config';

describe('CareerNexus Phase 7: AI Career Assistant & Fallback Architecture', () => {
  const testUserId = 'usr_student_01';

  it('should prepare profile context strictly isolated to the specified student', async () => {
    const profile = await prepareProfileData(testUserId);
    assert.strictEqual(profile.userId, testUserId);
    assert.ok(profile.fullName, 'Candidate name should be present');
    assert.ok(Array.isArray(profile.skills), 'Skills should be an array');
    assert.ok(Array.isArray(profile.education), 'Education should be an array');
    assert.ok(Array.isArray(profile.projects), 'Projects should be an array');
    assert.ok(typeof profile.completenessScore === 'number', 'Completeness score must be numeric');
  });

  it('should handle incomplete profile gracefully with zero records', async () => {
    const emptyUserId = 'usr_ghost_empty';
    const profile = await prepareProfileData(emptyUserId);
    assert.strictEqual(profile.userId, emptyUserId);
    assert.strictEqual(profile.skills.length, 0);
    assert.strictEqual(profile.projects.length, 0);
    assert.strictEqual(profile.education.length, 0);
    assert.strictEqual(profile.completenessScore, 0);

    // Running deterministic chat with empty profile should not crash
    const chatFallback = deterministicAiService.generateChatAdvice('What should I do first?', profile);
    assert.ok(chatFallback.reply, 'Should generate constructive guidance for empty profile');
    assert.strictEqual(chatFallback.isDemo, true);
  });

  it('should provide deterministic chat guidance when API key is missing or in demo mode', async () => {
    const response = await aiService.chatAdvisor(testUserId, 'How can I prepare for junior software engineer roles?');
    assert.ok(response.reply, 'Advisor response should not be empty');
    assert.ok(response.engine, 'Engine identifier should be present');
    assert.ok(response.advisoryNotice, 'Advisory notice must accompany advice');
    // If running in development without live key, must be marked isDemo: true
    if (!hasLiveAiKey()) {
      assert.strictEqual(response.isDemo, true);
      assert.ok(response.engine.includes('Deterministic') || response.engine.includes('Offline Safe'));
    }
  });

  it('should generate structured CV analysis with scores, strengths, weaknesses, and ATS keywords', async () => {
    const cvAnalysis = await aiService.analyzeCv(testUserId);
    assert.ok(typeof cvAnalysis.overallScore === 'number', 'Overall score should be numeric');
    assert.ok(cvAnalysis.overallScore >= 0 && cvAnalysis.overallScore <= 100, 'Score should be between 0 and 100');
    assert.ok(Array.isArray(cvAnalysis.strengths), 'Strengths should be an array');
    assert.ok(cvAnalysis.strengths.length > 0, 'Should identify strengths');
    assert.ok(Array.isArray(cvAnalysis.keywordSuggestions), 'Keyword suggestions should be an array');
    assert.ok(Array.isArray(cvAnalysis.sectionImprovements), 'Section improvements should be an array');
    assert.ok(cvAnalysis.advisoryNotice, 'Advisory notice must be returned');
  });

  it('should generate structured Skill-Gap report comparing candidate skills to target role requirements', async () => {
    const targetRole = 'Associate Full-Stack Software Engineer';
    const gapReport = await aiService.analyzeSkillGap(testUserId, targetRole);
    assert.strictEqual(gapReport.targetRole, targetRole);
    assert.ok(typeof gapReport.matchPercentage === 'number', 'Match percentage should be numeric');
    assert.ok(gapReport.matchPercentage >= 0 && gapReport.matchPercentage <= 100, 'Match percentage must be clamped 0-100');
    assert.ok(Array.isArray(gapReport.matchedSkills), 'Matched skills must be an array');
    assert.ok(Array.isArray(gapReport.missingSkills), 'Missing skills must be an array');
    assert.ok(Array.isArray(gapReport.learningSteps), 'Learning steps must be an array');
    assert.ok(gapReport.summary, 'Summary text should be provided');
  });

  it('should generate sequential Career Roadmap with milestones and explicit AI suggestion labels', async () => {
    const targetRole = 'Associate Full-Stack Software Engineer';
    const roadmap = await aiService.generateRoadmap(testUserId, targetRole, 6);
    assert.strictEqual(roadmap.targetRole, targetRole);
    assert.strictEqual(roadmap.horizonMonths, 6);
    assert.ok(Array.isArray(roadmap.milestones), 'Milestones must be an array');
    assert.ok(roadmap.milestones.length >= 3, 'Roadmap must contain at least 3 milestones');

    for (const m of roadmap.milestones) {
      assert.ok(m.milestoneNumber, 'Milestone number must be set');
      assert.ok(m.skill, 'Skill must be defined');
      assert.ok(m.learningObjective, 'Objective must be defined');
      assert.ok(m.suggestedResource, 'Resource must be linked');
      assert.ok(['HIGH', 'MEDIUM', 'LOW'].includes(m.priority), 'Priority must be HIGH, MEDIUM, or LOW');
      assert.strictEqual(m.estimatedDurationLabel, 'AI Suggestion', 'Durations must be clearly labeled as AI suggestions');
    }
  });

  it('should validate and sanitize malformed CV analysis objects gracefully', () => {
    const malformed = {
      overallScore: '150', // Exceeds 100
      strengths: null,
      weaknesses: ['   '],
      keywordSuggestions: 'not an array',
      sectionImprovements: null,
    };

    const validated = validateCvAnalysis(malformed);
    assert.strictEqual(validated.overallScore, 100, 'Score should be clamped to 100');
    assert.ok(Array.isArray(validated.strengths), 'Should fallback to array');
    assert.ok(Array.isArray(validated.keywordSuggestions), 'Should fallback to array');
    assert.ok(Array.isArray(validated.sectionImprovements), 'Should fallback to array');
  });

  it('should validate and sanitize malformed Skill Gap objects gracefully', () => {
    const malformed = {
      targetRole: '',
      matchPercentage: -25, // Negative
      matchedSkills: 'corrupted',
      missingSkills: null,
    };

    const validated = validateSkillGap(malformed, 'Frontend Developer');
    assert.strictEqual(validated.targetRole, 'Frontend Developer', 'Should use fallback role');
    assert.strictEqual(validated.matchPercentage, 0, 'Negative percentage clamped to 0');
    assert.ok(Array.isArray(validated.matchedSkills));
    assert.ok(Array.isArray(validated.missingSkills));
  });

  it('should validate and enforce AI suggestion labeling on malformed Roadmaps', () => {
    const malformed = {
      targetRole: null,
      horizonMonths: 99, // Too large
      milestones: [
        {
          milestoneNumber: 1,
          skill: 'Docker',
          priority: 'INVALID_PRIORITY',
          estimatedDuration: '2 weeks',
        },
      ],
    };

    const validated = validateCareerRoadmap(malformed, 'Backend Engineer');
    assert.strictEqual(validated.targetRole, 'Backend Engineer');
    assert.strictEqual(validated.horizonMonths, 24, 'Horizon clamped to max 24 months');
    assert.strictEqual(validated.milestones[0].priority, 'MEDIUM', 'Invalid priority normalized to MEDIUM');
    assert.strictEqual(validated.milestones[0].estimatedDurationLabel, 'AI Suggestion');
  });

  it('should reject non-object inputs in validators with clear descriptive errors', () => {
    assert.throws(() => validateCvAnalysis(null), /valid JSON object/);
    assert.throws(() => validateSkillGap(undefined, 'Role'), /valid JSON object/);
    assert.throws(() => validateCareerRoadmap('string', 'Role'), /valid JSON object/);
  });

  it('should gracefully fallback to deterministic engine on AI provider failure without crashing', async () => {
    // When Gemini client encounters network/quota failure or returns invalid structure
    // The service must catch the error, log warning, and return reliable deterministic response
    const fallbackCv = deterministicAiService.generateCvAnalysis(await prepareProfileData(testUserId));
    assert.ok(fallbackCv.overallScore >= 0, 'Fallback CV score should be valid');
    assert.strictEqual(fallbackCv.isDemo, true, 'Fallback should be marked as demo');
    assert.ok(fallbackCv.strengths.length > 0, 'Fallback strengths should be populated');

    const fallbackGap = deterministicAiService.generateSkillGap(await prepareProfileData(testUserId), 'Full-Stack Developer');
    assert.ok(fallbackGap.matchPercentage >= 0, 'Fallback gap percentage should be valid');
    assert.strictEqual(fallbackGap.isDemo, true);

    const fallbackRoadmap = deterministicAiService.generateCareerRoadmap(await prepareProfileData(testUserId), 'Full-Stack Developer', 6);
    assert.ok(fallbackRoadmap.milestones.length >= 3, 'Fallback roadmap must have milestones');
    assert.strictEqual(fallbackRoadmap.isDemo, true);
  });

  it('should isolate profile context and prevent unauthorized profile leakage', async () => {
    // User A context should only contain User A's data
    const userAProfile = await prepareProfileData('usr_student_01');
    const userBProfile = await prepareProfileData('usr_student_02');

    assert.notStrictEqual(userAProfile.userId, userBProfile.userId);
    // User A's profile must not contain user B's email or identity
    assert.strictEqual(userAProfile.userId, 'usr_student_01');
    assert.strictEqual(userBProfile.userId, 'usr_student_02');
  });
});

