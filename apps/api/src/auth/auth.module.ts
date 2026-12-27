import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AuthGuard } from './guards/auth.guard';
import { Reflector } from '@nestjs/core';
import { EmailService } from '../notifications/email.service';
import { RateLimitGuard } from '../common/guards/rate-limit.guard';

@Module({
  controllers: [AuthController],
  providers: [AuthService, AuthGuard, Reflector, EmailService, RateLimitGuard],
  exports: [AuthService, AuthGuard],
})
export class AuthModule {}
