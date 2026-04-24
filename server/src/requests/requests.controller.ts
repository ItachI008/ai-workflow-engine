import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { RequestsService } from './requests.service';
import { CreateRequestDto } from './dto/create-request.dto';

@Controller('requests')
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateRequestDto) {
    // Delegate entirely to service — no business logic here
    const request = await this.requestsService.create(dto);
    return {
      success: true,
      message: 'Request submitted successfully. AI enrichment is in progress.',
      data: {
        id: request._id,
        name: request.name,
        email: request.email,
        createdAt: request['createdAt'],
      },
    };
  }

  @Get()
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('category') category?: string,
  ) {
    const result = await this.requestsService.findAll(
      Math.max(1, parseInt(page, 10) || 1),
      Math.min(50, Math.max(1, parseInt(limit, 10) || 10)),
      category,
    );
    return {
      success: true,
      ...result,
    };
  }
}
