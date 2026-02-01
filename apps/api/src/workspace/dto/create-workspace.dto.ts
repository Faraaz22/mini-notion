import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateWorkspaceDto {
	@ApiProperty({ example: 'My Team Workspace' })
	@IsString()
	name: string;

	@ApiProperty({ example: 'Shared workspace for product team', required: false })
	@IsOptional()
	@IsString()
	description?: string;
}