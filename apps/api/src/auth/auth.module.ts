import { Module } from '@nestjs/common';
import { QueuesModule } from '../queues/queues.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthRateLimitGuard } from './rate-limit.guard';

@Module({
  imports: [QueuesModule],
  controllers: [AuthController],
  providers: [AuthService, AuthRateLimitGuard],
  exports: [AuthService],
})
export class AuthModule {}
