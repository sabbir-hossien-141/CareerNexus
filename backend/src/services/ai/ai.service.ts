import { GoogleGenAI, Type } from '@google/genai';
import { getGeminiClient, GEMINI_MODEL, hasLiveAiKey } from './ai.config';
import { prepareProfileData } from './ai.data';
import {
  buildChatAdvisorPrompt,
  buildCvAnalysisPrompt,
  buildSkillGapPrompt,
  buildCareerRoadmapPrompt,
} from './ai.prompts';
import {
  validateCvAnalysis,
  validateSkillGap,
  validateCareerRoadmap,
} from './ai.validator';
import { deterministicAiService } from './ai.deterministic';
import { aiStorage } from './ai.storage';

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number = 4000): Promise<T> {
  let timer: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`AI generation timed out after ${timeoutMs}ms`)), timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timer!);
  }
}

export const aiService = {
  /**
   * 1. AI Career Assistant (FR-13)
   */
  async chatAdvisor(
    userId: string,
    userQuery: string,
    history: Array<{ role: 'user' | 'model'; text: string }> = []
  ) {
    const profile = await prepareProfileData(userId);
    const gemini = getGeminiClient();

    let reply = '';
    let isDemo = false;
    let engine = 'Google Gemini (gemini-3.8-flash)';
    let suggestedAction: any = undefined;

    if (gemini && hasLiveAiKey()) {
      try {
        const { systemInstruction, prompt } = buildChatAdvisorPrompt(userQuery, profile, history);
        const response = await withTimeout(
          gemini.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
            config: {
              systemInstruction,
            },
          }),
          4000
        );

        reply = response.text || '';
        if (!reply.trim()) {
          throw new Error('Empty response received from Gemini model');
        }
      } catch (err: any) {
        console.warn('[AI Service] Gemini chat failed or unavailable, falling back to deterministic engine:', err?.message || err);
        const fallback = deterministicAiService.generateChatAdvice(userQuery, profile);
        reply = fallback.reply;
        suggestedAction = fallback.suggestedAction;
        isDemo = true;
        engine = fallback.engine;
      }
    } else {
      const fallback = deterministicAiService.generateChatAdvice(userQuery, profile);
      reply = fallback.reply;
      suggestedAction = fallback.suggestedAction;
      isDemo = true;
      engine = fallback.engine;
    }

    // Persist recommendation
    await aiStorage.saveRecommendation({
      userId,
      type: 'CHAT_ADVICE',
      prompt: userQuery,
      responseData: { reply, isDemo, engine, suggestedAction },
    });

    return {
      reply,
      suggestedAction,
      isDemo,
      engine,
      advisoryNotice: 'Advisory guidance only. AI suggestions do not alter profile records or guarantee employment.',
    };
  },

  /**
   * 2. CV Analysis (FR-14)
   */
  async analyzeCv(userId: string) {
    const profile = await prepareProfileData(userId);
    const gemini = getGeminiClient();

    let analysis: any = null;
    let isDemo = false;
    let engine = 'Google Gemini (gemini-3.8-flash)';

    if (gemini && hasLiveAiKey()) {
      try {
        const { systemInstruction, prompt } = buildCvAnalysisPrompt(profile);
        const response = await withTimeout(
          gemini.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  overallScore: { type: Type.NUMBER, description: 'Score between 0 and 100' },
                  summaryCritique: { type: Type.STRING },
                  strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                  keywordSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                  sectionImprovements: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        section: { type: Type.STRING },
                        currentObservation: { type: Type.STRING },
                        recommendedAction: { type: Type.STRING },
                      },
                    },
                  },
                },
              },
            },
          }),
          4000
        );

        const rawText = (response.text || '{}').trim();
        const parsed = JSON.parse(rawText);
        analysis = validateCvAnalysis(parsed);
      } catch (err: any) {
        console.warn('[AI Service] Gemini CV analysis failed, falling back to deterministic engine:', err?.message || err);
        analysis = deterministicAiService.generateCvAnalysis(profile);
        isDemo = true;
        engine = analysis.engine;
      }
    } else {
      analysis = deterministicAiService.generateCvAnalysis(profile);
      isDemo = true;
      engine = analysis.engine;
    }

    // Persist recommendation
    await aiStorage.saveRecommendation({
      userId,
      type: 'CV_CRITIQUE',
      prompt: `CV Analysis for ${profile.fullName}`,
      responseData: analysis,
      score: analysis.overallScore,
    });

    return {
      ...analysis,
      isDemo,
      engine,
      advisoryNotice: 'Advisory CV critique only. Profile records remain unchanged.',
    };
  },

  /**
   * 3. Skill-Gap Analysis (FR-15)
   */
  async analyzeSkillGap(userId: string, targetRoleInput?: string) {
    const profile = await prepareProfileData(userId);
    const targetRole = targetRoleInput?.trim() || profile.targetRole || 'Associate Full-Stack Software Engineer';
    const gemini = getGeminiClient();

    let gapResult: any = null;
    let isDemo = false;
    let engine = 'Google Gemini (gemini-3.8-flash)';

    if (gemini && hasLiveAiKey()) {
      try {
        const { systemInstruction, prompt } = buildSkillGapPrompt(profile, targetRole);
        const response = await withTimeout(
          gemini.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  targetRole: { type: Type.STRING },
                  matchPercentage: { type: Type.NUMBER },
                  matchedSkills: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        skill: { type: Type.STRING },
                        candidateProficiency: { type: Type.STRING },
                        requiredProficiency: { type: Type.STRING },
                        matchStatus: { type: Type.STRING },
                      },
                    },
                  },
                  missingSkills: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        skill: { type: Type.STRING },
                        importance: { type: Type.STRING },
                        recommendedCourseTopic: { type: Type.STRING },
                        reason: { type: Type.STRING },
                      },
                    },
                  },
                  learningSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  summary: { type: Type.STRING },
                },
              },
            },
          }),
          4000
        );

        const rawText = (response.text || '{}').trim();
        const parsed = JSON.parse(rawText);
        gapResult = validateSkillGap(parsed, targetRole);
      } catch (err: any) {
        console.warn('[AI Service] Gemini Skill Gap failed, falling back to deterministic engine:', err?.message || err);
        gapResult = deterministicAiService.generateSkillGap(profile, targetRole);
        isDemo = true;
        engine = gapResult.engine;
      }
    } else {
      gapResult = deterministicAiService.generateSkillGap(profile, targetRole);
      isDemo = true;
      engine = gapResult.engine;
    }

    // Persist recommendation
    await aiStorage.saveRecommendation({
      userId,
      type: 'SKILL_GAP',
      prompt: `Skill Gap for ${targetRole}`,
      responseData: gapResult,
      score: gapResult.matchPercentage,
    });

    return {
      ...gapResult,
      isDemo,
      engine,
      advisoryNotice: 'Skill-gap benchmark is advisory and reflects industry role standards.',
    };
  },

  /**
   * 4. Career Roadmap (FR-12 / FR-15)
   */
  async generateRoadmap(userId: string, targetRoleInput?: string, timelineMonths: number = 6) {
    const profile = await prepareProfileData(userId);
    const targetRole = targetRoleInput?.trim() || profile.targetRole || 'Associate Full-Stack Software Engineer';
    const gemini = getGeminiClient();

    let roadmapResult: any = null;
    let isDemo = false;
    let engine = 'Google Gemini (gemini-3.8-flash)';

    if (gemini && hasLiveAiKey()) {
      try {
        const { systemInstruction, prompt } = buildCareerRoadmapPrompt(profile, targetRole, timelineMonths);
        const response = await withTimeout(
          gemini.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  targetRole: { type: Type.STRING },
                  horizonMonths: { type: Type.NUMBER },
                  milestones: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        milestoneNumber: { type: Type.INTEGER },
                        skill: { type: Type.STRING },
                        learningObjective: { type: Type.STRING },
                        suggestedResource: { type: Type.STRING },
                        priority: { type: Type.STRING },
                        estimatedDuration: { type: Type.STRING },
                        estimatedDurationLabel: { type: Type.STRING },
                      },
                    },
                  },
                  strategicAdvice: { type: Type.STRING },
                },
              },
            },
          }),
          4000
        );

        const rawText = (response.text || '{}').trim();
        const parsed = JSON.parse(rawText);
        roadmapResult = validateCareerRoadmap(parsed, targetRole);
      } catch (err: any) {
        console.warn('[AI Service] Gemini Roadmap failed, falling back to deterministic engine:', err?.message || err);
        roadmapResult = deterministicAiService.generateCareerRoadmap(profile, targetRole, timelineMonths);
        isDemo = true;
        engine = roadmapResult.engine;
      }
    } else {
      roadmapResult = deterministicAiService.generateCareerRoadmap(profile, targetRole, timelineMonths);
      isDemo = true;
      engine = roadmapResult.engine;
    }

    // Persist recommendation
    await aiStorage.saveRecommendation({
      userId,
      type: 'ROADMAP',
      prompt: `Roadmap for ${targetRole} (${timelineMonths} months)`,
      responseData: roadmapResult,
    });

    return {
      ...roadmapResult,
      isDemo,
      engine,
      advisoryNotice: 'Estimated durations are AI suggestions based on typical learning curves.',
    };
  },

  /**
   * Recommendations history
   */
  async getRecommendationsHistory(userId: string, type?: string) {
    return aiStorage.getRecommendationsByUser(userId, type);
  },
};
