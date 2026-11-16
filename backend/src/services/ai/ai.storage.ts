import { prisma, isDatabaseConnected } from '../../config/db';
import { randomUUID } from 'crypto';

export interface StoredRecommendation {
  id: string;
  jobSeekerId: string;
  type: string; // 'CV_CRITIQUE' | 'SKILL_GAP' | 'ROADMAP' | 'CHAT_ADVICE'
  prompt: string;
  responseData: any;
  score?: number | null;
  createdAt: Date;
}

// In-memory fallback for environment when PostgreSQL is unavailable
export const inMemoryRecommendations: StoredRecommendation[] = [];

export const aiStorage = {
  async saveRecommendation(data: {
    userId: string;
    type: string;
    prompt: string;
    responseData: any;
    score?: number | null;
  }): Promise<StoredRecommendation> {
    const record: StoredRecommendation = {
      id: `rec_${randomUUID().slice(0, 8)}`,
      jobSeekerId: data.userId,
      type: data.type,
      prompt: data.prompt,
      responseData: data.responseData,
      score: data.score ?? null,
      createdAt: new Date(),
    };

    try {
      const isDbLive = await isDatabaseConnected();
      if (isDbLive && prisma && (prisma as any).aIRecommendation) {
        // Find profile id
        const profile = await (prisma as any).jobSeekerProfile.findFirst({
          where: { userId: data.userId },
        });
        if (profile) {
          const created = await (prisma as any).aIRecommendation.create({
            data: {
              jobSeekerId: profile.id,
              type: data.type,
              prompt: data.prompt,
              responseData: data.responseData,
              score: data.score ?? null,
            },
          });
          return created;
        }
      }
    } catch (err) {
      // Fall through to in-memory store
    }

    inMemoryRecommendations.unshift(record);
    return record;
  },

  async getRecommendationsByUser(userId: string, type?: string): Promise<StoredRecommendation[]> {
    try {
      const isDbLive = await isDatabaseConnected();
      if (isDbLive && prisma && (prisma as any).aIRecommendation) {
        const profile = await (prisma as any).jobSeekerProfile.findFirst({
          where: { userId },
        });
        if (profile) {
          const whereClause: any = { jobSeekerId: profile.id };
          if (type) whereClause.type = type;
          const records = await (prisma as any).aIRecommendation.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' },
            take: 20,
          });
          if (records && records.length > 0) return records;
        }
      }
    } catch (err) {
      // Fallback
    }

    return inMemoryRecommendations.filter(
      (r) => r.jobSeekerId === userId && (!type || r.type === type)
    );
  },
};
