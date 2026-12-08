import {
  Appointment,
  CreateAppointmentPayload,
  UpdateAppointmentPayload,
  UpdateAppointmentStatusPayload,
} from './appointmentTypes';

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ||
  'http://localhost:3000/api';

function getToken(): string {
  return (
    localStorage.getItem('accessToken') ||
    localStorage.getItem('access_token') ||
    localStorage.getItem('token') ||
    ''
  );
}

function getHeaders(): HeadersInit {
  const token = getToken();

  return {
    'Content-Type': 'application/json',
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
}

async function parseResponse<T>(
  response: Response,
): Promise<T> {
  const text = await response.text();

  let data: unknown = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    if (
      data &&
      typeof data === 'object' &&
      'message' in data
    ) {
      const apiMessage = (
        data as { message?: unknown }
      ).message;

      if (Array.isArray(apiMessage)) {
        message = apiMessage.join(', ');
      } else if (typeof apiMessage === 'string') {
        message = apiMessage;
      }
    } else if (typeof data === 'string' && data) {
      message = data;
    }

    throw new Error(message);
  }

  return data as T;
}

// =====================================================
// GET ALL APPOINTMENTS
// GET /api/appointments
// =====================================================

async function getAll(): Promise<Appointment[]> {
  const response = await fetch(
    `${API_BASE_URL}/appointments`,
    {
      method: 'GET',
      headers: getHeaders(),
    },
  );

  return parseResponse<Appointment[]>(response);
}

// =====================================================
// GET APPOINTMENT BY ID
// GET /api/appointments/:id
// =====================================================

async function getById(
  id: number,
): Promise<Appointment> {
  const response = await fetch(
    `${API_BASE_URL}/appointments/${id}`,
    {
      method: 'GET',
      headers: getHeaders(),
    },
  );

  return parseResponse<Appointment>(response);
}

// =====================================================
// CREATE APPOINTMENT
// POST /api/appointments
// =====================================================

async function create(
  payload: CreateAppointmentPayload,
): Promise<Appointment> {
  const response = await fetch(
    `${API_BASE_URL}/appointments`,
    {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    },
  );

  return parseResponse<Appointment>(response);
}

// =====================================================
// UPDATE APPOINTMENT
// PATCH /api/appointments/:id
// =====================================================

async function update(
  id: number,
  payload: UpdateAppointmentPayload,
): Promise<Appointment> {
  const response = await fetch(
    `${API_BASE_URL}/appointments/${id}`,
    {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    },
  );

  return parseResponse<Appointment>(response);
}

// =====================================================
// UPDATE APPOINTMENT STATUS
// PATCH /api/appointments/:id/status
// =====================================================

async function updateStatus(
  id: number,
  payload: UpdateAppointmentStatusPayload,
): Promise<Appointment> {
  const response = await fetch(
    `${API_BASE_URL}/appointments/${id}/status`,
    {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    },
  );

  return parseResponse<Appointment>(response);
}

const appointmentApi = {
  getAll,
  getById,
  create,
  update,
  updateStatus,
};

export default appointmentApi;