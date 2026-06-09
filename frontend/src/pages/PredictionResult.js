import { RESULT_STORAGE_KEY } from "../constants/storage";
import BrandLogo from "../components/BrandLogo";
import ResultCard from "../components/ResultCard";

function PredictionResultPage({ navigate }) {
    let result = null;

    try {
        result = JSON.parse(window.localStorage.getItem(RESULT_STORAGE_KEY) || "null");
    } catch {
        result = null;
    }

    return (
        <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 pb-16 pt-10 md:px-8">
            <section className="hero-panel rounded-[2rem] border border-white/10 px-6 py-8 md:px-10">
                <BrandLogo size="default" />
                <h1 className="mt-4 text-2xl font-semibold text-white md:text-3xl">
                    Career Prediction Result
                </h1>
                <p className="mt-3 max-w-2xl text-base leading-7 text-slate-300">
                    This tab shows the latest AI-generated career recommendation based on the submitted student profile.
                </p>
                <button className="secondary-button mt-5" onClick={() => navigate("predict")} type="button">
                    Back to Prediction Page
                </button>
            </section>

            <ResultCard result={result} />
        </main>
    );
}

export default PredictionResultPage;
