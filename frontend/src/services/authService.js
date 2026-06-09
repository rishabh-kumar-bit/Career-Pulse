import axios from "axios";

const API_BASE = "http://localhost:8082/auth";
export const AUTH_SESSION_KEY = "careerpulse-session";

function getErrorMessage(error, fallback) {
    if (error.response?.data?.message) {
        return error.response.data.message;
    }
    if (error.response?.data?.error) {
        return error.response.data.error;
    }
    if (error.code === "ERR_NETWORK" || !error.response) {
        return "Backend is offline. Start Spring Boot on port 8082.";
    }
    return error.message || fallback;
}

export function readSessionUser() {
    try {
        const session = JSON.parse(window.sessionStorage.getItem(AUTH_SESSION_KEY) || "null");
        if (!session?.token) {
            return null;
        }

        if (session.expiresAt && Date.parse(session.expiresAt) <= Date.now()) {
            clearSessionUser();
            return null;
        }

        return session;
    } catch {
        return null;
    }
}

export function saveSessionUser(user) {
    window.sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
}

export function clearSessionUser() {
    window.sessionStorage.removeItem(AUTH_SESSION_KEY);
}

export function getAuthHeaders() {
    const session = readSessionUser();
    if (!session?.token) {
        return {};
    }

    return {
        Authorization: `Bearer ${session.token}`,
    };
}

export async function login(credentials) {
    const payload = {
        username: credentials.username.trim(),
        password: credentials.password,
    };

    try {
        const response = await axios.post(`${API_BASE}/login`, payload);
        const data = response.data;

        if (!data?.success || !data?.token) {
            throw new Error(data?.message || "Login failed.");
        }

        const sessionUser = {
            username: data.username,
            fullName: data.fullName,
            token: data.token,
            expiresAt: data.expiresAt,
        };

        saveSessionUser(sessionUser);

        return {
            success: true,
            ...sessionUser,
            message: data.message || "Login successful.",
        };
    } catch (error) {
        throw new Error(getErrorMessage(error, "Unable to login."));
    }
}

export async function register(userPayload) {
    const payload = {
        fullName: userPayload.fullName.trim(),
        email: userPayload.email.trim(),
        username: userPayload.username.trim(),
        password: userPayload.password,
    };

    try {
        const response = await axios.post(`${API_BASE}/register`, payload);
        return response.data;
    } catch (error) {
        throw new Error(getErrorMessage(error, "Unable to register."));
    }
}

export async function forgotPassword(payload) {
    try {
        const response = await axios.post(`${API_BASE}/forgot-password`, {
            username: payload.username.trim(),
            email: payload.email.trim(),
            newPassword: payload.newPassword,
        });
        return response.data;
    } catch (error) {
        throw new Error(getErrorMessage(error, "Unable to reset password."));
    }
}
