import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { hashService } from '../../common/services/hashing.service.js';
import { bcriptService } from '../../common/services/bcript.service.js';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from "@nestjs/jwt"
import jwtSetting from './setting/jwt.setting.js';

@Module({
  imports: [ PrismaModule, ConfigModule.forFeature(jwtSetting), JwtModule.registerAsync(jwtSetting.asProvider()) ],
  providers: [AuthService, { provide: hashService, useClass: bcriptService }],
  exports: [JwtModule, ConfigModule],
  controllers: [AuthController]
})
export class AuthModule {}
