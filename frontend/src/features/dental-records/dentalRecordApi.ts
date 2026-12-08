import type {
  DentalRecord,
  CreateDentalRecordPayload,
  UpdateDentalRecordPayload,
} from "./dentalRecordTypes";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
  "http://localhost:3000/api";

/* ============================================================
   JWT TOKEN
============================================================ */

function getToken(): string {
  return (
    localStorage.getItem("accessToken") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

/* ============================================================
   REQUEST HEADERS
============================================================ */

function getHeaders(): HeadersInit {
  const token = getToken();

  return {
    "Content-Type": "application/json",

    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
}

/* ============================================================
   PARSE API RESPONSE
============================================================ */

async function parseResponse<T>(
  response: Response,
): Promise<T> {
  const text = await response.text();

  let data: unknown = null;

  try {
    data = text
      ? JSON.parse(text)
      : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    let message =
      `Request failed with status ${response.status}`;

    if (
      data &&
      typeof data === "object" &&
      "message" in data
    ) {
      const apiMessage = (
        data as {
          message?: unknown;
        }
      ).message;

      if (Array.isArray(apiMessage)) {
        message = apiMessage.join(", ");
      } else if (
        typeof apiMessage === "string"
      ) {
        message = apiMessage;
      }
    } else if (
      typeof data === "string" &&
      data
    ) {
      message = data;
    }

    throw new Error(message);
  }

  return data as T;
}

/* ============================================================
   GET ALL DENTAL RECORDS
============================================================ */

async function getAll(): Promise<DentalRecord[]> {
  const response = await fetch(
    `${API_BASE_URL}/dental-records`,
    {
      method: "GET",
      headers: getHeaders(),
    },
  );

  return parseResponse<DentalRecord[]>(
    response,
  );
}

/* ============================================================
   GET DENTAL RECORD BY ID
============================================================ */

async function getById(
  id: number,
): Promise<DentalRecord> {
  const response = await fetch(
    `${API_BASE_URL}/dental-records/${id}`,
    {
      method: "GET",
      headers: getHeaders(),
    },
  );

  return parseResponse<DentalRecord>(
    response,
  );
}

/* ============================================================
   GET DENTAL RECORDS BY PATIENT
============================================================ */

async function getByPatient(
  patientId: number,
): Promise<DentalRecord[]> {
  const response = await fetch(
    `${API_BASE_URL}/dental-records/patient/${patientId}`,
    {
      method: "GET",
      headers: getHeaders(),
    },
  );

  return parseResponse<DentalRecord[]>(
    response,
  );
}

/* ============================================================
   GET DENTAL RECORDS BY DENTIST
============================================================ */

async function getByDentist(
  dentistId: number,
): Promise<DentalRecord[]> {
  const response = await fetch(
    `${API_BASE_URL}/dental-records/dentist/${dentistId}`,
    {
      method: "GET",
      headers: getHeaders(),
    },
  );

  return parseResponse<DentalRecord[]>(
    response,
  );
}

/* ============================================================
   CREATE DENTAL RECORD
============================================================ */

async function create(
  payload: CreateDentalRecordPayload,
): Promise<DentalRecord> {
  const response = await fetch(
    `${API_BASE_URL}/dental-records`,
    {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(payload),
    },
  );

  return parseResponse<DentalRecord>(
    response,
  );
}

/* ============================================================
   UPDATE DENTAL RECORD
============================================================ */

async function update(
  id: number,
  payload: UpdateDentalRecordPayload,
): Promise<DentalRecord> {
  const response = await fetch(
    `${API_BASE_URL}/dental-records/${id}`,
    {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify(payload),
    },
  );

  return parseResponse<DentalRecord>(
    response,
  );
}

/* ============================================================
   DELETE DENTAL RECORD
============================================================ */

async function remove(
  id: number,
): Promise<DentalRecord> {
  const response = await fetch(
    `${API_BASE_URL}/dental-records/${id}`,
    {
      method: "DELETE",
      headers: getHeaders(),
    },
  );

  return parseResponse<DentalRecord>(
    response,
  );
}

/* ============================================================
   API OBJECT
============================================================ */

const dentalRecordApi = {
  getAll,
  getById,
  getByPatient,
  getByDentist,
  create,
  update,
  remove,
};

export default dentalRecordApi;