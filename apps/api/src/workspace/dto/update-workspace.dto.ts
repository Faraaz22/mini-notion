import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class UpdateWorkspaceDto {
	@ApiProperty({ example: 'Updated Workspace', required: false })
	@IsOptional()
	@IsString()
	name?: string;

	@ApiProperty({ example: 'Updated description', required: false })
	@IsOptional()
	@IsString()
	description?: string;
}