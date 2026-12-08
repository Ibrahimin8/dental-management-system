import { createSlice, } from "@reduxjs/toolkit";
/*
 * ============================================================
 * LOAD STORED USER
 * ============================================================
 */
function loadStoredUser() {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
        return null;
    }
    try {
        return JSON.parse(storedUser);
    }
    catch {
        /*
         * Corrupted localStorage data.
         */
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        return null;
    }
}
/*
 * ============================================================
 * LOAD STORED ACCESS TOKEN
 * ============================================================
 */
function loadStoredAccessToken() {
    const token = localStorage.getItem("accessToken");
    if (!token ||
        !token.trim()) {
        return null;
    }
    return token;
}
/*
 * ============================================================
 * INITIAL STATE
 * ============================================================
 */
const storedUser = loadStoredUser();
const storedAccessToken = loadStoredAccessToken();
const initialState = {
    accessToken: storedAccessToken,
    user: storedUser,
    isAuthenticated: !!(storedUser &&
        storedAccessToken),
};
/*
 * ============================================================
 * AUTH SLICE
 * ============================================================
 */
const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        /*
         * ======================================================
         * SET CREDENTIALS
         * ======================================================
         *
         * Used after successful login.
         * ======================================================
         */
        setCredentials: (state, action) => {
            const { accessToken, user, } = action.payload;
            /*
             * Redux state
             */
            state.accessToken =
                accessToken;
            state.user =
                user;
            state.isAuthenticated =
                true;
            /*
             * Local storage
             */
            localStorage.setItem("accessToken", accessToken);
            localStorage.setItem("user", JSON.stringify(user));
        },
        /*
         * ======================================================
         * UPDATE CURRENT USER
         * ======================================================
         *
         * Used when the authenticated user's information changes
         * without logging in again.
         *
         * Most importantly, this is used after changing a
         * temporary password.
         *
         * Backend returns:
         *
         * mustChangePassword: false
         *
         * We update both Redux and localStorage so they remain
         * synchronized.
         * ======================================================
         */
        updateCurrentUser: (state, action) => {
            const user = action.payload;
            /*
             * Update Redux.
             */
            state.user =
                user;
            /*
             * Keep authentication state valid.
             */
            state.isAuthenticated =
                !!(state.accessToken &&
                    user);
            /*
             * Update localStorage.
             */
            localStorage.setItem("user", JSON.stringify(user));
        },
        /*
         * ======================================================
         * LOGOUT
         * ======================================================
         */
        logout: (state) => {
            state.accessToken =
                null;
            state.user =
                null;
            state.isAuthenticated =
                false;
            /*
             * Clear authentication
             * information.
             */
            localStorage.removeItem("accessToken");
            localStorage.removeItem("user");
        },
    },
});
/*
 * ============================================================
 * ACTIONS
 * ============================================================
 */
export const { setCredentials, updateCurrentUser, logout, } = authSlice.actions;
/*
 * ============================================================
 * REDUCER
 * ============================================================
 */
export default authSlice.reducer;
