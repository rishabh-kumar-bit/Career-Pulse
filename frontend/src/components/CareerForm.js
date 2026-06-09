import React, { useState } from 'react';
import axios from 'axios';

function CareerForm() {

    const [formData, setFormData] = useState({
        Math: '',
        Java: '',
        Python: '',
        AI_Interest: '',
        Communication: ''
    });

    const [result, setResult] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: Number(e.target.value)
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const response = await axios.post(
            'http://127.0.0.1:5000/predict',
            formData
        );

        setResult(response.data.career);
    };

    return (
        <div>
            <h1 className="brand-title text-5xl font-bold">CareerPulse</h1>

            <form onSubmit={handleSubmit}>

                <input
                    type="number"
                    name="Math"
                    placeholder="Math Marks"
                    onChange={handleChange}
                />

                <input
                    type="number"
                    name="Java"
                    placeholder="Java Skill (0/1)"
                    onChange={handleChange}
                />

                <input
                    type="number"
                    name="Python"
                    placeholder="Python Skill (0/1)"
                    onChange={handleChange}
                />

                <input
                    type="number"
                    name="AI_Interest"
                    placeholder="AI Interest (1-3)"
                    onChange={handleChange}
                />

                <input
                    type="number"
                    name="Communication"
                    placeholder="Communication (1-3)"
                    onChange={handleChange}
                />

                <button type="submit">
                    Predict Career
                </button>

            </form>

            <h2>{result}</h2>
        </div>
    );
}

export default CareerForm;