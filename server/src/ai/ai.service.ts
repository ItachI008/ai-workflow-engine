import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Request, RequestDocument } from '../requests/schemas/request.schema';

interface AiEnrichment {
  category: 'billing' | 'support' | 'feedback' | 'general';
  summary: string;
  urgency: 'low' | 'medium' | 'high';
}

const FALLBACK_ENRICHMENT: AiEnrichment = {
  category: 'general',
  summary: 'Unable to generate summary at this time.',
  urgency: 'low',
};

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    @InjectModel(Request.name) private requestModel: Model<RequestDocument>,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async enrichRequest(requestId: string, name: string, email: string, message: string): Promise<void> {
  // Wait 2 seconds before calling AI to avoid rate limits
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  try {
    const enrichment = await this.callOpenRouter(name, email, message);
    await this.requestModel.findByIdAndUpdate(requestId, {
      category: enrichment.category,
      summary: enrichment.summary,
      urgency: enrichment.urgency,
    });
    this.logger.log(`Successfully enriched request ${requestId}`);
  } catch (error) {
    this.logger.error(`Failed to enrich request ${requestId}: ${error.message}`);
  }
}

  private async callOpenRouter(name: string, email: string, message: string): Promise<AiEnrichment> {
    const apiKey = this.configService.get<string>('OPENROUTER_API_KEY');

    const systemPrompt = `You are an intelligent support triage assistant for a SaaS platform. Your job is to analyse incoming user requests and classify them accurately.

Given a user submission, you must respond ONLY with a valid JSON object — no markdown, no code fences, no explanation, no preamble. Just raw JSON.

The JSON object must match this exact shape:
{
  "category": "<one of: billing | support | feedback | general>",
  "summary": "<a single clear sentence summarising the core issue or request>",
  "urgency": "<one of: low | medium | high>"
}

Classification rules:
- "billing": any mention of charges, invoices, payments, subscriptions, refunds, pricing
- "support": technical issues, bugs, errors, features not working, account access problems
- "feedback": suggestions, feature requests, compliments, improvement ideas
- "general": anything that does not clearly fit the above categories

Urgency rules:
- "high": financial loss, complete service outage, security issue, data loss, or explicit urgency signals
- "medium": degraded functionality, billing disputes, time-sensitive but not critical
- "low": general questions, feature requests, feedback, minor issues

Remember: respond with ONLY the JSON object. No other text.`;

    const userMessage = `Name: ${name}
Email: ${email}
Message: ${message}`;

    const response = await firstValueFrom(
      this.httpService.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'openrouter/auto',
          max_tokens: 200,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://ai-workflow-engine.app',
            'X-Title': 'AI Workflow Engine',
          },
          timeout: 15000,
        },
      ),
    );

    const rawContent: string = response.data?.choices?.[0]?.message?.content ?? '';
    return this.parseEnrichment(rawContent);
  }

  private parseEnrichment(raw: string): AiEnrichment {
    try {
      // Strip potential markdown code fences if the model misbehaves
      const cleaned = raw.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      const validCategories = ['billing', 'support', 'feedback', 'general'];
      const validUrgencies = ['low', 'medium', 'high'];

      return {
        category: validCategories.includes(parsed.category) ? parsed.category : 'general',
        summary: typeof parsed.summary === 'string' && parsed.summary.length > 0
          ? parsed.summary
          : FALLBACK_ENRICHMENT.summary,
        urgency: validUrgencies.includes(parsed.urgency) ? parsed.urgency : 'low',
      };
    } catch {
      this.logger.warn(`Failed to parse AI response: "${raw}". Using fallback values.`);
      return FALLBACK_ENRICHMENT;
    }
  }
}
