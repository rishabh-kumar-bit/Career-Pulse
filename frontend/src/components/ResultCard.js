function formatScore(score) {
    return `${Math.round((score || 0) * 100)}%`;
}

function ResultCard({ result }) {
    if (!result) {
        return (
            <aside className="glass-card h-fit">
                <p className="eyebrow">AI Output</p>
                <h2 className="mt-3 text-2xl font-semibold text-white">Prediction appears here</h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">
                    Enter the student profile manually and submit it to get the predicted career path, growth summary, roadmap, and recommended skills.
                </p>
            </aside>
        );
    }

    return (
        <aside className="glass-card h-fit space-y-6">
            <div>
                <p className="eyebrow">Prediction Result</p>
                <h2 className="mt-3 text-3xl font-semibold text-white">{result.career}</h2>
                <p className="mt-2 text-sm text-cyan-200">Confidence: {formatScore(result.confidence)}</p>
            </div>

            <div className="rounded-[1.5rem] border border-cyan-300/20 bg-cyan-300/5 p-5">
                <p className="text-sm font-medium text-slate-100">Career Growth Summary</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{result.careerGrowth}</p>
            </div>

            <div>
                <p className="text-sm font-medium text-slate-100">Top Recommendations</p>
                <div className="mt-3 space-y-3">
                    {(result.topRecommendations || []).map((item) => (
                        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4" key={item.career}>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-slate-100">{item.career}</span>
                                <span className="text-sm text-slate-300">{formatScore(item.score)}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div>
                <p className="text-sm font-medium text-slate-100">Suggested Skills</p>
                <div className="mt-3 flex flex-wrap gap-2">
                    {(result.suggestedSkills || []).map((skill) => (
                        <span className="pill" key={skill}>{skill}</span>
                    ))}
                </div>
            </div>
        </aside>
    );
}

export default ResultCard;
