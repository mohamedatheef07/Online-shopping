import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Platform health check' })
  @ApiResponse({ status: 200, description: 'Healthy API status' })
  getHealth() {
    return {
      status: 'ok',
      service: 'On?Line API',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV ?? 'development',
    };
  }
}
