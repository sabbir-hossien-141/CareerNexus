import bcrypt from 'bcryptjs';
import { prisma } from '../config/db';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken, TokenPayload } from '../utils/jwt';
import { AppError } from '../middleware/errorHandler';
import { sanitizeText } from '../utils/sanitize';

export interface RegisterJobSeekerDTO {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  university?: string;
  major?: string;
}

export interface RegisterCompanyDTO {
  email: string;
  password: string;
  fullName: string;
  companyName: string;
  industry?: string;
  location?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

// In-Memory fallback store populated synchronously with pre-hashed demo credentials
export interface MemoryUser {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: string;
  status: string;
  createdAt: Date;
  profile?: any;
  company?: any;
}

const DEMO_PASSWORD_HASH = bcrypt.hashSync('password123', 10);

export const memoryUsers: Map<string, MemoryUser> = new Map([
  [
    'student@careernexus.edu',
    {
      id: 'usr_student_01',
      email: 'student@careernexus.edu',
      passwordHash: DEMO_PASSWORD_HASH,
      fullName: 'Alex Morgan',
      role: 'JOB_SEEKER',
      status: 'ACTIVE',
      createdAt: new Date(),
      profile: {
        headline: 'Senior Computer Science Student & Aspiring Full-Stack Engineer',
        currentUniversity: 'State University of Technology',
        major: 'Computer Science',
        gpa: 3.88,
      },
    },
  ],
  [
    'recruiter@techcorp.com',
    {
      id: 'usr_company_01',
      email: 'recruiter@techcorp.com',
      passwordHash: DEMO_PASSWORD_HASH,
      fullName: 'Sarah Jenkins',
      role: 'COMPANY',
      status: 'ACTIVE',
      createdAt: new Date(),
      company: {
        companyName: 'TechCorp Cloud Solutions',
        industry: 'Enterprise Cloud & AI',
        location: 'Seattle, WA',
        verified: true,
      },
    },
  ],
  [
    'recruiter@fintechvanguard.com',
    {
      id: 'usr_company_02',
      email: 'recruiter@fintechvanguard.com',
      passwordHash: DEMO_PASSWORD_HASH,
      fullName: 'Marcus Sterling',
      role: 'COMPANY',
      status: 'ACTIVE',
      createdAt: new Date(),
      company: {
        companyName: 'Fintech Vanguard',
        industry: 'Financial Technologies & Banking',
        location: 'Remote (US & Canada)',
        verified: true,
      },
    },
  ],
  [
    'admin@careernexus.edu',
    {
      id: 'usr_admin_01',
      email: 'admin@careernexus.edu',
      passwordHash: DEMO_PASSWORD_HASH,
      fullName: 'Prof. David Vance',
      role: 'ADMIN',
      status: 'ACTIVE',
      createdAt: new Date(),
    },
  ],
  [
    'owner@careernexus.edu',
    {
      id: 'usr_owner_01',
      email: 'owner@careernexus.edu',
      passwordHash: DEMO_PASSWORD_HASH,
      fullName: 'Elena Rostova',
      role: 'OWNER',
      status: 'ACTIVE',
      createdAt: new Date(),
    },
  ],
]);

// Helper to sanitize user object (never return password hash!)
function sanitizeUser(user: any) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

export const authService = {
  /**
   * Register a new Job Seeker / Student
   */
  async registerJobSeeker(dto: RegisterJobSeekerDTO) {
    const normalizedEmail = dto.email.trim().toLowerCase();

    // Check duplicate email
    if (prisma) {
      try {
        const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (existing) {
          throw new AppError('An account with this email address already exists.', 409, 'DUPLICATE_EMAIL');
        }

        const passwordHash = await hashPassword(dto.password);
        const newUser = await prisma.user.create({
          data: {
            email: normalizedEmail,
            passwordHash,
            fullName: dto.fullName.trim(),
            role: 'JOB_SEEKER',
            status: 'ACTIVE',
            jobSeekerProfile: {
              create: {
                phone: dto.phone,
                currentUniversity: dto.university,
                major: dto.major,
              },
            },
          },
          include: {
            jobSeekerProfile: true,
          },
        });

        const tokenPayload: TokenPayload = {
          userId: newUser.id,
          email: newUser.email,
          role: newUser.role,
          fullName: newUser.fullName,
        };
        const token = generateToken(tokenPayload);

        return {
          user: sanitizeUser(newUser),
          token,
        };
      } catch (err: any) {
        if (err instanceof AppError) throw err;
        // Fall back to memory store if database is offline
      }
    }

    // Memory Store Fallback
    if (memoryUsers.has(normalizedEmail)) {
      throw new AppError('An account with this email address already exists.', 409, 'DUPLICATE_EMAIL');
    }

    const passwordHash = await hashPassword(dto.password);
    const newId = `usr_${Date.now()}`;
    const userRecord: MemoryUser = {
      id: newId,
      email: normalizedEmail,
      passwordHash,
      fullName: dto.fullName.trim(),
      role: 'JOB_SEEKER',
      status: 'ACTIVE',
      createdAt: new Date(),
      profile: {
        phone: dto.phone,
        currentUniversity: dto.university,
        major: dto.major,
      },
    };

    memoryUsers.set(normalizedEmail, userRecord);

    const tokenPayload: TokenPayload = {
      userId: userRecord.id,
      email: userRecord.email,
      role: userRecord.role,
      fullName: userRecord.fullName,
    };
    const token = generateToken(tokenPayload);

    return {
      user: sanitizeUser(userRecord),
      token,
    };
  },

  /**
   * Register a new Company Recruiter
   */
  async registerCompany(dto: RegisterCompanyDTO) {
    const normalizedEmail = dto.email.trim().toLowerCase();

    // Check duplicate email
    if (prisma) {
      try {
        const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (existing) {
          throw new AppError('An account with this email address already exists.', 409, 'DUPLICATE_EMAIL');
        }

        const passwordHash = await hashPassword(dto.password);
        const newUser = await prisma.user.create({
          data: {
            email: normalizedEmail,
            passwordHash,
            fullName: dto.fullName.trim(),
            role: 'COMPANY',
            status: 'ACTIVE',
            company: {
              create: {
                companyName: dto.companyName.trim(),
                industry: dto.industry,
                location: dto.location,
              },
            },
          },
          include: {
            company: true,
          },
        });

        const tokenPayload: TokenPayload = {
          userId: newUser.id,
          email: newUser.email,
          role: newUser.role,
          fullName: newUser.fullName,
        };
        const token = generateToken(tokenPayload);

        return {
          user: sanitizeUser(newUser),
          token,
        };
      } catch (err: any) {
        if (err instanceof AppError) throw err;
      }
    }

    // Memory Store Fallback
    if (memoryUsers.has(normalizedEmail)) {
      throw new AppError('An account with this email address already exists.', 409, 'DUPLICATE_EMAIL');
    }

    const passwordHash = await hashPassword(dto.password);
    const newId = `usr_comp_${Date.now()}`;
    const userRecord: MemoryUser = {
      id: newId,
      email: normalizedEmail,
      passwordHash,
      fullName: dto.fullName.trim(),
      role: 'COMPANY',
      status: 'ACTIVE',
      createdAt: new Date(),
      company: {
        companyName: dto.companyName.trim(),
        industry: dto.industry,
        location: dto.location,
      },
    };

    memoryUsers.set(normalizedEmail, userRecord);

    const tokenPayload: TokenPayload = {
      userId: userRecord.id,
      email: userRecord.email,
      role: userRecord.role,
      fullName: userRecord.fullName,
    };
    const token = generateToken(tokenPayload);

    return {
      user: sanitizeUser(userRecord),
      token,
    };
  },

  /**
   * Authenticate user credentials and return signed JWT
   */
  async login(dto: LoginDTO) {
    const normalizedEmail = dto.email.trim().toLowerCase();

    let user: any = null;

    if (prisma) {
      try {
        user = await prisma.user.findUnique({
          where: { email: normalizedEmail },
          include: {
            jobSeekerProfile: true,
            company: true,
            adminRecord: true,
          },
        });
      } catch (e) {
        // Fall back to memory store
      }
    }

    if (!user) {
      user = memoryUsers.get(normalizedEmail);
    }

    if (!user) {
      throw new AppError('Invalid email or password credentials.', 401, 'INVALID_CREDENTIALS');
    }

    if (user.status === 'SUSPENDED') {
      throw new AppError('Your account has been suspended by administration.', 403, 'ACCOUNT_SUSPENDED');
    }

    const isMatch = await comparePassword(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password credentials.', 401, 'INVALID_CREDENTIALS');
    }

    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };
    const token = generateToken(tokenPayload);

    return {
      user: sanitizeUser(user),
      token,
    };
  },

  /**
   * Fetch current authenticated user session
   */
  async getCurrentUser(userId: string) {
    let user: any = null;

    if (prisma) {
      try {
        user = await prisma.user.findUnique({
          where: { id: userId },
          include: {
            jobSeekerProfile: true,
            company: true,
            adminRecord: true,
          },
        });
      } catch (e) {
        // Fall back
      }
    }

    if (!user) {
      for (const mUser of memoryUsers.values()) {
        if (mUser.id === userId) {
          user = mUser;
          break;
        }
      }
    }

    if (!user) {
      throw new AppError('User session not found.', 404, 'USER_NOT_FOUND');
    }

    return sanitizeUser(user);
  },

  /**
   * Helper for tests to inspect store or clear
   */
  _getMemoryUsers() {
    return memoryUsers;
  },
};
