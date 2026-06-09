function BrandLogo({ size = "default", className = "" }) {
    const sizeClasses = {
        nav: "text-2xl md:text-3xl",
        default: "text-4xl md:text-5xl",
        hero: "text-4xl sm:text-5xl md:text-6xl",
    };

    return (
        <span
            className={`brand-title inline-block font-bold leading-tight tracking-tight ${sizeClasses[size] || sizeClasses.default} ${className}`}
        >
            CareerPulse
        </span>
    );
}

export default BrandLogo;
