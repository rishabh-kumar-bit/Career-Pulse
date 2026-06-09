import BrandLogo from "./BrandLogo";

function ProjectIntro({ logoSize = "default" }) {
    return (
        <div className="space-y-4">
            <BrandLogo size={logoSize} />
            <p className="max-w-md text-sm leading-relaxed text-slate-300 md:text-base">
                CareerPulse uses AI and machine learning to analyze your academics, skills, and interests —
                then recommends the best career path, skill gaps, and growth roadmap for students.
            </p>
            <ul className="flex flex-wrap gap-2 text-xs text-slate-400">
                <li className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Career Prediction</li>
                <li className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Skill Analysis</li>
                <li className="rounded-full border border-white/10 bg-white/5 px-3 py-1">Dashboard Analytics</li>
            </ul>
        </div>
    );
}

export default ProjectIntro;
