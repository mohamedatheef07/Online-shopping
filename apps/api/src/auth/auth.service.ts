import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  NotFoundException,
  Logger,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../notifications/email.service';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';
import {
  RegisterCustomerDto,
  LoginDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  VerifyEmailDto,
} from './dto/auth.dto';
import { UserRole } from '@prisma/client';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly SESSION_EXPIRY_DAYS = 7;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  // ─── Register ──────────────────────────────────────────────────────────────

  async registerCustomer(dto: RegisterCustomerDto, ipAddress?: string) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await argon2.hash(dto.password);
    const emailVerificationToken = crypto.randomBytes(32).toString('hex');
    const emailVerificationExpiry = new Date(
      Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    );

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        passwordHash,
        role: UserRole.CUSTOMER,
        emailVerificationToken,
        emailVerificationExpiry,
        customerProfile: {
          create: {
            firstName: dto.firstName,
            lastName: dto.lastName,
          },
        },
      },
      include: { customerProfile: true },
    });

    this.logger.log(`Customer registered: ${user.id}`);

    const appUrl = this.configService.get<string>('APP_URL') ?? 'http://localhost:3000';
    await this.emailService.sendEmail({
      to: user.email,
      subject: 'Verify your On?Line account email',
      text: `Welcome to On?Line! Verify your email using: ${appUrl}/verify-email?token=${emailVerificationToken}`,
    });

    return {
      message:
        'Registration successful. Please check your email to verify your account.',
      ...(this.configService.get('NODE_ENV') !== 'production' && {
        devEmailVerificationToken: emailVerificationToken,
      }),
      userId: user.id,
    };
  }

  // ─── Verify Email ──────────────────────────────────────────────────────────

  async verifyEmail(dto: VerifyEmailDto) {
    const user = await this.prisma.user.findUnique({
      where: { emailVerificationToken: dto.token },
    });

    if (!user) throw new BadRequestException('Invalid or expired verification token');
    if (user.emailVerificationExpiry && user.emailVerificationExpiry < new Date()) {
      throw new BadRequestException('Verification token has expired. Please request a new one.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpiry: null,
      },
    });

    return { message: 'Email verified successfully. You may now log in.' };
  }

  // ─── Login ─────────────────────────────────────────────────────────────────

  async login(dto: LoginDto, userAgent?: string, ipAddress?: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (!user) throw new UnauthorizedException('Invalid email or password');
    if (!user.isActive) throw new ForbiddenException('This account has been deactivated');

    const passwordValid = await argon2.verify(user.passwordHash, dto.password);
    if (!passwordValid) throw new UnauthorizedException('Invalid email or password');

    if (!user.emailVerified) {
      throw new ForbiddenException(
        'Please verify your email address before logging in',
      );
    }

    const session = await this.createSession(user.id, userAgent, ipAddress);

    return {
      sessionToken: session.token,
      expiresAt: session.expiresAt,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }

  // ─── Logout ────────────────────────────────────────────────────────────────

  async logout(token: string) {
    const tokenHash = this.hashToken(token);
    await this.prisma.userSession.deleteMany({ where: { tokenHash } });
    return { message: 'Logged out successfully' };
  }

  // ─── Forgot Password ───────────────────────────────────────────────────────

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    // Always return the same message to prevent email enumeration
    const safeMessage =
      'If an account exists with this email, a password reset link has been sent.';

    if (!user || !user.isActive) return { message: safeMessage };

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: resetToken,
        passwordResetExpiry: resetExpiry,
      },
    });

    const appUrl = this.configService.get<string>('APP_URL') ?? 'http://localhost:3000';
    await this.emailService.sendEmail({
      to: user.email,
      subject: 'Reset your On?Line password',
      text: `Reset your password using: ${appUrl}/reset-password?token=${resetToken}`,
    });
    this.logger.log(`Password reset requested for user: ${user.id}`);

    return {
      message: safeMessage,
      ...(this.configService.get('NODE_ENV') !== 'production' && {
        devResetToken: resetToken,
      }),
    };
  }

  // ─── Reset Password ────────────────────────────────────────────────────────

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { passwordResetToken: dto.token },
    });

    if (!user) throw new BadRequestException('Invalid or expired reset token');
    if (user.passwordResetExpiry && user.passwordResetExpiry < new Date()) {
      throw new BadRequestException('Reset token has expired. Please request a new one.');
    }

    const passwordHash = await argon2.hash(dto.password);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          passwordResetToken: null,
          passwordResetExpiry: null,
        },
      }),
      // Invalidate all existing sessions on password reset
      this.prisma.userSession.deleteMany({ where: { userId: user.id } }),
    ]);

    return { message: 'Password reset successfully. Please log in with your new password.' };
  }

  // ─── Session Validation ────────────────────────────────────────────────────

  async validateSession(token: string) {
    const tokenHash = this.hashToken(token);
    const session = await this.prisma.userSession.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!session) return null;
    if (session.expiresAt < new Date()) {
      await this.prisma.userSession.delete({ where: { id: session.id } });
      return null;
    }
    if (!session.user.isActive) return null;

    return session.user;
  }

  // ─── Admin Bootstrap ───────────────────────────────────────────────────────

  async bootstrapAdmin(
    email: string,
    password: string,
    profile?: { firstName?: string; lastName?: string; phone?: string },
  ) {
    const existingAdmin = await this.prisma.user.findFirst({
      where: { role: UserRole.ADMIN },
    });

    if (existingAdmin) {
      throw new ConflictException(
        'An administrator account already exists. Use the normal login flow.',
      );
    }

    const existing = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await argon2.hash(password);

    const admin = await this.prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        role: UserRole.ADMIN,
        emailVerified: true,
        ...(profile?.firstName
          ? {
              customerProfile: {
                create: {
                  firstName: profile.firstName,
                  lastName: profile.lastName ?? '',
                  phone: profile.phone,
                },
              },
            }
          : {}),
      },
    });

    this.logger.log(`Admin account bootstrapped: ${admin.id}`);
    return { message: 'Administrator account created successfully', userId: admin.id };
  }

  // ─── Private Helpers ───────────────────────────────────────────────────────

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private async createSession(
    userId: string,
    userAgent?: string,
    ipAddress?: string,
  ) {
    const token = crypto.randomBytes(48).toString('hex');
    const tokenHash = this.hashToken(token);
    const expiresAt = new Date(
      Date.now() + this.SESSION_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
    );

    await this.prisma.userSession.create({
      data: { userId, tokenHash, expiresAt, userAgent, ipAddress },
    });

    return { token, expiresAt };
  }
}
