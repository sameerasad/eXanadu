import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { PrismaService } from '../prisma/prisma.service';
import { TaskListsService } from '../task-lists/task-lists.service';

@Module({
  controllers: [TasksController],
  providers: [TasksService, PrismaService, TaskListsService],
})
export class TasksModule {}