import type {
  CreateUserPayload,
  UpdateUserPayload,
  User,
  UserMutationResponse,
} from "./userTypes";

/*
 * ============================================================
 * API BASE URL
 * ============================================================
 */

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") ||
  "http://localhost:3000/api";

const USERS_URL =
  `${API_BASE_URL}/users`;

/*
 * ============================================================
 * GET AUTH TOKEN
 * ============================================================
 */

function getToken(): string {
  return (
    localStorage.getItem("accessToken") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

/*
 * ============================================================
 * COMMON HEADERS
 * ============================================================
 */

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

/*
 * ============================================================
 * HANDLE RESPONSE
 * ============================================================
 */

async function handleResponse<T>(
  response: Response,
): Promise<T> {
  const contentType =
    response.headers.get(
      "content-type",
    );

  let data: unknown;

  if (
    contentType?.includes(
      "application/json",
    )
  ) {
    data =
      await response.json();
  } else {
    data =
      await response.text();
  }

  if (!response.ok) {
    let message =
      `Request failed with status ${response.status}.`;

    if (
      typeof data === "object" &&
      data !== null
    ) {
      const body =
        data as {
          message?:
            | string
            | string[];
          error?: string;
        };

      if (
        Array.isArray(
          body.message,
        )
      ) {
        message =
          body.message.join(
            ", ",
          );
      } else if (
        body.message
      ) {
        message =
          body.message;
      } else if (
        body.error
      ) {
        message =
          body.error;
      }
    } else if (
      typeof data ===
        "string" &&
      data
    ) {
      message = data;
    }

    throw new Error(
      message,
    );
  }

  return data as T;
}

/*
 * ============================================================
 * GET ALL USERS
 * ============================================================
 */

interface UserListResponse {
  users: User[];
}

async function getAll(): Promise<User[]> {
  const response =
    await fetch(
      USERS_URL,
      {
        method: "GET",
        headers:
          getHeaders(),
      },
    );

  const data =
    await handleResponse<
      User[] | UserListResponse
    >(response);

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

  if (
    Array.isArray(data)
  ) {
    return data;
  }

  return data.users ?? [];
}

/*
 * ============================================================
 * GET USER BY ID
 * ============================================================
 */

async function getById(
  id: number,
): Promise<User> {
  const response =
    await fetch(
      `${USERS_URL}/${id}`,
      {
        method: "GET",
        headers:
          getHeaders(),
      },
    );

  return handleResponse<User>(
    response,
  );
}

/*
 * ============================================================
 * CREATE USER
 * ============================================================
 */

async function create(
  payload: CreateUserPayload,
): Promise<UserMutationResponse> {
  const response =
    await fetch(
      USERS_URL,
      {
        method: "POST",
        headers:
          getHeaders(),
        body:
          JSON.stringify(
            payload,
          ),
      },
    );

  return handleResponse<UserMutationResponse>(
    response,
  );
}

/*
 * ============================================================
 * UPDATE USER
 * ============================================================
 */

async function update(
  id: number,
  payload: UpdateUserPayload,
): Promise<UserMutationResponse> {
  const response =
    await fetch(
      `${USERS_URL}/${id}`,
      {
        method: "PATCH",
        headers:
          getHeaders(),
        body:
          JSON.stringify(
            payload,
          ),
      },
    );

  return handleResponse<UserMutationResponse>(
    response,
  );
}

/*
 * ============================================================
 * ACTIVATE USER
 * ============================================================
 */

async function activate(
  id: number,
): Promise<UserMutationResponse> {
  const response =
    await fetch(
      `${USERS_URL}/${id}/activate`,
      {
        method: "PATCH",
        headers:
          getHeaders(),
      },
    );

  return handleResponse<UserMutationResponse>(
    response,
  );
}

/*
 * ============================================================
 * DEACTIVATE USER
 * ============================================================
 */

async function deactivate(
  id: number,
): Promise<UserMutationResponse> {
  const response =
    await fetch(
      `${USERS_URL}/${id}/deactivate`,
      {
        method: "PATCH",
        headers:
          getHeaders(),
      },
    );

  return handleResponse<UserMutationResponse>(
    response,
  );
}

/*
 * ============================================================
 * CHANGE PASSWORD
 * ============================================================
 *
 * PATCH /api/users/me/password
 *
 * IMPORTANT:
 *
 * We do NOT send a user ID.
 *
 * The backend gets the authenticated user's
 * ID from the JWT token:
 *
 * req.user.userId
 *
 * Request body:
 *
 * {
 *   currentPassword: string;
 *   newPassword: string;
 *   confirmPassword: string;
 * }
 * ============================================================
 */

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  role: string;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt?: string | null;
}

export interface ChangePasswordResponse {
  message: string;
  user: ChangePasswordUser;
}

async function changePassword(
  payload: ChangePasswordPayload,
): Promise<ChangePasswordResponse> {
  const response =
    await fetch(
      `${USERS_URL}/me/password`,
      {
        method: "PATCH",
        headers:
          getHeaders(),
        body:
          JSON.stringify(
            payload,
          ),
      },
    );

  return handleResponse<ChangePasswordResponse>(
    response,
  );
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