import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  AppointmentStatus,
  AuditAction,
  NotificationType,
  Role,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { NotificationsService } from '../notifications/notifications.service';

import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

interface CurrentUser {
  userId: number;
  email: string;
  role: Role;
}

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogsService: AuditLogsService,
    private readonly notificationsService: NotificationsService,
  ) {}

  // =====================================================
  // CREATE APPOINTMENT
  // =====================================================

  async create(
    createAppointmentDto: CreateAppointmentDto,
    currentUser: CurrentUser,
  ) {
    const {
      patientNumber,
      dentistId,
      date,
      reason,
      notes,
    } = createAppointmentDto;

    // ---------------------------------------------------
    // Verify patient by patientNumber
    // ---------------------------------------------------

    const patient =
      await this.prisma.patient.findUnique({
        where: {
          patientNumber,
        },
        include: {
          user: true,
        },
      });

    if (!patient) {
      throw new NotFoundException(
        `Patient with number ${patientNumber} not found`,
      );
    }

    if (!patient.isActive) {
      throw new BadRequestException(
        'Cannot create an appointment for an inactive patient',
      );
    }

    // ---------------------------------------------------
    // Verify dentist
    // ---------------------------------------------------

    const dentist =
      await this.prisma.dentist.findUnique({
        where: {
          id: dentistId,
        },
        include: {
          user: true,
        },
      });

    if (!dentist) {
      throw new NotFoundException(
        `Dentist with ID ${dentistId} not found`,
      );
    }

    if (dentist.user.role !== Role.DENTIST) {
      throw new BadRequestException(
        'Cannot create an appointment: selected user does not have the DENTIST role',
      );
    }

    if (!dentist.user.isActive) {
      throw new BadRequestException(
        'Cannot create an appointment with an inactive dentist',
      );
    }

    // ---------------------------------------------------
    // Validate appointment date
    // ---------------------------------------------------

    const appointmentDate = new Date(date);

    if (Number.isNaN(appointmentDate.getTime())) {
      throw new BadRequestException(
        'Invalid appointment date',
      );
    }

    if (appointmentDate < new Date()) {
      throw new BadRequestException(
        'Appointment date cannot be in the past',
      );
    }

    // ---------------------------------------------------
    // Check dentist schedule conflict
    // ---------------------------------------------------

    const existingAppointment =
      await this.prisma.appointment.findFirst({
        where: {
          dentistId,
          date: appointmentDate,
          status: {
            notIn: [
              AppointmentStatus.CANCELLED,
              AppointmentStatus.NO_SHOW,
            ],
          },
        },
      });

    if (existingAppointment) {
      throw new BadRequestException(
        'Dentist already has an appointment at this time',
      );
    }

    // ---------------------------------------------------
    // Create appointment
    // ---------------------------------------------------

    const appointment =
      await this.prisma.appointment.create({
        data: {
          patientId: patient.id,
          dentistId,
          date: appointmentDate,
          reason,
          notes,
          status: AppointmentStatus.SCHEDULED,
        },

        include: {
          patient: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                  phone: true,
                },
              },
            },
          },

          dentist: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
      });

    // ---------------------------------------------------
    // Audit log
    // ---------------------------------------------------

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.CREATE,
      'APPOINTMENT',
      appointment.id,
      `Created appointment for patient ${patientNumber} with dentist ${dentistId}`,
    );

    // ---------------------------------------------------
    // Notifications
    // ---------------------------------------------------

    await this.sendAppointmentCreatedNotifications(
      appointment,
    );

    return appointment;
  }

  // =====================================================
  // GET ALL APPOINTMENTS
  // =====================================================

  async findAll() {
    return this.prisma.appointment.findMany({
      include: {
        patient: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
              },
            },
          },
        },

        dentist: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },

      orderBy: {
        date: 'asc',
      },
    });
  }

  // =====================================================
  // GET APPOINTMENT BY ID
  // =====================================================

  async findOne(id: number) {
    const appointment =
      await this.prisma.appointment.findUnique({
        where: {
          id,
        },

        include: {
          patient: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  phone: true,
                  email: true,
                },
              },
            },
          },

          dentist: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
      });

    if (!appointment) {
      throw new NotFoundException(
        `Appointment with ID ${id} not found`,
      );
    }

    return appointment;
  }

  // =====================================================
  // UPDATE APPOINTMENT
  // =====================================================

  async update(
    id: number,
    updateAppointmentDto: UpdateAppointmentDto,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Find existing appointment
    // ---------------------------------------------------

    const existing =
      await this.prisma.appointment.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      throw new NotFoundException(
        `Appointment with ID ${id} not found`,
      );
    }

    const {
      patientNumber,
      dentistId,
      date,
      reason,
      notes,
    } = updateAppointmentDto;

    // ---------------------------------------------------
    // Determine final patient
    // ---------------------------------------------------

    let finalPatientId = existing.patientId;

    if (patientNumber) {
      const targetPatient =
        await this.prisma.patient.findUnique({
          where: {
            patientNumber,
          },
        });

      if (!targetPatient) {
        throw new NotFoundException(
          `Patient with number ${patientNumber} not found`,
        );
      }

      if (!targetPatient.isActive) {
        throw new BadRequestException(
          'Cannot assign an inactive patient to an appointment',
        );
      }

      finalPatientId = targetPatient.id;
    }

    // ---------------------------------------------------
    // Determine final dentist
    // ---------------------------------------------------

    const finalDentistId =
      dentistId ?? existing.dentistId;

    // ---------------------------------------------------
    // Determine final date
    // ---------------------------------------------------

    const finalDate =
      date ? new Date(date) : existing.date;

    // ---------------------------------------------------
    // Validate date
    // ---------------------------------------------------

    if (Number.isNaN(finalDate.getTime())) {
      throw new BadRequestException(
        'Invalid appointment date',
      );
    }

    // ---------------------------------------------------
    // Verify dentist
    // ---------------------------------------------------

    const dentist =
      await this.prisma.dentist.findUnique({
        where: {
          id: finalDentistId,
        },
        include: {
          user: true,
        },
      });

    if (!dentist) {
      throw new NotFoundException(
        `Dentist with ID ${finalDentistId} not found`,
      );
    }

    // Allow editing notes/reason on an existing historical appointment,
    // but require an eligible dentist for reassignment or rescheduling.
    const changingAssignmentOrSchedule =
      (dentistId !== undefined && dentistId !== existing.dentistId) ||
      (date !== undefined && finalDate.getTime() !== existing.date.getTime());

    if (changingAssignmentOrSchedule) {
      if (dentist.user.role !== Role.DENTIST) {
        throw new BadRequestException(
          'Cannot assign appointment: selected user does not have the DENTIST role',
        );
      }

      if (!dentist.user.isActive) {
        throw new BadRequestException(
          'Cannot assign an inactive dentist to an appointment',
        );
      }
    }

    // ---------------------------------------------------
    // Prevent dentist schedule conflict
    // ---------------------------------------------------

    const conflict =
      await this.prisma.appointment.findFirst({
        where: {
          id: {
            not: id,
          },

          dentistId: finalDentistId,

          date: finalDate,

          status: {
            notIn: [
              AppointmentStatus.CANCELLED,
              AppointmentStatus.NO_SHOW,
            ],
          },
        },
      });

    if (conflict) {
      throw new BadRequestException(
        'Dentist already has another appointment at this time',
      );
    }

    // ---------------------------------------------------
    // Update appointment
    // ---------------------------------------------------

    const updatedAppointment =
      await this.prisma.appointment.update({
        where: {
          id,
        },

        data: {
          patientId:
            patientNumber !== undefined
              ? finalPatientId
              : undefined,

          dentistId:
            dentistId !== undefined
              ? dentistId
              : undefined,

          date:
            date !== undefined
              ? finalDate
              : undefined,

          reason:
            reason !== undefined
              ? reason
              : undefined,

          notes:
            notes !== undefined
              ? notes
              : undefined,
        },

        include: {
          patient: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                  phone: true,
                },
              },
            },
          },

          dentist: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
      });

    // ---------------------------------------------------
    // Audit log
    // ---------------------------------------------------

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.UPDATE,
      'APPOINTMENT',
      id,
      `Updated appointment ${id}`,
    );

    // ---------------------------------------------------
    // Notifications
    // ---------------------------------------------------

    await this.sendAppointmentUpdatedNotifications(
      updatedAppointment,
    );

    return updatedAppointment;
  }

  // =====================================================
  // UPDATE APPOINTMENT STATUS
  // =====================================================

  async updateStatus(
    id: number,
    status: AppointmentStatus,
    currentUser: CurrentUser,
  ) {
    // ---------------------------------------------------
    // Find appointment
    // ---------------------------------------------------

    const appointment =
      await this.prisma.appointment.findUnique({
        where: {
          id,
        },
      });

    if (!appointment) {
      throw new NotFoundException(
        `Appointment with ID ${id} not found`,
      );
    }

    // ---------------------------------------------------
    // Don't create unnecessary update
    // ---------------------------------------------------

    if (appointment.status === status) {
      return appointment;
    }

    // ---------------------------------------------------
    // Update status
    // ---------------------------------------------------

    const updatedAppointment =
      await this.prisma.appointment.update({
        where: {
          id,
        },

        data: {
          status,
        },

        include: {
          patient: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                  phone: true,
                },
              },
            },
          },

          dentist: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
      });

    // ---------------------------------------------------
    // Audit log
    // ---------------------------------------------------

    await this.auditLogsService.log(
      currentUser.userId,
      AuditAction.UPDATE,
      'APPOINTMENT',
      id,
      `Changed appointment ${id} status from ${appointment.status} to ${status}`,
    );

    // ---------------------------------------------------
    // Notifications
    // ---------------------------------------------------

    await this.sendAppointmentStatusNotifications(
      updatedAppointment,
      status,
    );

    return updatedAppointment;
  }

  // =====================================================
  // APPOINTMENT CREATED NOTIFICATIONS
  // =====================================================

  private async sendAppointmentCreatedNotifications(
    appointment: any,
  ) {
    try {
      // -------------------------------------------------
      // Patient user
      // -------------------------------------------------

      const patientUser =
        appointment.patient?.user ?? null;

      // -------------------------------------------------
      // Dentist user
      // -------------------------------------------------

      const dentistUser =
        appointment.dentist?.user ?? null;

      // -------------------------------------------------
      // Patient name
      // -------------------------------------------------

      const patientName =
        patientUser
          ? `${patientUser.firstName} ${patientUser.lastName}`
          : 'Patient';

      // -------------------------------------------------
      // Dentist name
      // -------------------------------------------------

      const dentistName =
        dentistUser
          ? `${dentistUser.firstName} ${dentistUser.lastName}`
          : 'Dentist';

      // -------------------------------------------------
      // Patient number
      // -------------------------------------------------

      const patientNumber =
        appointment.patient?.patientNumber ??
        'N/A';

      // -------------------------------------------------
      // Appointment date/time
      // -------------------------------------------------

      const appointmentDate =
        this.formatAppointmentDate(
          appointment.date,
        );

      // -------------------------------------------------
      // Reason
      // -------------------------------------------------

      const reason =
        typeof appointment.reason === 'string' &&
        appointment.reason.trim()
          ? appointment.reason.trim()
          : 'Not specified';

      // -------------------------------------------------
      // Notes
      // -------------------------------------------------

      const notes =
        typeof appointment.notes === 'string' &&
        appointment.notes.trim()
          ? appointment.notes.trim()
          : 'No additional notes';

      // -------------------------------------------------
      // Status
      // -------------------------------------------------

      const status =
        this.formatStatus(
          AppointmentStatus.SCHEDULED,
        );

      // -------------------------------------------------
      // Appointment reference
      // -------------------------------------------------

      const appointmentReference =
        `#${appointment.id}`;

      // =================================================
      // PATIENT MESSAGE
      // =================================================

      const patientMessage = [
        'Your dental appointment has been scheduled.',
        '',
        'Patient Information',
        `Patient: ${patientName}`,
        `Patient Number: ${patientNumber}`,
        '',
        'Appointment Details',
        `Appointment Reference: ${appointmentReference}`,
        `Date & Time: ${appointmentDate}`,
        `Dentist: Dr. ${dentistName}`,
        `Reason: ${reason}`,
        `Status: ${status}`,
        `Notes: ${notes}`,
      ].join('\n');

      // =================================================
      // DENTIST MESSAGE
      // =================================================

const dentistMessage = [
  `Hello ${dentistName},`,
  '',
  'A new dental appointment has been scheduled.',
  '',
  '━━━━━━━━━━━━━━━━━━━━',
  'PATIENT INFORMATION',
  '━━━━━━━━━━━━━━━━━━━━',
  '',
  `Patient Name: ${patientName}`,
  `Patient Number: ${patientNumber}`,
  '',
  '━━━━━━━━━━━━━━━━━━━━',
  'APPOINTMENT DETAILS',
  '━━━━━━━━━━━━━━━━━━━━',
  '',
  `Appointment Reference: ${appointmentReference}`,
  `Date: ${new Date(appointment.date).toLocaleDateString(
    'en-US',
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    },
  )}`,
  `Time: ${new Date(appointment.date).toLocaleTimeString(
    'en-US',
    {
      hour: 'numeric',
      minute: '2-digit',
    },
  )}`,
  `Dentist: Dr. ${dentistName}`,
  `Reason: ${reason}`,
  `Status: ${status}`,
  `Notes: ${notes}`,
  '',
  'Please review the appointment details in the Dental Clinic Management System.',
  '',
  'This is an automated notification.',
].join('\n');

      // =================================================
      // PATIENT EMAIL
      // =================================================

      if (patientUser?.email) {
        await this.notificationsService.sendEmail(
          patientUser.email,
          'Dental Appointment Scheduled',
          {
            name: patientName,
            message: patientMessage,
          },
        );
      }

      // =================================================
      // DENTIST IN-APP NOTIFICATION
      // =================================================

      if (dentistUser?.id) {
        await this.notificationsService.create({
          userId: dentistUser.id,

          type:
            NotificationType.APPOINTMENT_CREATED,

          title:
            `New Appointment – ${patientName}`,

          message: dentistMessage,

          entityId: appointment.id,

          entityType: 'APPOINTMENT',
        });
      }

      // =================================================
      // DENTIST EMAIL
      // =================================================

      if (dentistUser?.email) {
        await this.notificationsService.sendEmail(
          dentistUser.email,

          `New Appointment – ${patientName} (${patientNumber})`,

          {
            name: dentistName,
            message: dentistMessage,
          },
        );
      }

      console.log(
        `Appointment creation notifications sent for appointment ${appointment.id}`,
      );
    } catch (error) {
      console.error(
        'Appointment creation notification failed:',
        error,
      );
    }
  }

  // =====================================================
  // APPOINTMENT UPDATED NOTIFICATIONS
  // =====================================================

  private async sendAppointmentUpdatedNotifications(
    appointment: any,
  ) {
    try {
      // -------------------------------------------------
      // Patient user
      // -------------------------------------------------

      const patientUser =
        appointment.patient?.user ?? null;

      // -------------------------------------------------
      // Dentist user
      // -------------------------------------------------

      const dentistUser =
        appointment.dentist?.user ?? null;

      // -------------------------------------------------
      // Patient name
      // -------------------------------------------------

      const patientName =
        patientUser
          ? `${patientUser.firstName} ${patientUser.lastName}`
          : 'Patient';

      // -------------------------------------------------
      // Dentist name
      // -------------------------------------------------

      const dentistName =
        dentistUser
          ? `${dentistUser.firstName} ${dentistUser.lastName}`
          : 'Dentist';

      // -------------------------------------------------
      // Patient number
      // -------------------------------------------------

      const patientNumber =
        appointment.patient?.patientNumber ??
        'N/A';

      // -------------------------------------------------
      // Appointment date/time
      // -------------------------------------------------

      const appointmentDate =
        this.formatAppointmentDate(
          appointment.date,
        );

      // -------------------------------------------------
      // Reason
      // -------------------------------------------------

      const reason =
        typeof appointment.reason === 'string' &&
        appointment.reason.trim()
          ? appointment.reason.trim()
          : 'Not specified';

      // -------------------------------------------------
      // Notes
      // -------------------------------------------------

      const notes =
        typeof appointment.notes === 'string' &&
        appointment.notes.trim()
          ? appointment.notes.trim()
          : 'No additional notes';

      // -------------------------------------------------
      // Status
      // -------------------------------------------------

      const status =
        this.formatStatus(
          appointment.status,
        );

      // -------------------------------------------------
      // Appointment reference
      // -------------------------------------------------

      const appointmentReference =
        `#${appointment.id}`;

      // =================================================
      // PATIENT MESSAGE
      // =================================================

      const patientMessage = [
        'Your dental appointment has been updated.',
        '',
        'Patient Information',
        `Patient: ${patientName}`,
        `Patient Number: ${patientNumber}`,
        '',
        'Updated Appointment Details',
        `Appointment Reference: ${appointmentReference}`,
        `Date & Time: ${appointmentDate}`,
        `Dentist: Dr. ${dentistName}`,
        `Reason: ${reason}`,
        `Status: ${status}`,
        `Notes: ${notes}`,
      ].join('\n');

      // =================================================
      // DENTIST MESSAGE
      // =================================================

      const dentistMessage = [
        'A dental appointment has been updated.',
        '',
        'Patient Information',
        `Patient: ${patientName}`,
        `Patient Number: ${patientNumber}`,
        '',
        'Updated Appointment Details',
        `Appointment Reference: ${appointmentReference}`,
        `Date & Time: ${appointmentDate}`,
        `Dentist: Dr. ${dentistName}`,
        `Reason: ${reason}`,
        `Status: ${status}`,
        `Notes: ${notes}`,
      ].join('\n');

      // =================================================
      // PATIENT EMAIL
      // =================================================

      if (patientUser?.email) {
        await this.notificationsService.sendEmail(
          patientUser.email,
          'Dental Appointment Updated',
          {
            name: patientName,
            message: patientMessage,
          },
        );
      }

      // =================================================
      // DENTIST IN-APP NOTIFICATION
      // =================================================

      if (dentistUser?.id) {
        await this.notificationsService.create({
          userId: dentistUser.id,

          type:
            NotificationType.APPOINTMENT_UPDATED,

          title:
            `Appointment Updated – ${patientName}`,

          message: dentistMessage,

          entityId: appointment.id,

          entityType: 'APPOINTMENT',
        });
      }

      // =================================================
      // DENTIST EMAIL
      // =================================================

      if (dentistUser?.email) {
        await this.notificationsService.sendEmail(
          dentistUser.email,

          `Appointment Updated – ${patientName} (${patientNumber})`,

          {
            name: dentistName,
            message: dentistMessage,
          },
        );
      }

      console.log(
        `Appointment update notifications sent for appointment ${appointment.id}`,
      );
    } catch (error) {
      console.error(
        'Appointment update notification failed:',
        error,
      );
    }
  }

  // =====================================================
  // APPOINTMENT STATUS NOTIFICATIONS
  // =====================================================

  private async sendAppointmentStatusNotifications(
    appointment: any,
    status: AppointmentStatus,
  ) {
    try {
      // -------------------------------------------------
      // Patient user
      // -------------------------------------------------

      const patientUser =
        appointment.patient?.user ?? null;

      // -------------------------------------------------
      // Dentist user
      // -------------------------------------------------

      const dentistUser =
        appointment.dentist?.user ?? null;

      // -------------------------------------------------
      // Patient name
      // -------------------------------------------------

      const patientName =
        patientUser
          ? `${patientUser.firstName} ${patientUser.lastName}`
          : 'Patient';

      // -------------------------------------------------
      // Dentist name
      // -------------------------------------------------

      const dentistName =
        dentistUser
          ? `${dentistUser.firstName} ${dentistUser.lastName}`
          : 'Dentist';

      // -------------------------------------------------
      // Patient number
      // -------------------------------------------------

      const patientNumber =
        appointment.patient?.patientNumber ??
        'N/A';

      // -------------------------------------------------
      // Appointment date/time
      // -------------------------------------------------

      const appointmentDate =
        this.formatAppointmentDate(
          appointment.date,
        );

      // -------------------------------------------------
      // Reason
      // -------------------------------------------------

      const reason =
        typeof appointment.reason === 'string' &&
        appointment.reason.trim()
          ? appointment.reason.trim()
          : 'Not specified';

      // -------------------------------------------------
      // Notes
      // -------------------------------------------------

      const notes =
        typeof appointment.notes === 'string' &&
        appointment.notes.trim()
          ? appointment.notes.trim()
          : 'No additional notes';

      // -------------------------------------------------
      // Formatted status
      // -------------------------------------------------

      const formattedStatus =
        this.formatStatus(status);

      // -------------------------------------------------
      // Appointment reference
      // -------------------------------------------------

      const appointmentReference =
        `#${appointment.id}`;

      // -------------------------------------------------
      // Notification type
      // -------------------------------------------------

      let notificationType:
        | NotificationType
        | null = null;

      // -------------------------------------------------
      // Notification title
      // -------------------------------------------------

      let title = '';

      // =================================================
      // CONFIRMED
      // =================================================

      if (
        status === AppointmentStatus.CONFIRMED
      ) {
        notificationType =
          NotificationType.APPOINTMENT_CONFIRMED;

        title =
          'Appointment Confirmed';
      }

      // =================================================
      // CHECKED IN
      // =================================================

      else if (
        status === AppointmentStatus.CHECKED_IN
      ) {
        notificationType =
          NotificationType.APPOINTMENT_CHECKED_IN;

        title =
          'Appointment Checked In';
      }

      // =================================================
      // COMPLETED
      // =================================================

      else if (
        status === AppointmentStatus.COMPLETED
      ) {
        notificationType =
          NotificationType.APPOINTMENT_COMPLETED;

        title =
          'Appointment Completed';
      }

      // =================================================
      // CANCELLED
      // =================================================

      else if (
        status === AppointmentStatus.CANCELLED
      ) {
        notificationType =
          NotificationType.APPOINTMENT_CANCELLED;

        title =
          'Appointment Cancelled';
      }

      // =================================================
      // NO SHOW
      // =================================================

      else if (
        status === AppointmentStatus.NO_SHOW
      ) {
        notificationType =
          NotificationType.APPOINTMENT_NO_SHOW;

        title =
          'Appointment No-Show';
      }

      // =================================================
      // IGNORE UNSUPPORTED STATUS
      // =================================================

      if (!notificationType) {
        return;
      }

      // =================================================
      // PATIENT MESSAGE
      // =================================================

      const patientMessage = [
        title,
        '',
        'Patient Information',
        `Patient: ${patientName}`,
        `Patient Number: ${patientNumber}`,
        '',
        'Appointment Details',
        `Appointment Reference: ${appointmentReference}`,
        `Date & Time: ${appointmentDate}`,
        `Dentist: Dr. ${dentistName}`,
        `Reason: ${reason}`,
        `Status: ${formattedStatus}`,
        `Notes: ${notes}`,
      ].join('\n');

      // =================================================
      // DENTIST MESSAGE
      // =================================================

      const dentistMessage = [
        title,
        '',
        'Patient Information',
        `Patient: ${patientName}`,
        `Patient Number: ${patientNumber}`,
        '',
        'Appointment Details',
        `Appointment Reference: ${appointmentReference}`,
        `Date & Time: ${appointmentDate}`,
        `Dentist: Dr. ${dentistName}`,
        `Reason: ${reason}`,
        `Status: ${formattedStatus}`,
        `Notes: ${notes}`,
      ].join('\n');

      // =================================================
      // PATIENT EMAIL
      // =================================================

      if (patientUser?.email) {
        await this.notificationsService.sendEmail(
          patientUser.email,
          title,
          {
            name: patientName,
            message: patientMessage,
          },
        );
      }

      // =================================================
      // DENTIST IN-APP NOTIFICATION
      // =================================================

      if (dentistUser?.id) {
        await this.notificationsService.create({
          userId: dentistUser.id,

          type: notificationType,

          title:
            `${title} – ${patientName}`,

          message: dentistMessage,

          entityId: appointment.id,

          entityType: 'APPOINTMENT',
        });
      }

      // =================================================
      // DENTIST EMAIL
      // =================================================

      if (dentistUser?.email) {
        await this.notificationsService.sendEmail(
          dentistUser.email,

          `${title} – ${patientName} (${patientNumber})`,

          {
            name: dentistName,
            message: dentistMessage,
          },
        );
      }

      console.log(
        `Appointment status notifications sent for appointment ${appointment.id}`,
      );
    } catch (error) {
      console.error(
        'Appointment status notification failed:',
        error,
      );
    }
  }

  // =====================================================
  // FORMAT APPOINTMENT STATUS
  // =====================================================

  private formatStatus(
    status: AppointmentStatus,
  ): string {
    return status
      .toString()
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (character) =>
        character.toUpperCase(),
      );
  }

  // =====================================================
  // FORMAT APPOINTMENT DATE
  // =====================================================

  private formatAppointmentDate(
    date: Date | string,
  ): string {
    return new Date(date).toLocaleString(
      'en-US',
      {
        dateStyle: 'medium',
        timeStyle: 'short',
      },
    );
  }
}