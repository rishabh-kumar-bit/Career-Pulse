import BrandLogo from "./BrandLogo";

const authLinks = [
    { key: "dashboard", label: "Dashboard" },
    { key: "predict", label: "Prediction" },
];

function Navbar({ currentUser, navigate, onLogout, route }) {
    if (!currentUser) {
        return null;
    }

    return (
        <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 md:px-8">
                <div className="flex items-center justify-between gap-4">
                    <button className="text-left" onClick={() => navigate("dashboard")} type="button">
                        <BrandLogo size="nav" />
                    </button>

                    <div className="flex items-center gap-3">
                        <div className="hidden rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 lg:block">
                            {currentUser.fullName || currentUser.username}
                        </div>
                        <button className="secondary-button" onClick={onLogout} type="button">
                            Logout
                        </button>
                    </div>
                </div>

                <nav className="flex flex-wrap items-center gap-2">
                    {authLinks.map((link) => (
                        <button
                            className={`rounded-full px-4 py-2 text-sm transition ${
                                route === link.key
                                    ? "bg-cyan-400 text-slate-950"
                                    : "text-slate-200 hover:bg-white/5"
                            }`}
                            key={link.key}
                            onClick={() => navigate(link.key)}
                            type="button"
                        >
                            {link.label}
                        </button>
                    ))}
                </nav>
            </div>
        </header>
    );
}

export default Navbar;
