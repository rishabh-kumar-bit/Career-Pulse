function FileUploadField({ id, label, accept = ".pdf,.jpg,.jpeg,.png", file, onChange, required = true }) {
    return (
        <label className="field-label" htmlFor={id}>
            {label}
            <input
                accept={accept}
                className="field-input cursor-pointer file:mr-3 file:rounded-full file:border-0 file:bg-cyan-400 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-950"
                id={id}
                name={id}
                onChange={onChange}
                required={required}
                type="file"
            />
            {file ? (
                <span className="text-xs text-cyan-200">{file.name}</span>
            ) : (
                <span className="text-xs text-slate-500">PDF or image (max 5MB)</span>
            )}
        </label>
    );
}

export default FileUploadField;
