import { Request, Response, NextFunction } from 'express';
import { aiService } from '../services/ai/ai.service';
import { sendSuccess, sendError } from '../utils/response';
import { AppError } from '../middleware/errorHandler';

export const aiController = {
  /**
   * POST /api/ai/chat
   * Career Advisor Assistant
   */
  async chat(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required to access AI Career Assistant', 401, 'UNAUTHORIZED');
      }

      const { message, history } = req.body;
      if (!message || typeof message !== 'string' || !message.trim()) {
        throw new AppError('Message is required and must be non-empty text', 400, 'VALIDATION_ERROR');
      }

      const result = await aiService.chatAdvisor(userId, message.trim(), Array.isArray(history) ? history : []);
      return sendSuccess(res, result, 'AI Advisor response generated');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/ai/cv-analysis
   * Comprehensive CV Review
   */
  async cvAnalysis(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required to analyze CV', 401, 'UNAUTHORIZED');
      }

      const result = await aiService.analyzeCv(userId);
      return sendSuccess(res, result, 'CV analysis completed successfully');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/ai/skill-gap
   * Skill-Gap Analysis
   */
  async skillGap(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required for skill-gap analysis', 401, 'UNAUTHORIZED');
      }

      const { targetRole } = req.body || {};
      const result = await aiService.analyzeSkillGap(userId, targetRole);
      return sendSuccess(res, result, 'Skill-gap benchmark calculated');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/ai/career-roadmap
   * Milestone Career Roadmap
   */
  async careerRoadmap(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required to generate roadmap', 401, 'UNAUTHORIZED');
      }

      const { targetRole, timelineMonths } = req.body || {};
      const parsedMonths = Number(timelineMonths);
      const months = isNaN(parsedMonths) ? 6 : Math.max(1, Math.min(24, parsedMonths));

      const result = await aiService.generateRoadmap(userId, targetRole, months);
      return sendSuccess(res, result, 'Career progression roadmap generated');
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/ai/recommendations
   * Historical AI recommendations for candidate
   */
  async getRecommendations(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;
      if (!userId) {
        throw new AppError('Authentication required to view recommendation history', 401, 'UNAUTHORIZED');
      }

      const type = req.query.type as string | undefined;
      const history = await aiService.getRecommendationsHistory(userId, type);
      return sendSuccess(res, { recommendations: history }, 'Recommendation history retrieved');
    } catch (err) {
      next(err);
    }
  },
};
