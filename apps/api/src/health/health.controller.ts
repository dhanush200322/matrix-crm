import { Controller, Get } from '@nestjs/common';
import type { HealthCheckResponse } from '@matrix-crm/types';
import { HealthService } from './health.service';

@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  async getHealth(): Promise<HealthCheckResponse> {
    return this.healthService.getHealth();
  }
}
