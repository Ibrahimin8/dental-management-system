import type {
  CreatePatientPayload,
  Patient,
  PatientStatusResponse,
  UpdatePatientPayload,
} from "./patientTypes";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
  "http://localhost:3000/api";

/**
 * Get JWT token from localStorage.
 */
function getToken(): string {
  return (
    localStorage.getItem("accessToken") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

/**
 * Convert NestJS validation errors into readable text.
 */
function getErrorMessage(data: unknown): string {
  if (!data || typeof data !== "object") {
    return "An unexpected error occurred.";
  }

  const response = data as {
    message?: string | string[];
    error?: string;
  };

  if (Array.isArray(response.message)) {
    return response.message.join(", ");
  }

  if (typeof response.message === "string") {
    return response.message;
  }

  if (typeof response.error === "string") {
    return response.error;
  }

  return "An unexpected error occurred.";
}

/**
 * Generic API request.
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();

  const headers = new Headers(options.headers);

  headers.set("Content-Type", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers,
    },
  );

  let data: unknown = null;

  const contentType =
    response.headers.get("content-type");

  if (contentType?.includes("application/json")) {
    data = await response.json();
  } else {
    const text = await response.text();

    if (text) {
      data = text;
    }
  }

  if (!response.ok) {
    throw new Error(
      getErrorMessage(data) ||
        `Request failed with status ${response.status}`,
    );
  }

  return data as T;
}

/**
 * Extract Patient from different possible response formats.
 */
function extractPatient(data: unknown): Patient {
  if (
    data &&
    typeof data === "object" &&
    "patient" in data
  ) {
    const response = data as {
      patient?: unknown;
    };

    if (
      response.patient &&
      typeof response.patient === "object"
    ) {
      return response.patient as Patient;
    }
  }

  if (
    data &&
    typeof data === "object" &&
    "data" in data
  ) {
    const response = data as {
      data?: unknown;
    };

    if (
      response.data &&
      typeof response.data === "object" &&
      !Array.isArray(response.data)
    ) {
      return response.data as Patient;
    }
  }

  return data as Patient;
}

/**
 * Extract Patient[].
 */
function extractPatients(data: unknown): Patient[] {
  if (Array.isArray(data)) {
    return data as Patient[];
  }

  if (!data || typeof data !== "object") {
    return [];
  }

  const response = data as {
    data?: unknown;
    patients?: unknown;
  };

  if (Array.isArray(response.data)) {
    return response.data as Patient[];
  }

  if (Array.isArray(response.patients)) {
    return response.patients as Patient[];
  }

  return [];
}

const patientApi = {
  /**
   * GET /api/patients
   */
  async getAll(): Promise<Patient[]> {
    const data = await request<unknown>("/patients");

    return extractPatients(data);
  },

  /**
   * GET /api/patients/:id
   */
  async getById(id: number): Promise<Patient> {
    const data = await request<unknown>(
      `/patients/${id}`,
    );

    return extractPatient(data);
  },

  /**
   * POST /api/patients
   */
  async create(
    payload: CreatePatientPayload,
  ): Promise<Patient> {
    const data = await request<unknown>(
      "/patients",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );

    return extractPatient(data);
  },

  /**
   * PATCH /api/patients/:id
   */
  async update(
    id: number,
    payload: UpdatePatientPayload,
  ): Promise<Patient> {
    const data = await request<unknown>(
      `/patients/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    );

    return extractPatient(data);
  },

  /**
   * PATCH /api/patients/:id/deactivate
   */
  async deactivate(
    id: number,
  ): Promise<PatientStatusResponse> {
    return request<PatientStatusResponse>(
      `/patients/${id}/deactivate`,
      {
        method: "PATCH",
      },
    );
  },

  /**
   * PATCH /api/patients/:id/activate
   */
  async activate(
    id: number,
  ): Promise<PatientStatusResponse> {
    return request<PatientStatusResponse>(
      `/patients/${id}/activate`,
      {
        method: "PATCH",
      },
    );
  },
};

export default patientApi;

