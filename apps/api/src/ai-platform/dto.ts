import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

const providerTypes = [
  'OPENAI',
  'AZURE_OPENAI',
  'ANTHROPIC',
  'GOOGLE_GEMINI',
  'OLLAMA',
  'OPENAI_COMPATIBLE',
] as const;
const providerStatuses = ['DRAFT', 'ACTIVE', 'DISABLED', 'DEPRECATED'] as const;
const modelStatuses = ['DRAFT', 'ACTIVE', 'DISABLED', 'DEPRECATED'] as const;

export class CreateAIProviderDto {
  @IsString() name!: string;
  @IsIn(providerTypes) type!: string;
  @IsOptional() @IsString() endpoint?: string;
  @IsOptional() @IsString() credentialRef?: string;
  @IsOptional() @IsIn(providerStatuses) status?: string;
  @IsOptional() @IsObject() configuration?: Record<string, unknown>;
}

export class UpdateAIProviderDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsIn(providerTypes) type?: string;
  @IsOptional() @IsIn(providerStatuses) status?: string;
  @IsOptional() @IsString() endpoint?: string;
  @IsOptional() @IsString() credentialRef?: string;
  @IsOptional() @IsObject() configuration?: Record<string, unknown>;
}

export class CreateAIModelDto {
  @IsString() providerId!: string;
  @IsString() name!: string;
  @IsString() externalId!: string;
  @IsArray() capabilities!: string[];
  @IsOptional() @IsNumber() contextWindow?: number;
  @IsOptional() @IsNumber() maxOutputTokens?: number;
  @IsOptional() @IsNumber() inputCostPerMillion?: number;
  @IsOptional() @IsNumber() outputCostPerMillion?: number;
  @IsOptional() @IsIn(modelStatuses) status?: string;
}

export class UpdateAIModelDto {
  @IsOptional() @IsString() providerId?: string;
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() externalId?: string;
  @IsOptional() @IsArray() capabilities?: string[];
  @IsOptional() @IsNumber() contextWindow?: number;
  @IsOptional() @IsNumber() maxOutputTokens?: number;
  @IsOptional() @IsNumber() inputCostPerMillion?: number;
  @IsOptional() @IsNumber() outputCostPerMillion?: number;
  @IsOptional() @IsIn(modelStatuses) status?: string;
}

export class CreatePromptTemplateDto {
  @IsString() key!: string;
  @IsString() name!: string;
  @IsString() domain!: string;
  @IsString() content!: string;
  @IsOptional() @IsArray() variables?: string[];
}

export class AIMessageDto {
  @IsIn(['system', 'user', 'assistant']) role!: 'system' | 'user' | 'assistant';
  @IsString() content!: string;
}

export class ExecuteAIDto {
  @IsOptional() @IsString() modelId?: string;
  @IsOptional() @IsString() promptKey?: string;
  @IsOptional() @IsObject() variables?: Record<string, string>;
  @IsArray() @ValidateNested({ each: true }) @Type(() => AIMessageDto) messages!: AIMessageDto[];
  @IsOptional() @IsString() module?: string;
  @IsOptional() @IsNumber() @Min(0) @Max(2) temperature?: number;
  @IsOptional() @IsNumber() @Min(1) maxTokens?: number;
  @IsOptional() @IsBoolean() storeContent?: boolean;
}
