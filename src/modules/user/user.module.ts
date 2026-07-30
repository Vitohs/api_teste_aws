import { Module } from '@nestjs/common';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { hashService } from '../../common/services/hashing.service.js';
import { bcriptService } from '../../common/services/bcript.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [UserController],
  providers: [UserService, { provide: hashService, useClass: bcriptService }],
  exports: [hashService]
})
export class UserModule {}
