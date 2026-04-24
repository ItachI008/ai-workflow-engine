import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Request, RequestDocument } from './schemas/request.schema';
import { CreateRequestDto } from './dto/create-request.dto';
import { AiService } from '../ai/ai.service';

export interface PaginatedRequests {
  data: RequestDocument[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class RequestsService {
  private readonly logger = new Logger(RequestsService.name);

  constructor(
    @InjectModel(Request.name) private requestModel: Model<RequestDocument>,
    private readonly aiService: AiService,
  ) {}

  async create(dto: CreateRequestDto): Promise<RequestDocument> {
    // Save immediately — AI enrichment happens asynchronously after responding 201
    const created = await this.requestModel.create({
      name: dto.name,
      email: dto.email,
      message: dto.message,
      category: null,
      summary: null,
      urgency: null,
    });

    // Fire-and-forget: AI enrichment runs in the background
    setImmediate(() => {
      this.aiService
        .enrichRequest(
          String(created._id),
          created.name,
          created.email,
          created.message,
        )
        .catch((err) =>
          this.logger.error(`Background AI enrichment error: ${err.message}`),
        );
    });

    return created;
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    category?: string,
  ): Promise<PaginatedRequests> {
    const filter: Record<string, unknown> = {};

    const validCategories = ['billing', 'support', 'feedback', 'general'];
    if (category && validCategories.includes(category)) {
      filter.category = category;
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.requestModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.requestModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
