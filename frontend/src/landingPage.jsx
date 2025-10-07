import React, { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { BrainCircuit } from "lucide-react";

export default function LandingPage() {
  const navigate = useNavigate();
  const pageRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(
      pageRef.current,
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }
    );
  }, []);

  const handleNavigate = (path) => {
    gsap.to(pageRef.current, {
      opacity: 0,
      y: -40,
      duration: 0.6,
      ease: "power3.inOut",
      onComplete: () => navigate(path),
    });
  };

  return (
    <div
      ref={pageRef}
      className="h-screen w-screen bg-gradient-to-br from-slate-900 to-slate-950 text-white flex flex-col justify-center p-8 overflow-hidden"
    >
      {/* Top Section */}
      <div className="flex flex-col items-center justify-center flex-1 text-center max-w-3xl mx-auto">
        <div className="w-20 h-20 mb-6 bg-slate-900/50 backdrop-blur-lg border border-blue-900 rounded-2xl flex items-center justify-center">
          <BrainCircuit className="text-blue-500" size={40} />
        </div>

        <h1 className="text-5xl md:text-6xl font-bold mb-4 text-white">
          AI Code Reviewer
        </h1>

        <p className="text-gray-400 mb-8 max-w-2xl text-lg">
          Get instant, intelligent code reviews for Python, Java, C++, and C.
          Improve your coding skills with AI-powered analysis and suggestions.
        </p>

        <div className="flex gap-4 justify-center">
          <button
            onClick={() => handleNavigate("/editor")}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Start Reviewing Code
          </button>

          <button
            onClick={() => handleNavigate("/sign-in")}
            className="px-6 py-3 bg-white/5 border border-white/20 rounded-lg font-semibold hover:bg-white/10 transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>

      {/* Features Section */}
      <div className="w-full max-w-5xl mx-auto mt-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/50 backdrop-blur-lg border border-blue-900 p-6 rounded-xl text-center">
            <h3 className="text-lg font-bold mb-2 text-white">Multi-Language Support</h3>
            <p className="text-gray-400 text-sm">
              Support for Python, Java, C++, and C with language-specific analysis.
            </p>
          </div>
          <div className="bg-slate-900/50 backdrop-blur-lg border border-blue-900 p-6 rounded-xl text-center">
            <h3 className="text-lg font-bold mb-2 text-white">Instant Analysis</h3>
            <p className="text-gray-400 text-sm">
              Get comprehensive code reviews, quality ratings, and improvement suggestions.
            </p>
          </div>
          <div className="bg-slate-900/50 backdrop-blur-lg border border-blue-900 p-6 rounded-xl text-center">
            <h3 className="text-lg font-bold mb-2 text-white">Review History</h3>
            <p className="text-gray-400 text-sm">
              Track your coding progress with a saved history of all your past reviews.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}