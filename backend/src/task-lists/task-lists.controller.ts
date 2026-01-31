import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { TaskListsService } from './task-lists.service';
import { CreateTaskListDto, UpdateTaskListDto, ShareTaskListDto } from './dto/task-list.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('task-lists')
@UseGuards(JwtAuthGuard)
export class TaskListsController {
  constructor(private readonly taskListsService: TaskListsService) {}

  @Post()
  create(@Body() createTaskListDto: CreateTaskListDto, @Request() req) {
    return this.taskListsService.create(createTaskListDto.title, req.user.id);
  }

  @Get()
  findAll(@Request() req) {
    return this.taskListsService.findAllForUser(req.user.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.taskListsService.findOne(id, req.user.id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTaskListDto: UpdateTaskListDto,
    @Request() req,
  ) {
    return this.taskListsService.update(id, updateTaskListDto.title, req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.taskListsService.remove(id, req.user.id);
  }

  @Post(':id/share')
  shareTaskList(
    @Param('id') id: string,
    @Body() shareTaskListDto: ShareTaskListDto,
    @Request() req,
  ) {
    return this.taskListsService.shareTaskList(
      id,
      shareTaskListDto.email,
      shareTaskListDto.permission,
      req.user.id,
    );
  }

  @Delete(':id/share/:userId')
  removeShare(
    @Param('id') id: string,
    @Param('userId') userId: string,
    @Request() req,
  ) {
    return this.taskListsService.removeShare(id, userId, req.user.id);
  }
}