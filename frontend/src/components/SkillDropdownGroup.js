import { SKILL_FIELDS, SKILL_LEVELS } from "../constants/skills";

function SkillDropdownGroup({ values, onChange, columns = 2 }) {
    return (
        <div className={`grid gap-4 ${columns === 1 ? "" : "md:grid-cols-2"}`}>
            {SKILL_FIELDS.map((field) => (
                <label className="field-label" key={field.name}>
                    {field.label}
                    <select
                        className="field-input"
                        name={field.name}
                        onChange={onChange}
                        required
                        value={values[field.name] || ""}
                    >
                        <option value="">Select level</option>
                        {SKILL_LEVELS.map((level) => (
                            <option key={level.value} value={level.value}>
                                {level.label}
                            </option>
                        ))}
                    </select>
                </label>
            ))}
        </div>
    );
}

export default SkillDropdownGroup;
