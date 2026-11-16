import { Request, Response, NextFunction } from 'express';
import { profileService } from '../services/profile.service';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middleware/errorHandler';
import {
  validateProfileUpdate,
  validateEducation,
  validateSkill,
  validateProject,
  validateCertification,
  validateCareerGoal,
} from '../validators/profile.validator';

export const profileController = {
  /**
   * GET /api/profile
   */
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const profile = await profileService.getProfile(userId);
      return sendSuccess(res, profile, 'Profile retrieved successfully.');
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /api/profile
   */
  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const validated = validateProfileUpdate(req.body);
      const updated = await profileService.updateProfile(userId, validated);
      return sendSuccess(res, updated, 'Profile updated successfully.');
    } catch (err) {
      next(err);
    }
  },

  // ------------------------------------------------------------------
  // Education Handlers
  // ------------------------------------------------------------------
  async addEducation(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const validated = validateEducation(req.body);
      const created = await profileService.addEducation(userId, validated);
      return sendSuccess(res, created, 'Education record added successfully.', 201);
    } catch (err) {
      next(err);
    }
  },

  async updateEducation(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const { id } = req.params;
      const validated = validateEducation(req.body);
      const updated = await profileService.updateEducation(userId, id, validated);
      return sendSuccess(res, updated, 'Education record updated successfully.');
    } catch (err) {
      next(err);
    }
  },

  async deleteEducation(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const { id } = req.params;
      const result = await profileService.deleteEducation(userId, id);
      return sendSuccess(res, result, 'Education record removed.');
    } catch (err) {
      next(err);
    }
  },

  // ------------------------------------------------------------------
  // Skill Handlers
  // ------------------------------------------------------------------
  async addSkill(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const validated = validateSkill(req.body);
      const created = await profileService.addSkill(userId, validated);
      return sendSuccess(res, created, 'Skill added to profile.', 201);
    } catch (err) {
      next(err);
    }
  },

  async updateSkill(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const { id } = req.params;
      const validated = validateSkill(req.body);
      const updated = await profileService.updateSkill(userId, id, validated);
      return sendSuccess(res, updated, 'Skill updated successfully.');
    } catch (err) {
      next(err);
    }
  },

  async deleteSkill(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const { id } = req.params;
      const result = await profileService.deleteSkill(userId, id);
      return sendSuccess(res, result, 'Skill removed from profile.');
    } catch (err) {
      next(err);
    }
  },

  // ------------------------------------------------------------------
  // Project Handlers
  // ------------------------------------------------------------------
  async addProject(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const validated = validateProject(req.body);
      const created = await profileService.addProject(userId, validated);
      return sendSuccess(res, created, 'Project created successfully.', 201);
    } catch (err) {
      next(err);
    }
  },

  async updateProject(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const { id } = req.params;
      const validated = validateProject(req.body);
      const updated = await profileService.updateProject(userId, id, validated);
      return sendSuccess(res, updated, 'Project updated successfully.');
    } catch (err) {
      next(err);
    }
  },

  async deleteProject(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const { id } = req.params;
      const result = await profileService.deleteProject(userId, id);
      return sendSuccess(res, result, 'Project deleted.');
    } catch (err) {
      next(err);
    }
  },

  // ------------------------------------------------------------------
  // Certification Handlers
  // ------------------------------------------------------------------
  async addCertification(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const validated = validateCertification(req.body);
      const created = await profileService.addCertification(userId, validated);
      return sendSuccess(res, created, 'Certification added successfully.', 201);
    } catch (err) {
      next(err);
    }
  },

  async updateCertification(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const { id } = req.params;
      const validated = validateCertification(req.body);
      const updated = await profileService.updateCertification(userId, id, validated);
      return sendSuccess(res, updated, 'Certification updated successfully.');
    } catch (err) {
      next(err);
    }
  },

  async deleteCertification(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const { id } = req.params;
      const result = await profileService.deleteCertification(userId, id);
      return sendSuccess(res, result, 'Certification removed.');
    } catch (err) {
      next(err);
    }
  },

  // ------------------------------------------------------------------
  // Career Goal Handlers
  // ------------------------------------------------------------------
  async addCareerGoal(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const validated = validateCareerGoal(req.body);
      const created = await profileService.addCareerGoal(userId, validated);
      return sendSuccess(res, created, 'Career goal added successfully.', 201);
    } catch (err) {
      next(err);
    }
  },

  async updateCareerGoal(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const { id } = req.params;
      const validated = validateCareerGoal(req.body);
      const updated = await profileService.updateCareerGoal(userId, id, validated);
      return sendSuccess(res, updated, 'Career goal updated successfully.');
    } catch (err) {
      next(err);
    }
  },

  async deleteCareerGoal(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const { id } = req.params;
      const result = await profileService.deleteCareerGoal(userId, id);
      return sendSuccess(res, result, 'Career goal removed.');
    } catch (err) {
      next(err);
    }
  },

  // ------------------------------------------------------------------
  // Skills Taxonomy Handler
  // ------------------------------------------------------------------
  async getSkillsTaxonomy(req: Request, res: Response, next: NextFunction) {
    try {
      const taxonomy = await profileService.getSkillsTaxonomy();
      return sendSuccess(res, taxonomy, 'Skills taxonomy catalog retrieved.');
    } catch (err) {
      next(err);
    }
  },
};
