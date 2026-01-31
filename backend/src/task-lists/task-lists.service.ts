import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TaskList, PermissionLevel } from '../common/types';

@Injectable()
export class TaskListsService {
  constructor(private prisma: PrismaService) {}

  async create(title: string, ownerId: string): Promise<TaskList> {
    return this.prisma.taskList.create({
      data: {
        title,
        ownerId,
      },
    });
  }

  async findAllForUser(userId: string): Promise<any[]> {
    // Get owned task lists
    const ownedLists = await this.prisma.taskList.findMany({
      where: { ownerId: userId },
      include: {
        tasks: true,
        shares: {
          include: {
            user: {
              select: { id: true, email: true },
            },
          },
        },
        owner: {
          select: { id: true, email: true },
        },
      },
    });

    // Get shared task lists
    const sharedLists = await this.prisma.taskListShare.findMany({
      where: { userId },
      include: {
        taskList: {
          include: {
            tasks: true,
            owner: {
              select: { id: true, email: true },
            },
          },
        },
      },
    });

    // Combine and format results
    const owned = ownedLists.map(list => ({
      ...list,
      isOwner: true,
      permission: 'EDIT' as PermissionLevel,
    }));

    const shared = sharedLists.map(share => ({
      ...share.taskList,
      isOwner: false,
      permission: share.permission as PermissionLevel,
      shares: [],
    }));

    return [...owned, ...shared];
  }

  async findOne(id: string, userId: string): Promise<any> {
    const taskList = await this.prisma.taskList.findUnique({
      where: { id },
      include: {
        tasks: true,
        shares: {
          include: {
            user: {
              select: { id: true, email: true },
            },
          },
        },
        owner: {
          select: { id: true, email: true },
        },
      },
    });

    if (!taskList) {
      throw new NotFoundException('Task list not found');
    }

    // Check if user has access
    const isOwner = taskList.ownerId === userId;
    const share = taskList.shares.find(s => s.userId === userId);

    if (!isOwner && !share) {
      throw new ForbiddenException('Access denied');
    }

    return {
      ...taskList,
      isOwner,
      permission: isOwner ? 'EDIT' : share?.permission,
    };
  }

  async update(id: string, title: string, userId: string): Promise<TaskList> {
    const taskList = await this.findOne(id, userId);
    
    if (!taskList.isOwner) {
      throw new ForbiddenException('Only the owner can update the task list');
    }

    return this.prisma.taskList.update({
      where: { id },
      data: { title },
    });
  }

  async remove(id: string, userId: string): Promise<void> {
    const taskList = await this.findOne(id, userId);
    
    if (!taskList.isOwner) {
      throw new ForbiddenException('Only the owner can delete the task list');
    }

    await this.prisma.taskList.delete({
      where: { id },
    });
  }

  async shareTaskList(taskListId: string, userEmail: string, permission: PermissionLevel, ownerId: string): Promise<any> {
    const taskList = await this.prisma.taskList.findUnique({
      where: { id: taskListId },
    });

    if (!taskList || taskList.ownerId !== ownerId) {
      throw new ForbiddenException('Only the owner can share the task list');
    }

    const userToShare = await this.prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!userToShare) {
      throw new NotFoundException('User not found');
    }

    if (userToShare.id === ownerId) {
      throw new ForbiddenException('Cannot share with yourself');
    }

    return this.prisma.taskListShare.upsert({
      where: {
        taskListId_userId: {
          taskListId,
          userId: userToShare.id,
        },
      },
      update: { permission },
      create: {
        taskListId,
        userId: userToShare.id,
        permission,
      },
      include: {
        user: {
          select: { id: true, email: true },
        },
      },
    });
  }

  async removeShare(taskListId: string, userId: string, ownerId: string): Promise<void> {
    const taskList = await this.prisma.taskList.findUnique({
      where: { id: taskListId },
    });

    if (!taskList || taskList.ownerId !== ownerId) {
      throw new ForbiddenException('Only the owner can manage sharing');
    }

    await this.prisma.taskListShare.delete({
      where: {
        taskListId_userId: {
          taskListId,
          userId,
        },
      },
    });
  }
}