import BrandLogo from "../components/BrandLogo";
import PredictionForm from "../components/PredictionForm";

function PredictionPage({ currentUser, onPredictionSaved, showToast }) {
    return (
        <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 pb-16 pt-10 md:px-8">
            <section className="hero-panel rounded-[2rem] border border-white/10 px-6 py-8 md:px-10">
                <BrandLogo size="default" />
                <h1 className="mt-4 text-2xl font-semibold text-white md:text-3xl">
                    Manual profile input for {currentUser?.fullName || currentUser?.username}
                </h1>
                <p className="mt-3 max-w-2xl text-base leading-7 text-slate-300">
                    Fill all student data manually to generate a real AI-based career recommendation and growth roadmap.
                </p>
            </section>
            <PredictionForm currentUser={currentUser} onPredictionSaved={onPredictionSaved} showToast={showToast} />
        </main>
    );
}

export default PredictionPage;
