import { ApiTags } from '@nestjs/swagger';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { BlocksService } from './blocks.service';
import { GetUser } from '../auth/decorators/get-user.decorator';
import {Controller,UseGuards,Post,Body,Get,Patch,Delete,Param} from '@nestjs/common';
import { CreateBlockDto } from './dto/create-block.dto';
import { UpdateBlockDto } from './dto/update-block.dto';
@ApiTags('Blocks')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('pages/:pageId/blocks')
export class BlocksController {
    constructor(private readonly blockService: BlocksService){}

    @Post('/create')
    create(@GetUser('sub') userId: number ,@Body() dto : CreateBlockDto, @Param('pageId') pageId: string,){
    return this.blockService.create(userId, pageId, dto);
    }
    @Get('/list')
    findAll(@GetUser('sub') userId:number, @Param('pageId') pageId: string){
        return this.blockService.findAll(userId, pageId)   
    }
    @Patch('/update/:blockId')
    update(@GetUser('sub') userId:number, @Param('blockId') blockId: string, dto: UpdateBlockDto){
        return this.blockService.update(userId, blockId, dto)
    }
    @Delete(':blockId')
    remove(@GetUser('sub') userId: number, @Param('blockId') blockId: string,){
        return this.blockService.remove(userId, blockId)
    }

}
