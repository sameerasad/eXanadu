import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TaskListsService } from '../task-lists/task-lists.service';
import { Task, TaskStatus } from '../common/types';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private taskListsService: TaskListsService,
  ) {}

  async create(
    title: string,
    description: string | undefined,
    taskListId: string,
    userId: string,
  ): Promise<Task> {
    // Check if user has edit access to the task list
    const taskList = await this.taskListsService.findOne(taskListId, userId);
    
    if (taskList.permission !== 'EDIT') {
      throw new ForbiddenException('You need edit permission to add tasks');
    }

    return this.prisma.task.create({
      data: {
        title,
        description: description || null,
        taskListId,
      },
    });
  }

  async findAll(taskListId: string, userId: string): Promise<Task[]> {
    // Check if user has access to the task list
    await this.taskListsService.findOne(taskListId, userId);

    return this.prisma.task.findMany({
      where: { taskListId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string): Promise<Task> {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        taskList: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Check if user has access to the task list
    await this.taskListsService.findOne(task.taskListId, userId);

    return task;
  }

  async update(
    id: string,
    title?: string,
    description?: string,
    status?: TaskStatus,
    userId?: string,
  ): Promise<Task> {
    const task = await this.findOne(id, userId);
    
    // Check if user has edit access to the task list
    const taskList = await this.taskListsService.findOne(task.taskListId, userId);
    
    if (taskList.permission !== 'EDIT') {
      throw new ForbiddenException('You need edit permission to update tasks');
    }

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;

    return this.prisma.task.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string, userId: string): Promise<void> {
    const task = await this.findOne(id, userId);
    
    // Check if user has edit access to the task list
    const taskList = await this.taskListsService.findOne(task.taskListId, userId);
    
    if (taskList.permission !== 'EDIT') {
      throw new ForbiddenException('You need edit permission to delete tasks');
    }

    await this.prisma.task.delete({
      where: { id },
    });
  }
}