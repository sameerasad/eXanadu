import { Module } from '@nestjs/common';
import { TaskListsService } from './task-lists.service';
import { TaskListsController } from './task-lists.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [TaskListsController],
  providers: [TaskListsService, PrismaService],
  exports: [TaskListsService],
})
export class TaskListsModule {}