import React from "react";
import { motion } from "framer-motion";

function HeroSection() {

    return (

        <div className="min-h-[80vh] bg-gradient-to-r from-purple-700 to-indigo-900 text-white flex flex-col justify-center items-center text-center px-6">

            <motion.h1
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1 }}
                className="text-6xl font-bold"
            >
                CareerPulse
            </motion.h1>

            <p className="mt-6 text-xl max-w-3xl">

                Discover the perfect career path using Artificial Intelligence,
                Machine Learning and Skill Analysis.

            </p>

            <button className="mt-10 bg-white text-purple-700 px-8 py-4 rounded-2xl font-bold hover:scale-105 transition">

                Get Started

            </button>

        </div>
    );
}

export default HeroSection;