import React, { useEffect, useMemo, useState } from "react";

import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import { RESULT_STORAGE_KEY } from "./constants/storage";
import DashboardPage from "./pages/Dashboard";
import LoginPage from "./pages/Login";
import PredictionPage from "./pages/Prediction";
import ForgotPasswordPage from "./pages/ForgotPassword";
import PredictionResultPage from "./pages/PredictionResult";
import RegisterPage from "./pages/Register";
import { clearSessionUser, readSessionUser } from "./services/authService";

const PUBLIC_ROUTES = ["login", "register", "forgot-password", "result"];
const PROTECTED_ROUTES = ["dashboard", "predict"];

function normalizeRoute(rawRoute, isLoggedIn) {
    const route = rawRoute.replace("#", "").trim();
    if (!route || route === "home" || route === "about") {
        return isLoggedIn ? "dashboard" : "login";
    }
    return route;
}

function getRoute(isLoggedIn = !!readSessionUser()) {
    return normalizeRoute(window.location.hash, isLoggedIn);
}

function readHistory(username) {
    if (!username) {
        return [];
    }

    try {
        return JSON.parse(window.localStorage.getItem(`career-history-${username}`) || "[]");
    } catch {
        return [];
    }
}

function App() {
    const [route, setRoute] = useState(() => getRoute(!!readSessionUser()));
    const [currentUser, setCurrentUser] = useState(readSessionUser);
    const [predictionHistory, setPredictionHistory] = useState(() => readHistory(readSessionUser()?.username));
    const [toast, setToast] = useState(null);

    useEffect(() => {
        const handleHashChange = () => setRoute(getRoute(!!currentUser));
        window.addEventListener("hashchange", handleHashChange);
        return () => window.removeEventListener("hashchange", handleHashChange);
    }, [currentUser]);

    useEffect(() => {
        if (!toast) {
            return undefined;
        }

        const timer = window.setTimeout(() => setToast(null), 3000);
        return () => window.clearTimeout(timer);
    }, [toast]);

    const navigate = (nextRoute) => {
        const normalized = normalizeRoute(`#${nextRoute}`, !!currentUser);
        window.location.hash = normalized;
        setRoute(normalized);
    };

    useEffect(() => {
        if (currentUser) {
            if (PUBLIC_ROUTES.includes(route)) {
                navigate("dashboard");
            }
            return;
        }

        if (PROTECTED_ROUTES.includes(route) || !PUBLIC_ROUTES.includes(route)) {
            navigate("login");
        }
    }, [route, currentUser]); // eslint-disable-line react-hooks/exhaustive-deps

    const lastPrediction = useMemo(
        () => (predictionHistory.length ? predictionHistory[0] : null),
        [predictionHistory]
    );

    const showToast = (message, type = "success") => {
        setToast({ message, type });
    };

    const handleLogin = (user) => {
        setCurrentUser(user);
        setPredictionHistory(readHistory(user.username));
        showToast(`Welcome, ${user.fullName || user.username}`);
        navigate("dashboard");
    };

    const handleLogout = () => {
        clearSessionUser();
        setCurrentUser(null);
        setPredictionHistory([]);
        showToast("Logged out successfully.");
        navigate("login");
    };

    const handlePredictionSaved = (prediction) => {
        if (!currentUser) {
            return;
        }

        const entry = {
            id: Date.now(),
            createdAt: new Date().toLocaleString(),
            result: prediction,
        };
        const nextHistory = [entry, ...predictionHistory].slice(0, 6);
        window.localStorage.setItem(
            `career-history-${currentUser.username}`,
            JSON.stringify(nextHistory)
        );
        setPredictionHistory(nextHistory);
        showToast("Career recommendation generated.");
    };

    const isAuthPage = PUBLIC_ROUTES.includes(route);

    let content = <LoginPage navigate={navigate} onLogin={handleLogin} showToast={showToast} />;

    if (route === "register") {
        content = <RegisterPage navigate={navigate} showToast={showToast} />;
    } else if (route === "forgot-password") {
        content = <ForgotPasswordPage navigate={navigate} showToast={showToast} />;
    } else if (route === "result") {
        content = <PredictionResultPage navigate={navigate} />;
    } else if (route === "predict" && currentUser) {
        content = (
            <PredictionPage
                currentUser={currentUser}
                onPredictionSaved={handlePredictionSaved}
                showToast={showToast}
            />
        );
    } else if (route === "dashboard" && currentUser) {
        content = (
            <DashboardPage
                currentUser={currentUser}
                lastPrediction={lastPrediction}
                predictionHistory={predictionHistory}
                navigate={navigate}
            />
        );
    }

    return (
        <div className="min-h-screen bg-app text-slate-100">
            {!isAuthPage ? (
                <Navbar currentUser={currentUser} navigate={navigate} route={route} onLogout={handleLogout} />
            ) : null}
            {toast ? (
                <div className="fixed right-5 top-5 z-50">
                    <div
                        className={`rounded-2xl border px-4 py-3 text-sm shadow-2xl backdrop-blur ${
                            toast.type === "error"
                                ? "border-rose-400/30 bg-rose-500/15 text-rose-100"
                                : "border-emerald-400/30 bg-emerald-500/15 text-emerald-100"
                        }`}
                    >
                        {toast.message}
                    </div>
                </div>
            ) : null}
            {content}
            {!isAuthPage ? <Footer /> : null}
        </div>
    );
}

export default App;
