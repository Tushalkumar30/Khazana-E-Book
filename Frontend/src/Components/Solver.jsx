import React, { useState } from "react";
import axios from "axios";

import { Link } from "react-router-dom";


const Solver = () => {
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSolve = async () => {
        if (!question) return alert("Please type a doubt!");
        setLoading(true);
        try {
            const { data } = await axios.post("http://localhost:6001/api/ai/solver", { question });
            setAnswer(data.answer);
        } catch (error) {
            if (error.response?.status === 429) {
                setAnswer("⚠️ Too many requests. Please wait a moment and try again.");
            } else {
                setAnswer("Sorry, I couldn't solve that. Try again later.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='max-w-screen-2xl mx-auto px-2 md:px-20'>
            <div className='mt-2 items-center justify-center text-center'>
                <Link to="/">
                    <button className={`btn btn-neutral join-item bg-pink-600 hover:bg-pink-700 mt-6  `} >
                        Back
                    </button>
                </Link>

                <div className="min-h-screen flex flex-col items-center justify-center bg-base-100 p-4">
                    <div className="card w-full max-w-2xl bg-base-100 shadow-2xl border dark:border-slate-700">
                        <div className="card-body">
                            <h2 className="card-title text-2xl font-bold flex gap-2">
                                AI Doubt Solver <div className="badge badge-secondary">Beta</div>
                            </h2>
                            <textarea
                                className="textarea textarea-bordered h-32 focus:ring-2 focus:ring-pink-500 outline-none"
                                placeholder="Ask your academic doubt here..."
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                            ></textarea>

                            <button
                                onClick={handleSolve}
                                disabled={loading}
                                className="btn btn-outline border-pink-500 text-pink-500 hover:bg-pink-500 hover:text-white mt-4"
                            >
                                {loading ? <span className="loading loading-spinner"></span> : "Solve My Doubt"}
                            </button>

                            {answer && (
                                <div className="mt-6 p-4 bg-base-200 rounded-lg border-l-4 border-pink-500">
                                    <h3 className="font-bold mb-2">AI Answer:</h3>
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{answer}</p>
                                </div>
                            )}

                            <button
                                onClick={() => { setQuestion(""); setAnswer(""); }}
                                className="btn btn-ghost btn-sm mt-2"
                            >
                                Clear Chat
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

                export default Solver;