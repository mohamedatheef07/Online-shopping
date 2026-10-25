import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AuthGuard } from './guards/auth.guard';
import { Reflector } from '@nestjs/core';

@Module({
  controllers: [AuthController],
  providers: [AuthService, AuthGuard, Reflector],
  exports: [AuthService, AuthGuard],
})
export class AuthModule {}
