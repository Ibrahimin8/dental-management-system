import {
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import { MailerService } from '@nestjs-modules/mailer';

import { PrismaService } from '../prisma/prisma.service';

import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationsService {
  private readonly logger =
    new Logger(NotificationsService.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly prisma: PrismaService,
  ) {}

  // =====================================================
  // SEND EMAIL
  // =====================================================

  async sendEmail(
    to: string,
    subject: string,
    templateContext: {
      name: string;
      message: string;
    },
  ) {
    try {
      await this.mailerService.sendMail({
        to,
        subject,
        html: `
          <div
            style="
              font-family: Arial, sans-serif;
              background-color: #f5f7fa;
              padding: 30px;
              color: #333;
            "
          >
            <div
              style="
                max-width: 650px;
                margin: 0 auto;
                background-color: #ffffff;
                border-radius: 10px;
                padding: 30px;
                border: 1px solid #e5e7eb;
              "
            >
              <div
                style="
                  border-bottom: 1px solid #e5e7eb;
                  padding-bottom: 15px;
                  margin-bottom: 20px;
                "
              >
                <h2
                  style="
                    margin: 0;
                    color: #2563eb;
                  "
                >
                  Dental Clinic Notification
                </h2>
              </div>

              <p
                style="
                  font-size: 15px;
                  margin-bottom: 15px;
                "
              >
                Hello
                <strong>
                  ${this.escapeHtml(templateContext.name)}
                </strong>,
              </p>

              <div
                style="
                  white-space: pre-line;
                  font-size: 14px;
                  line-height: 1.7;
                  color: #374151;
                "
              >
                ${this.escapeHtml(templateContext.message)}
              </div>

              <div
                style="
                  border-top: 1px solid #e5e7eb;
                  margin-top: 25px;
                  padding-top: 15px;
                "
              >
                <p
                  style="
                    font-size: 12px;
                    color: #6b7280;
                    margin: 0;
                  "
                >
                  This is an automated message from
                  the Dental Clinic Management System.
                </p>

                <p
                  style="
                    font-size: 12px;
                    color: #6b7280;
                    margin-top: 5px;
                  "
                >
                  Please do not reply directly to this email.
                </p>
              </div>
            </div>
          </div>
        `,
      });

      this.logger.log(
        `Email successfully sent to ${to}`,
      );

      return {
        success: true,
        recipient: to,
        channel: 'EMAIL',
      };
    } catch (error) {
      this.logger.error(
        `Failed to send email to ${to}`,
        error instanceof Error
          ? error.stack
          : String(error),
      );

      return {
        success: false,
        recipient: to,
        channel: 'EMAIL',
        message:
          'Email notification could not be sent.',
      };
    }
  }

  // =====================================================
  // SEND SMS
  // =====================================================

  async sendSms(
    phone: string,
    message: string,
  ) {
    this.logger.log(
      `Dispatching SMS to ${phone}: "${message}"`,
    );

    /*
     * SMS provider integration can be added here later.
     *
     * For now this method logs the SMS and returns
     * a successful response.
     */

    return {
      success: true,
      recipient: phone,
      channel: 'SMS',
      message,
    };
  }

  // =====================================================
  // CREATE IN-APP NOTIFICATION
  // =====================================================

  async create(
    dto: CreateNotificationDto,
  ) {
    const user =
      await this.prisma.user.findUnique({
        where: {
          id: dto.userId,
        },
        select: {
          id: true,
          isActive: true,
        },
      });

    if (!user) {
      throw new NotFoundException(
        `User with ID ${dto.userId} not found`,
      );
    }

    if (!user.isActive) {
      throw new NotFoundException(
        `User with ID ${dto.userId} is inactive`,
      );
    }

    const notification =
      await this.prisma.notification.create({
        data: {
          userId: dto.userId,
          type: dto.type,
          title: dto.title,
          message: dto.message,
          entityId: dto.entityId,
          entityType: dto.entityType,
        },
      });

    this.logger.log(
      `In-app notification created for user ${dto.userId}`,
    );

    return notification;
  }

  // =====================================================
  // GET ALL NOTIFICATIONS FOR USER
  // =====================================================

  async findAllForUser(
    userId: number,
  ) {
    return this.prisma.notification.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // =====================================================
  // GET UNREAD NOTIFICATIONS
  // =====================================================

  async findUnreadForUser(
    userId: number,
  ) {
    return this.prisma.notification.findMany({
      where: {
        userId,
        isRead: false,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // =====================================================
  // GET UNREAD COUNT
  // =====================================================

  async getUnreadCount(
    userId: number,
  ) {
    const count =
      await this.prisma.notification.count({
        where: {
          userId,
          isRead: false,
        },
      });

    return {
      count,
    };
  }

  // =====================================================
  // MARK ONE NOTIFICATION AS READ
  // =====================================================

  async markAsRead(
    id: number,
    userId: number,
  ) {
    const notification =
      await this.prisma.notification.findFirst({
        where: {
          id,
          userId,
        },
      });

    if (!notification) {
      throw new NotFoundException(
        'Notification not found',
      );
    }

    return this.prisma.notification.update({
      where: {
        id,
      },
      data: {
        isRead: true,
      },
    });
  }

  // =====================================================
  // MARK ALL NOTIFICATIONS AS READ
  // =====================================================

  async markAllAsRead(
    userId: number,
  ) {
    const result =
      await this.prisma.notification.updateMany({
        where: {
          userId,
          isRead: false,
        },
        data: {
          isRead: true,
        },
      });

    return {
      message:
        'All notifications marked as read',
      count: result.count,
    };
  }

  // =====================================================
  // DELETE NOTIFICATION
  // =====================================================

  async remove(
    id: number,
    userId: number,
  ) {
    const notification =
      await this.prisma.notification.findFirst({
        where: {
          id,
          userId,
        },
      });

    if (!notification) {
      throw new NotFoundException(
        'Notification not found',
      );
    }

    await this.prisma.notification.delete({
      where: {
        id,
      },
    });

    return {
      message:
        'Notification deleted successfully',
    };
  }

  // =====================================================
  // ESCAPE HTML
  // =====================================================

  private escapeHtml(
    value: string,
  ): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}