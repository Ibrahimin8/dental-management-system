import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';

import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

import { NotificationType, Role } from '@prisma/client';

import { NotificationsService } from './notifications.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

// ============================================================
// NOTIFICATION CHANNEL
// ============================================================

enum NotificationChannel {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
}

// ============================================================
// SEND NOTIFICATION DTO
// ============================================================

class SendNotificationDto {
  @ApiProperty({
    example: 'patient@example.com',
    description:
      'Email address or phone number of the recipient',
  })
  @IsString()
  @IsNotEmpty()
  recipient!: string;

  @ApiProperty({
    enum: NotificationChannel,
    example: NotificationChannel.EMAIL,
  })
  @IsEnum(NotificationChannel)
  channel!: NotificationChannel;

  @ApiProperty({
    example: 'Appointment Reminder',
  })
  @IsString()
  @IsNotEmpty()
  subject!: string;

  @ApiProperty({
    example:
      'Your appointment is scheduled for tomorrow at 10:00 AM.',
  })
  @IsString()
  @IsNotEmpty()
  message!: string;

  @ApiProperty({
    example: 'John Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;
}

// ============================================================
// NOTIFICATIONS CONTROLLER
// ============================================================

@ApiTags('Notifications')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  // ==========================================================
  // SEND EMAIL OR SMS
  // ==========================================================

  @Post('send')
  @Roles(
    Role.ADMIN,
    Role.RECEPTIONIST,
    Role.DENTIST,
  )
  @ApiOperation({
    summary:
      'Send direct Email or SMS notification',
  })
  async sendNotification(
    @Body() dto: SendNotificationDto,
  ) {
    if (
      dto.channel ===
      NotificationChannel.EMAIL
    ) {
      return this.notificationsService.sendEmail(
        dto.recipient,
        dto.subject,
        {
          name:
            dto.name ||
            'Valued Patient',
          message: dto.message,
        },
      );
    }

    return this.notificationsService.sendSms(
      dto.recipient,
      dto.message,
    );
  }

  // ==========================================================
  // GET ALL NOTIFICATIONS FOR CURRENT USER
  // ==========================================================

  @Get()
  @ApiOperation({
    summary:
      'Get all notifications for the current user',
  })
  async findAll(@Req() req: any) {
    return this.notificationsService.findAllForUser(
      req.user.userId,
    );
  }

  // ==========================================================
  // GET UNREAD NOTIFICATIONS
  // ==========================================================

  @Get('unread')
  @ApiOperation({
    summary:
      'Get unread notifications for the current user',
  })
  async findUnread(@Req() req: any) {
    return this.notificationsService.findUnreadForUser(
      req.user.userId,
    );
  }

  // ==========================================================
  // GET UNREAD COUNT
  // ==========================================================

  @Get('unread/count')
  @ApiOperation({
    summary:
      'Get unread notification count',
  })
  async getUnreadCount(@Req() req: any) {
    return this.notificationsService.getUnreadCount(
      req.user.userId,
    );
  }

  // ==========================================================
  // MARK ONE NOTIFICATION AS READ
  // ==========================================================

  @Patch(':id/read')
  @ApiOperation({
    summary:
      'Mark one notification as read',
  })
  @ApiParam({
    name: 'id',
    example: 1,
    description: 'Notification ID',
  })
  async markAsRead(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
  ) {
    return this.notificationsService.markAsRead(
      id,
      req.user.userId,
    );
  }

  // ==========================================================
  // MARK ALL NOTIFICATIONS AS READ
  // ==========================================================

  @Patch('read-all')
  @ApiOperation({
    summary:
      'Mark all notifications as read',
  })
  async markAllAsRead(@Req() req: any) {
    return this.notificationsService.markAllAsRead(
      req.user.userId,
    );
  }

  // ==========================================================
  // DELETE NOTIFICATION
  // ==========================================================

  @Delete(':id')
  @ApiOperation({
    summary:
      'Delete one notification',
  })
  @ApiParam({
    name: 'id',
    example: 1,
    description: 'Notification ID',
  })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
  ) {
    return this.notificationsService.remove(
      id,
      req.user.userId,
    );
  }
}