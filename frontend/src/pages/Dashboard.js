import BrandLogo from "../components/BrandLogo";

function DashboardPage({ currentUser, lastPrediction, predictionHistory, navigate }) {
    return (
        <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 pb-16 pt-10 md:px-8">
            <section className="hero-panel rounded-[2rem] border border-white/10 px-6 py-8 md:px-10">
                <BrandLogo size="default" />
                <h1 className="mt-4 text-2xl font-semibold text-white md:text-3xl">
                    Welcome back, {currentUser?.fullName || currentUser?.username}
                </h1>
                <p className="mt-3 max-w-2xl text-base leading-7 text-slate-300">
                    Review your latest career recommendation, suggested growth plan, and past prediction history.
                </p>
                <button className="primary-button mt-6" onClick={() => navigate("predict")} type="button">
                    Run New Prediction
                </button>
            </section>

            <section className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
                <article className="glass-card">
                    <p className="eyebrow">Latest Recommendation</p>
                    {lastPrediction ? (
                        <>
                            <h2 className="mt-3 text-3xl font-semibold text-white">{lastPrediction.result.career}</h2>
                            <p className="mt-2 text-sm text-cyan-200">
                                Confidence: {Math.round((lastPrediction.result.confidence || 0) * 100)}%
                            </p>
                            <p className="mt-4 text-sm leading-6 text-slate-300">{lastPrediction.result.careerGrowth}</p>
                            <div className="mt-6 grid gap-4 md:grid-cols-2">
                                <div className="rounded-[1.5rem] border border-white/10 bg-slate-900/60 p-5">
                                    <p className="text-sm text-slate-400">Suggested Skills</p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {(lastPrediction.result.suggestedSkills || []).map((skill) => (
                                            <span className="pill" key={skill}>{skill}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className="rounded-[1.5rem] border border-white/10 bg-slate-900/60 p-5">
                                    <p className="text-sm text-slate-400">Career Guidance</p>
                                    <p className="mt-3 text-sm leading-6 text-slate-300">{lastPrediction.result.careerGuidance}</p>
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <h2 className="mt-3 text-2xl font-semibold text-white">No prediction yet</h2>
                            <p className="mt-3 text-sm leading-6 text-slate-300">
                                Start by filling the student details form manually and generate your first AI-based recommendation.
                            </p>
                        </>
                    )}
                </article>

                <article className="glass-card">
                    <p className="eyebrow">Learning Roadmap</p>
                    {lastPrediction ? (
                        <div className="mt-4 space-y-3">
                            {(lastPrediction.result.roadmap || []).map((step, index) => (
                                <div className="rounded-[1.5rem] border border-white/10 bg-slate-900/60 p-4" key={step}>
                                    <p className="text-sm font-semibold text-cyan-200">Step {index + 1}</p>
                                    <p className="mt-2 text-sm leading-6 text-slate-300">{step}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="mt-4 text-sm leading-6 text-slate-300">Roadmap suggestions will appear after prediction.</p>
                    )}
                </article>
            </section>

            <section className="glass-card">
                <p className="eyebrow">Prediction History</p>
                <h2 className="mt-3 text-3xl font-semibold text-white">Recent results</h2>
                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {predictionHistory.length ? (
                        predictionHistory.map((entry) => (
                            <div className="rounded-[1.5rem] border border-white/10 bg-slate-900/60 p-5" key={entry.id}>
                                <p className="text-sm text-slate-400">{entry.createdAt}</p>
                                <h3 className="mt-2 text-xl font-semibold text-white">{entry.result.career}</h3>
                                <p className="mt-2 text-sm text-slate-300">
                                    Confidence: {Math.round((entry.result.confidence || 0) * 100)}%
                                </p>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-slate-300">Prediction history will appear here.</p>
                    )}
                </div>
            </section>
        </main>
    );
}

export default DashboardPage;
