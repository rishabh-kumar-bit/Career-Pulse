import { motion } from "framer-motion";

function FeatureCard({ title, description, accent }) {
    return (
        <motion.article
            className="glass-card group overflow-hidden"
            initial={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.45 }}
            viewport={{ once: true }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -6 }}
        >
            <div className={`mb-5 h-12 w-12 rounded-2xl ${accent}`} />
            <h3 className="text-xl font-semibold text-white">{title}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-300">{description}</p>
        </motion.article>
    );
}

export default FeatureCard;
