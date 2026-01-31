import { IsString, IsNotEmpty, IsEmail, IsIn } from 'class-validator';
import { PermissionLevel } from '../../common/types';

export class CreateTaskListDto {
  @IsString()
  @IsNotEmpty()
  title: string;
}

export class UpdateTaskListDto {
  @IsString()
  @IsNotEmpty()
  title: string;
}

export class ShareTaskListDto {
  @IsEmail()
  email: string;

  @IsString()
  @IsIn(['VIEW', 'EDIT'])
  permission: PermissionLevel;
}