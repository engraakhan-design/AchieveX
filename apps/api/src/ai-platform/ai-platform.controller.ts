import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { AuthenticatedUser } from '../auth/auth.types';
import { AIPlatformService } from './ai-platform.service';
import {
  CreateAIModelDto,
  CreateAIProviderDto,
  CreatePromptTemplateDto,
  ExecuteAIDto,
  UpdateAIModelDto,
  UpdateAIProviderDto,
} from './dto';

@ApiTags('AI Platform')
@ApiBearerAuth()
@Controller('ai-platform')
export class AIPlatformController {
  constructor(private readonly service: AIPlatformService) {}

  @Get('providers')
  @Permissions('ai.provider.manage')
  providers(@CurrentUser() user: AuthenticatedUser) {
    return this.service.providers(user.organizationId);
  }

  @Post('providers')
  @Permissions('ai.provider.manage')
  createProvider(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateAIProviderDto) {
    return this.service.createProvider(user.organizationId, dto);
  }

  @Patch('providers/:id')
  @Permissions('ai.provider.manage')
  updateProvider(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateAIProviderDto,
  ) {
    return this.service.updateProvider(user.organizationId, id, dto);
  }

  @Delete('providers/:id')
  @Permissions('ai.provider.manage')
  deleteProvider(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.service.deleteProvider(user.organizationId, id);
  }

  @Post('providers/:id/test')
  @Permissions('ai.provider.manage')
  testProvider(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.service.testProvider(user.organizationId, id);
  }

  @Get('models')
  @Permissions('ai.model.manage')
  models(@CurrentUser() user: AuthenticatedUser) {
    return this.service.models(user.organizationId);
  }

  @Post('models')
  @Permissions('ai.model.manage')
  createModel(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateAIModelDto) {
    return this.service.createModel(user.organizationId, dto);
  }

  @Patch('models/:id')
  @Permissions('ai.model.manage')
  updateModel(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateAIModelDto,
  ) {
    return this.service.updateModel(user.organizationId, id, dto);
  }

  @Delete('models/:id')
  @Permissions('ai.model.manage')
  deleteModel(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.service.deleteModel(user.organizationId, id);
  }

  @Get('prompts')
  @Permissions('ai.prompt.manage')
  prompts(@CurrentUser() user: AuthenticatedUser) {
    return this.service.prompts(user.organizationId);
  }

  @Post('prompts')
  @Permissions('ai.prompt.manage')
  createPrompt(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreatePromptTemplateDto) {
    return this.service.createPrompt(user.organizationId, user.sub, dto);
  }

  @Post('execute')
  @Permissions('ai.execute')
  execute(@CurrentUser() user: AuthenticatedUser, @Body() dto: ExecuteAIDto) {
    return this.service.execute(user.organizationId, user.sub, dto);
  }

  @Get('usage')
  @Permissions('ai.analytics.read')
  usage(@CurrentUser() user: AuthenticatedUser) {
    return this.service.usage(user.organizationId);
  }

  @Get('costs')
  @Permissions('ai.cost.read')
  costs(@CurrentUser() user: AuthenticatedUser) {
    return this.service.costs(user.organizationId);
  }

  @Get('audit')
  @Permissions('ai.audit.read')
  audit(@CurrentUser() user: AuthenticatedUser) {
    return this.service.audit(user.organizationId);
  }

  @Get('dashboard')
  @Permissions('ai.analytics.read')
  dashboard(@CurrentUser() user: AuthenticatedUser) {
    return this.service.dashboard(user.organizationId);
  }
}
