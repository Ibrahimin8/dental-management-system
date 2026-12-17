```mermaid
erDiagram

        Role {
            ADMIN ADMIN
DENTIST DENTIST
NURSE NURSE
RECEPTIONIST RECEPTIONIST
PATIENT PATIENT
        }
    


        Gender {
            MALE MALE
FEMALE FEMALE
OTHER OTHER
        }
    


        AppointmentStatus {
            SCHEDULED SCHEDULED
CONFIRMED CONFIRMED
CHECKED_IN CHECKED_IN
COMPLETED COMPLETED
CANCELLED CANCELLED
NO_SHOW NO_SHOW
        }
    


        AppointmentType {
            CONSULTATION CONSULTATION
FOLLOW_UP FOLLOW_UP
CLEANING CLEANING
FILLING FILLING
EXTRACTION EXTRACTION
ROOT_CANAL ROOT_CANAL
CROWN CROWN
BRIDGE BRIDGE
ORTHODONTIC ORTHODONTIC
EMERGENCY EMERGENCY
OTHER OTHER
        }
    


        TreatmentStatus {
            PLANNED PLANNED
IN_PROGRESS IN_PROGRESS
COMPLETED COMPLETED
CANCELLED CANCELLED
        }
    


        TreatmentPlanStatus {
            ACTIVE ACTIVE
COMPLETED COMPLETED
CANCELLED CANCELLED
        }
    


        InvoiceStatus {
            UNPAID UNPAID
PARTIALLY_PAID PARTIALLY_PAID
PAID PAID
CANCELLED CANCELLED
        }
    


        PaymentMethod {
            CASH CASH
CARD CARD
BANK_TRANSFER BANK_TRANSFER
MOBILE_MONEY MOBILE_MONEY
OTHER OTHER
        }
    


        AuditAction {
            CREATE CREATE
UPDATE UPDATE
DELETE DELETE
LOGIN LOGIN
LOGOUT LOGOUT
VIEW VIEW
PAYMENT PAYMENT
        }
    


        NotificationType {
            APPOINTMENT_CREATED APPOINTMENT_CREATED
APPOINTMENT_UPDATED APPOINTMENT_UPDATED
APPOINTMENT_CANCELLED APPOINTMENT_CANCELLED
APPOINTMENT_CONFIRMED APPOINTMENT_CONFIRMED
APPOINTMENT_CHECKED_IN APPOINTMENT_CHECKED_IN
APPOINTMENT_COMPLETED APPOINTMENT_COMPLETED
APPOINTMENT_NO_SHOW APPOINTMENT_NO_SHOW
APPOINTMENT_REMINDER APPOINTMENT_REMINDER
GENERAL GENERAL
        }
    
  "User" {
    Int id "🗝️"
    String firstName 
    String lastName 
    String email 
    String passwordHash 
    String phone "❓"
    String Testimonial "❓"
    Role role 
    Boolean isActive 
    DateTime lastLoginAt "❓"
    DateTime createdAt 
    DateTime updatedAt 
    Boolean mustChangePassword 
    }
  

  "Patient" {
    Int id "🗝️"
    String patientNumber 
    DateTime dateOfBirth "❓"
    Gender gender "❓"
    String address "❓"
    String city "❓"
    String emergencyContact "❓"
    String emergencyPhone "❓"
    String bloodType "❓"
    String allergies "❓"
    String occupation "❓"
    String notes "❓"
    Boolean isActive 
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Dentist" {
    Int id "🗝️"
    String specialization "❓"
    String licenseNumber "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Receptionist" {
    Int id "🗝️"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Appointment" {
    Int id "🗝️"
    DateTime date 
    Int duration 
    String reason "❓"
    AppointmentType type 
    AppointmentStatus status 
    String notes "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "MedicalHistory" {
    Int id "🗝️"
    String condition 
    String description "❓"
    DateTime diagnosedDate "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "DentalRecord" {
    Int id "🗝️"
    String toothNumber "❓"
    String examination "❓"
    String diagnosis "❓"
    String clinicalNotes "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "TreatmentPlan" {
    Int id "🗝️"
    String name 
    String description "❓"
    TreatmentPlanStatus status 
    Decimal totalCost 
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Treatment" {
    Int id "🗝️"
    String name 
    String description "❓"
    Decimal cost 
    TreatmentStatus status 
    DateTime performedAt "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Prescription" {
    Int id "🗝️"
    String medicine 
    String dosage 
    String frequency 
    String duration 
    String instructions "❓"
    DateTime createdAt 
    }
  

  "Invoice" {
    Int id "🗝️"
    DateTime invoiceDate 
    Decimal totalAmount 
    Decimal paidAmount 
    InvoiceStatus status 
    String notes "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "InvoiceItem" {
    Int id "🗝️"
    String description 
    Int quantity 
    Decimal unitPrice 
    Decimal total 
    }
  

  "Payment" {
    Int id "🗝️"
    Decimal amount 
    DateTime paymentDate 
    PaymentMethod method 
    String reference "❓"
    String notes "❓"
    }
  

  "AuditLog" {
    Int id "🗝️"
    AuditAction action 
    String entity 
    Int entityId "❓"
    String description "❓"
    String ipAddress "❓"
    DateTime createdAt 
    }
  

  "Diagnosis" {
    Int id "🗝️"
    String code 
    String description 
    String notes "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Medicine" {
    Int id "🗝️"
    String name 
    String dosage "❓"
    String description "❓"
    Int stock 
    Decimal unitPrice 
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Notification" {
    Int id "🗝️"
    NotificationType type 
    String title 
    String message 
    Boolean isRead 
    Int entityId "❓"
    String entityType "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  
    "User" |o--|| "Role" : "enum:role"
    "Patient" |o--|o "Gender" : "enum:gender"
    "Patient" |o--|o "User" : "user"
    "Dentist" |o--|| "User" : "user"
    "Receptionist" |o--|| "User" : "user"
    "Appointment" |o--|| "AppointmentType" : "enum:type"
    "Appointment" |o--|| "AppointmentStatus" : "enum:status"
    "Appointment" }o--|| "Patient" : "patient"
    "Appointment" }o--|| "Dentist" : "dentist"
    "MedicalHistory" }o--|| "Patient" : "patient"
    "DentalRecord" }o--|o "Appointment" : "appointment"
    "DentalRecord" }o--|| "Patient" : "patient"
    "DentalRecord" }o--|| "Dentist" : "dentist"
    "TreatmentPlan" |o--|| "TreatmentPlanStatus" : "enum:status"
    "TreatmentPlan" }o--|o "Appointment" : "appointment"
    "TreatmentPlan" }o--|| "Patient" : "patient"
    "Treatment" |o--|| "TreatmentStatus" : "enum:status"
    "Treatment" }o--|o "DentalRecord" : "dentalRecord"
    "Treatment" }o--|o "TreatmentPlan" : "treatmentPlan"
    "Treatment" }o--|| "Dentist" : "dentist"
    "Prescription" }o--|| "Patient" : "patient"
    "Prescription" }o--|| "Dentist" : "dentist"
    "Invoice" |o--|| "InvoiceStatus" : "enum:status"
    "Invoice" }o--|| "Patient" : "patient"
    "Invoice" }o--|o "TreatmentPlan" : "treatmentPlan"
    "InvoiceItem" }o--|| "Invoice" : "invoice"
    "Payment" |o--|| "PaymentMethod" : "enum:method"
    "Payment" }o--|| "Invoice" : "invoice"
    "AuditLog" |o--|| "AuditAction" : "enum:action"
    "AuditLog" }o--|o "User" : "user"
    "Diagnosis" }o--|o "Appointment" : "appointment"
    "Diagnosis" }o--|| "Patient" : "patient"
    "Diagnosis" }o--|o "DentalRecord" : "dentalRecord"
    "Diagnosis" }o--|| "Dentist" : "dentist"
    "Notification" |o--|| "NotificationType" : "enum:type"
    "Notification" }o--|| "User" : "user"
```
