/*
 * ============================================================
 * API BASE URL
 * ============================================================
 */
const API_BASE_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
    "http://localhost:3000/api";
const USERS_URL = `${API_BASE_URL}/users`;
/*
 * ============================================================
 * GET AUTH TOKEN
 * ============================================================
 */
function getToken() {
    return (localStorage.getItem("accessToken") ||
        localStorage.getItem("access_token") ||
        localStorage.getItem("token") ||
        "");
}
/*
 * ============================================================
 * COMMON HEADERS
 * ============================================================
 */
function getHeaders() {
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
/*
 * ============================================================
 * HANDLE RESPONSE
 * ============================================================
 */
async function handleResponse(response) {
    const contentType = response.headers.get("content-type");
    let data;
    if (contentType?.includes("application/json")) {
        data =
            await response.json();
    }
    else {
        data =
            await response.text();
    }
    if (!response.ok) {
        let message = `Request failed with status ${response.status}.`;
        if (typeof data === "object" &&
            data !== null) {
            const body = data;
            if (Array.isArray(body.message)) {
                message =
                    body.message.join(", ");
            }
            else if (body.message) {
                message =
                    body.message;
            }
            else if (body.error) {
                message =
                    body.error;
            }
        }
        else if (typeof data ===
            "string" &&
            data) {
            message = data;
        }
        throw new Error(message);
    }
    return data;
}
async function getAll() {
    const response = await fetch(USERS_URL, {
        method: "GET",
        headers: getHeaders(),
    });
    const data = await handleResponse(response);
    /*
     * Support both:
     *
     * GET /users
     *
     * returning:
     *
     * User[]
     *
     * or:
     *
     * { users: User[] }
     */
    if (Array.isArray(data)) {
        return data;
    }
    return data.users ?? [];
}
/*
 * ============================================================
 * GET USER BY ID
 * ============================================================
 */
async function getById(id) {
    const response = await fetch(`${USERS_URL}/${id}`, {
        method: "GET",
        headers: getHeaders(),
    });
    return handleResponse(response);
}
/*
 * ============================================================
 * CREATE USER
 * ============================================================
 */
async function create(payload) {
    const response = await fetch(USERS_URL, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload),
    });
    return handleResponse(response);
}
/*
 * ============================================================
 * UPDATE USER
 * ============================================================
 */
async function update(id, payload) {
    const response = await fetch(`${USERS_URL}/${id}`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify(payload),
    });
    return handleResponse(response);
}
/*
 * ============================================================
 * ACTIVATE USER
 * ============================================================
 */
async function activate(id) {
    const response = await fetch(`${USERS_URL}/${id}/activate`, {
        method: "PATCH",
        headers: getHeaders(),
    });
    return handleResponse(response);
}
/*
 * ============================================================
 * DEACTIVATE USER
 * ============================================================
 */
async function deactivate(id) {
    const response = await fetch(`${USERS_URL}/${id}/deactivate`, {
        method: "PATCH",
        headers: getHeaders(),
    });
    return handleResponse(response);
}
async function changePassword(payload) {
    const response = await fetch(`${USERS_URL}/me/password`, {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify(payload),
    });
    return handleResponse(response);
}
/*
 * ============================================================
 * EXPORT API
 * ============================================================
 */
export const userApi = {
    getAll,
    getById,
    create,
    update,
    activate,
    deactivate,
    changePassword,
};
