function Footer() {
    return (
        <footer className="border-t border-white/10 bg-slate-950/80">
            <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 text-sm text-slate-400 md:grid-cols-3 md:px-8">
                <div>
                    <p className="text-2xl font-bold brand-title">CareerPulse</p>
                    <p className="mt-2">React · Tailwind · Spring Boot · Flask · ML</p>
                </div>
                <div>
                    <p className="font-semibold text-slate-100">Core Modules</p>
                    <p className="mt-2">Authentication, manual profile entry, AI prediction, dashboard insights.</p>
                </div>
                <div>
                    <p className="font-semibold text-slate-100">Project Goal</p>
                    <p className="mt-2">Help students discover suitable career growth paths using real model-based recommendations.</p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
