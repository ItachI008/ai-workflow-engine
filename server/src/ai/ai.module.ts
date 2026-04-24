import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';
import { AiService } from './ai.service';
import { Request, RequestSchema } from '../requests/schemas/request.schema';

@Module({
  imports: [
    HttpModule,
    MongooseModule.forFeature([{ name: Request.name, schema: RequestSchema }]),
  ],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
