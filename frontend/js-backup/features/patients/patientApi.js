const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
    "http://localhost:3000/api";
/**
 * Get JWT token from localStorage.
 */
function getToken() {
    return (localStorage.getItem("accessToken") ||
        localStorage.getItem("access_token") ||
        localStorage.getItem("token") ||
        "");
}
/**
 * Convert NestJS validation errors into readable text.
 */
function getErrorMessage(data) {
    if (!data || typeof data !== "object") {
        return "An unexpected error occurred.";
    }
    const response = data;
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
async function request(endpoint, options = {}) {
    const token = getToken();
    const headers = new Headers(options.headers);
    headers.set("Content-Type", "application/json");
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });
    let data = null;
    const contentType = response.headers.get("content-type");
    if (contentType?.includes("application/json")) {
        data = await response.json();
    }
    else {
        const text = await response.text();
        if (text) {
            data = text;
        }
    }
    if (!response.ok) {
        throw new Error(getErrorMessage(data) ||
            `Request failed with status ${response.status}`);
    }
    return data;
}
/**
 * Extract Patient from different possible response formats.
 */
function extractPatient(data) {
    if (data &&
        typeof data === "object" &&
        "patient" in data) {
        const response = data;
        if (response.patient &&
            typeof response.patient === "object") {
            return response.patient;
        }
    }
    if (data &&
        typeof data === "object" &&
        "data" in data) {
        const response = data;
        if (response.data &&
            typeof response.data === "object" &&
            !Array.isArray(response.data)) {
            return response.data;
        }
    }
    return data;
}
/**
 * Extract Patient[].
 */
function extractPatients(data) {
    if (Array.isArray(data)) {
        return data;
    }
    if (!data || typeof data !== "object") {
        return [];
    }
    const response = data;
    if (Array.isArray(response.data)) {
        return response.data;
    }
    if (Array.isArray(response.patients)) {
        return response.patients;
    }
    return [];
}
const patientApi = {
    /**
     * GET /api/patients
     */
    async getAll() {
        const data = await request("/patients");
        return extractPatients(data);
    },
    /**
     * GET /api/patients/:id
     */
    async getById(id) {
        const data = await request(`/patients/${id}`);
        return extractPatient(data);
    },
    /**
     * POST /api/patients
     */
    async create(payload) {
        const data = await request("/patients", {
            method: "POST",
            body: JSON.stringify(payload),
        });
        return extractPatient(data);
    },
    /**
     * PATCH /api/patients/:id
     */
    async update(id, payload) {
        const data = await request(`/patients/${id}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
        });
        return extractPatient(data);
    },
    /**
     * PATCH /api/patients/:id/deactivate
     */
    async deactivate(id) {
        return request(`/patients/${id}/deactivate`, {
            method: "PATCH",
        });
    },
    /**
     * PATCH /api/patients/:id/activate
     */
    async activate(id) {
        return request(`/patients/${id}/activate`, {
            method: "PATCH",
        });
    },
};
export default patientApi;
