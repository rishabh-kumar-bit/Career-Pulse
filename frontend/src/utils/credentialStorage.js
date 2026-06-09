const LOCAL_USERS_KEY = "careerpulse-users";
const SAVED_LOGIN_KEY = "careerpulse-saved-login";

export function readLocalUsers() {
    try {
        return JSON.parse(window.localStorage.getItem(LOCAL_USERS_KEY) || "{}");
    } catch {
        return {};
    }
}

export function saveLocalUser({ username, fullName, email, password }) {
    const users = readLocalUsers();
    const key = username.trim().toLowerCase();
    users[key] = {
        username: key,
        fullName: fullName || "",
        email: email || "",
        password,
    };
    window.localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
    return users[key];
}

export function loadSavedLogin() {
    try {
        const saved = JSON.parse(window.localStorage.getItem(SAVED_LOGIN_KEY) || "null");
        if (!saved?.username || !saved?.password) {
            return null;
        }
        return saved;
    } catch {
        return null;
    }
}

export function saveSavedLogin({ username, password, remember = true }) {
    if (!remember) {
        window.localStorage.removeItem(SAVED_LOGIN_KEY);
        return;
    }
    window.localStorage.setItem(
        SAVED_LOGIN_KEY,
        JSON.stringify({
            username: username.trim(),
            password,
        })
    );
}

export function getLocalUser(username) {
    const key = username.trim().toLowerCase();
    return readLocalUsers()[key] || null;
}
