import { Injectable } from '@nestjs/common';
import {
  AppointmentStatus,
  InvoiceStatus,
  PaymentMethod,
  TreatmentPlanStatus,
  TreatmentStatus,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // =====================================================
  // DASHBOARD SUMMARY
  // =====================================================

  async getDashboardSummary() {
    const now = new Date();

    // =====================================================
    // 1. PATIENT STATISTICS
    // =====================================================

    const [
      totalPatients,
      activePatients,
      inactivePatients,
    ] = await Promise.all([
      this.prisma.patient.count(),

      this.prisma.patient.count({
        where: {
          isActive: true,
        },
      }),

      this.prisma.patient.count({
        where: {
          isActive: false,
        },
      }),
    ]);

    // =====================================================
    // 2. DENTIST STATISTICS
    // =====================================================

    const totalDentists =
      await this.prisma.dentist.count();

    // =====================================================
    // 3. APPOINTMENT STATISTICS
    // =====================================================

    const totalAppointments =
      await this.prisma.appointment.count();

    const [
      scheduledAppointments,
      confirmedAppointments,
      checkedInAppointments,
      completedAppointments,
      cancelledAppointments,
      noShowAppointments,
    ] = await Promise.all([
      this.prisma.appointment.count({
        where: {
          status: AppointmentStatus.SCHEDULED,
        },
      }),

      this.prisma.appointment.count({
        where: {
          status: AppointmentStatus.CONFIRMED,
        },
      }),

      this.prisma.appointment.count({
        where: {
          status: AppointmentStatus.CHECKED_IN,
        },
      }),

      this.prisma.appointment.count({
        where: {
          status: AppointmentStatus.COMPLETED,
        },
      }),

      this.prisma.appointment.count({
        where: {
          status: AppointmentStatus.CANCELLED,
        },
      }),

      this.prisma.appointment.count({
        where: {
          status: AppointmentStatus.NO_SHOW,
        },
      }),
    ]);

    // -----------------------------------------------------
    // Today's appointments
    // -----------------------------------------------------

    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0,
      0,
    );

    const endOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59,
      999,
    );

    const todayAppointments =
      await this.prisma.appointment.count({
        where: {
          date: {
            gte: startOfToday,
            lte: endOfToday,
          },
        },
      });

    // -----------------------------------------------------
    // Upcoming appointments
    // -----------------------------------------------------

    const upcomingAppointments =
      await this.prisma.appointment.count({
        where: {
          date: {
            gt: now,
          },
          status: {
            in: [
              AppointmentStatus.SCHEDULED,
              AppointmentStatus.CONFIRMED,
              AppointmentStatus.CHECKED_IN,
            ],
          },
        },
      });

    // =====================================================
    // 4. TREATMENT PLAN STATISTICS
    // =====================================================

    const totalTreatmentPlans =
      await this.prisma.treatmentPlan.count();

    const [
      activeTreatmentPlans,
      completedTreatmentPlans,
      cancelledTreatmentPlans,
    ] = await Promise.all([
      this.prisma.treatmentPlan.count({
        where: {
          status: TreatmentPlanStatus.ACTIVE,
        },
      }),

      this.prisma.treatmentPlan.count({
        where: {
          status: TreatmentPlanStatus.COMPLETED,
        },
      }),

      this.prisma.treatmentPlan.count({
        where: {
          status: TreatmentPlanStatus.CANCELLED,
        },
      }),
    ]);

    // =====================================================
    // 5. TREATMENT STATISTICS
    // =====================================================

    const totalTreatments =
      await this.prisma.treatment.count();

    const [
      plannedTreatments,
      inProgressTreatments,
      completedTreatments,
      cancelledTreatments,
    ] = await Promise.all([
      this.prisma.treatment.count({
        where: {
          status: TreatmentStatus.PLANNED,
        },
      }),

      this.prisma.treatment.count({
        where: {
          status: TreatmentStatus.IN_PROGRESS,
        },
      }),

      this.prisma.treatment.count({
        where: {
          status: TreatmentStatus.COMPLETED,
        },
      }),

      this.prisma.treatment.count({
        where: {
          status: TreatmentStatus.CANCELLED,
        },
      }),
    ]);

    // -----------------------------------------------------
    // Total treatment cost
    // -----------------------------------------------------

    const treatmentFinancials =
      await this.prisma.treatment.aggregate({
        _sum: {
          cost: true,
        },
      });

    const totalTreatmentCost = Number(
      treatmentFinancials._sum.cost ?? 0,
    );

    // =====================================================
    // 6. PRESCRIPTION STATISTICS
    // =====================================================

    const totalPrescriptions =
      await this.prisma.prescription.count();

    // =====================================================
    // 7. INVOICE STATISTICS
    // =====================================================

    const totalInvoices =
      await this.prisma.invoice.count();

    const [
      unpaidInvoices,
      partiallyPaidInvoices,
      paidInvoices,
      cancelledInvoices,
    ] = await Promise.all([
      this.prisma.invoice.count({
        where: {
          status: InvoiceStatus.UNPAID,
        },
      }),

      this.prisma.invoice.count({
        where: {
          status: InvoiceStatus.PARTIALLY_PAID,
        },
      }),

      this.prisma.invoice.count({
        where: {
          status: InvoiceStatus.PAID,
        },
      }),

      this.prisma.invoice.count({
        where: {
          status: InvoiceStatus.CANCELLED,
        },
      }),
    ]);

    // -----------------------------------------------------
    // Invoice financial totals
    // -----------------------------------------------------

    const invoiceFinancials =
      await this.prisma.invoice.aggregate({
        _sum: {
          totalAmount: true,
          paidAmount: true,
        },
      });

    const totalInvoiced = Number(
      invoiceFinancials._sum.totalAmount ?? 0,
    );

    const totalPaidFromInvoices = Number(
      invoiceFinancials._sum.paidAmount ?? 0,
    );

    // =====================================================
    // 8. PAYMENT STATISTICS
    // =====================================================

    const totalPayments =
      await this.prisma.payment.count();

    const paymentFinancials =
      await this.prisma.payment.aggregate({
        _sum: {
          amount: true,
        },
      });

    const totalPaymentAmount = Number(
      paymentFinancials._sum.amount ?? 0,
    );

    // -----------------------------------------------------
    // Payment method statistics
    // -----------------------------------------------------

    const [
      cashPayments,
      cardPayments,
      bankTransferPayments,
      mobileMoneyPayments,
      otherPayments,
    ] = await Promise.all([
      this.prisma.payment.aggregate({
        where: {
          method: PaymentMethod.CASH,
        },
        _count: {
          id: true,
        },
        _sum: {
          amount: true,
        },
      }),

      this.prisma.payment.aggregate({
        where: {
          method: PaymentMethod.CARD,
        },
        _count: {
          id: true,
        },
        _sum: {
          amount: true,
        },
      }),

      this.prisma.payment.aggregate({
        where: {
          method: PaymentMethod.BANK_TRANSFER,
        },
        _count: {
          id: true,
        },
        _sum: {
          amount: true,
        },
      }),

      this.prisma.payment.aggregate({
        where: {
          method: PaymentMethod.MOBILE_MONEY,
        },
        _count: {
          id: true,
        },
        _sum: {
          amount: true,
        },
      }),

      this.prisma.payment.aggregate({
        where: {
          method: PaymentMethod.OTHER,
        },
        _count: {
          id: true,
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    // =====================================================
    // 9. REVENUE TOTALS
    // =====================================================

    /*
     * Revenue based on actual payments received.
     *
     * totalPaymentAmount represents money actually received
     * from patients.
     *
     * totalInvoiced represents the value of invoices issued.
     */

    const invoiceRevenue = totalInvoiced;

    const paymentRevenue = totalPaymentAmount;

    // =====================================================
    // 10. OUTSTANDING BALANCE
    // =====================================================

    /*
     * Outstanding balance is calculated from invoice records.
     *
     * This represents:
     *
     * Total invoiced - total paid according to invoices
     */

    const outstandingBalance =
      totalInvoiced - totalPaidFromInvoices;

    // Prevent a negative balance caused by inconsistent data.
    const safeOutstandingBalance =
      outstandingBalance < 0
        ? 0
        : outstandingBalance;

    // =====================================================
    // 11. RECENT APPOINTMENTS
    // =====================================================

    const recentAppointments =
      await this.prisma.appointment.findMany({
        take: 5,

        orderBy: {
          date: 'desc',
        },

        include: {
          patient: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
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
                },
              },
            },
          },
        },
      });

    // =====================================================
    // 12. RECENT PAYMENTS
    // =====================================================

    const recentPayments =
      await this.prisma.payment.findMany({
        take: 5,

        orderBy: {
          paymentDate: 'desc',
        },

        include: {
          invoice: {
            include: {
              patient: {
                include: {
                  user: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

    // =====================================================
    // 13. RECENT AUDIT ACTIVITY
    // =====================================================

    const recentAuditActivity =
      await this.prisma.auditLog.findMany({
        take: 10,

        orderBy: {
          createdAt: 'desc',
        },

        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              role: true,
            },
          },
        },
      });

    // =====================================================
    // FINAL DASHBOARD RESPONSE
    // =====================================================

    return {
      generatedAt: new Date(),

      // ===================================================
      // 1. PATIENTS
      // ===================================================

      patients: {
        total: totalPatients,
        active: activePatients,
        inactive: inactivePatients,
      },

      // ===================================================
      // 2. DENTISTS
      // ===================================================

      dentists: {
        total: totalDentists,
      },

      // ===================================================
      // 3. APPOINTMENTS
      // ===================================================

      appointments: {
        total: totalAppointments,
        today: todayAppointments,
        upcoming: upcomingAppointments,

        byStatus: {
          scheduled: scheduledAppointments,
          confirmed: confirmedAppointments,
          checkedIn: checkedInAppointments,
          completed: completedAppointments,
          cancelled: cancelledAppointments,
          noShow: noShowAppointments,
        },
      },

      // ===================================================
      // 4. TREATMENT PLANS
      // ===================================================

      treatmentPlans: {
        total: totalTreatmentPlans,

        byStatus: {
          active: activeTreatmentPlans,
          completed: completedTreatmentPlans,
          cancelled: cancelledTreatmentPlans,
        },
      },

      // ===================================================
      // 5. TREATMENTS
      // ===================================================

      treatments: {
        total: totalTreatments,

        byStatus: {
          planned: plannedTreatments,
          inProgress: inProgressTreatments,
          completed: completedTreatments,
          cancelled: cancelledTreatments,
        },

        totalCost: totalTreatmentCost,
      },

      // ===================================================
      // 6. PRESCRIPTIONS
      // ===================================================

      prescriptions: {
        total: totalPrescriptions,
      },

      // ===================================================
      // 7. INVOICES
      // ===================================================

      invoices: {
        total: totalInvoices,

        byStatus: {
          unpaid: unpaidInvoices,
          partiallyPaid: partiallyPaidInvoices,
          paid: paidInvoices,
          cancelled: cancelledInvoices,
        },

        totalAmount: totalInvoiced,
        paidAmount: totalPaidFromInvoices,
      },

      // ===================================================
      // 8. PAYMENTS
      // ===================================================

      payments: {
        total: totalPayments,
        totalAmount: totalPaymentAmount,

        byMethod: {
          cash: {
            count: cashPayments._count.id,
            amount: Number(
              cashPayments._sum.amount ?? 0,
            ),
          },

          card: {
            count: cardPayments._count.id,
            amount: Number(
              cardPayments._sum.amount ?? 0,
            ),
          },

          bankTransfer: {
            count:
              bankTransferPayments._count.id,
            amount: Number(
              bankTransferPayments._sum.amount ?? 0,
            ),
          },

          mobileMoney: {
            count:
              mobileMoneyPayments._count.id,
            amount: Number(
              mobileMoneyPayments._sum.amount ?? 0,
            ),
          },

          other: {
            count: otherPayments._count.id,
            amount: Number(
              otherPayments._sum.amount ?? 0,
            ),
          },
        },
      },

      // ===================================================
      // 9. REVENUE
      // ===================================================

      revenue: {
        invoiceRevenue,
        paymentRevenue,
      },

      // ===================================================
      // 10. OUTSTANDING BALANCE
      // ===================================================

      outstandingBalance: {
        total: safeOutstandingBalance,
      },

      // ===================================================
      // 11. RECENT APPOINTMENTS
      // ===================================================

      recentAppointments,

      // ===================================================
      // 12. RECENT PAYMENTS
      // ===================================================

      recentPayments,

      // ===================================================
      // 13. RECENT AUDIT ACTIVITY
      // ===================================================

      recentAuditActivity,
    };
  }
}

