import { Request, Response, NextFunction } from 'express';
import { cvService } from '../services/cv.service';
import { sendSuccess } from '../utils/response';
import { AppError } from '../middleware/errorHandler';

export const cvController = {
  /**
   * GET /api/cv
   * Retrieves active CV configuration and populated candidate profile
   */
  async getCV(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const data = await cvService.getCV(userId);
      return sendSuccess(res, data, 'CV data and profile loaded.');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/cv & PUT /api/cv
   * Saves or updates the candidate's CV configuration
   */
  async saveCV(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const updated = await cvService.saveCV(userId, req.body || {});
      return sendSuccess(res, updated, 'CV configuration saved successfully.');
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/cv/config
   * Quick save for section selection and ordering
   */
  async updateConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');

      const { sectionOrder, selectedSections, theme, includePhone, includeGpa } = req.body || {};
      const updated = await cvService.saveCV(userId, {
        sectionOrder,
        selectedSections,
        theme,
        includePhone,
        includeGpa,
      });
      return sendSuccess(res, updated, 'CV sections and layout updated.');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/cv/export-pdf or GET /api/cv/export-pdf
   * Compiles and streams the binary PDF file to the client
   */
  async exportPDF(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;
      if (!userId) throw new AppError('Authentication required to export CV.', 401, 'UNAUTHORIZED');

      const overrides = req.body || {};
      const { buffer, filename } = await cvService.generatePDF(userId, overrides);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', buffer.length);
      res.setHeader('Cache-Control', 'no-cache');

      return res.end(buffer);
    } catch (err) {
      next(err);
    }
  },
};
