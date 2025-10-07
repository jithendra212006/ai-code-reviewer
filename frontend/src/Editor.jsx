import React, { useState, useEffect, useRef } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import {
  Trash2,
  History,
  ShieldAlert,
  WandSparkles,
  ScanLine,
  Star,
  FileText,
  Wrench,
  Brain,
} from "lucide-react"; // 🧠 Added Brain icon for Time Complexity
import HeaderSwitcher from "./components/HeaderSwitcher";
import { useTheme } from "./ThemeContext";
import gsap from "gsap";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";

const languageExtensions = {
  python: python(),
  c: cpp(),
  cpp: cpp(),
  java: java(),
};

const defaultCode = {
  python: `# Paste your PYTHON code here...`,
  c: `// Paste your C code here...`,
  cpp: `// Paste your C++ code here...`,
  java: `// Paste your JAVA code here...`,
};

const Loader = () => (
  <svg
    className="animate-spin h-6 w-6 text-blue-400"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    ></circle>
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    ></path>
  </svg>
);

function Editor() {
  const { dark } = useTheme();
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(defaultCode["python"]);
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const [reviewResult, setReviewResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { getToken } = useAuth();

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

  useEffect(() => {
    setCode(defaultCode[language]);
    setReviewResult(null);
  }, [language]);

  const panelTheme =
    "bg-slate-900/50 backdrop-blur-lg border border-blue-900 text-white";

  const handleReview = async () => {
    if (code.trim() === "" || code === defaultCode[language]) {
      return alert("Please paste some code to review.");
    }
    setIsLoading(true);
    setReviewResult(null);
    try {
      const token = await getToken();

      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/review`,
        { code, language },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setReviewResult(res.data);
    } catch (error) {
      console.error("Review failed:", error);
      alert(
        error.response?.data?.message || "Failed to get review. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      ref={pageRef}
      className="w-screen min-h-screen bg-gradient-to-br from-slate-900 to-slate-950 text-white p-8 flex flex-col"
    >
      <div className="flex items-center justify-between mb-6">
        <HeaderSwitcher language={language} setLanguage={setLanguage} />
        <div className="flex items-center gap-3 ml-4">
          <button
            onClick={() => handleNavigate("/history")}
            className="flex items-center gap-2 px-4 py-2 rounded-3xl mt-[-29px] bg-black/30 hover:bg-black/50 transition"
          >
            <History size={18} />
            <span>History</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1">
        {/* --- Left Panel (Code Editor) --- */}
        <div
          className={`flex-1 rounded-[32px] p-4 shadow-xl flex flex-col ${panelTheme}`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <div className="text-sm font-medium opacity-80">
                # {language.toUpperCase()} Code
              </div>
            </div>
            <div className="flex gap-3">
              <div
                className="p-3 rounded-full bg-white/10 cursor-pointer hover:bg-white/20 transition"
                onClick={() => setCode(defaultCode[language])}
              >
                <Trash2 size={16} />
              </div>
            </div>
          </div>
          <div className="flex-grow border border-blue-900/50 rounded-[20px] overflow-hidden mb-4">
            <CodeMirror
              value={code}
              height="100%"
              extensions={[languageExtensions[language]]}
              theme={dark ? "dark" : "light"}
              onChange={(val) => setCode(val)}
              style={{ height: "100%" }}
            />
          </div>
        </div>

        {/* --- Right Panel (AI Suggestions) --- */}
        <div
          className={`flex-1 rounded-[32px] p-4 shadow-xl flex flex-col ${panelTheme}`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="bg-blue-500/10 p-1 rounded border border-blue-500/20">
                🤖
              </div>
              <div>
                <div className="text-sm font-semibold">CODEXA Analysis</div>
                <div className="text-xs text-gray-400">Powered by Gemini AI</div>
              </div>
            </div>
            <button
              onClick={handleReview}
              disabled={isLoading}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-500 disabled:opacity-50"
            >
              {isLoading ? "Reviewing..." : "Review Code"}
            </button>
          </div>

          <div className="flex-grow flex flex-col text-left overflow-y-auto p-2">
            {isLoading && (
              <div className="flex-grow flex flex-col gap-4 items-center justify-center text-center">
                <Loader />
                <p className="text-blue-400 animate-pulse">
                  Analyzing your code...
                </p>
              </div>
            )}

            {!isLoading && !reviewResult && (
              <div className="flex-grow flex flex-col items-center justify-center text-center text-gray-400">
                <ScanLine size={48} className="mb-4 opacity-30" />
                <h3 className="text-lg font-semibold text-gray-200 mb-1">
                  Ready to Review
                </h3>
                <p className="text-sm">
                  Paste your code and click 'Review Code' to get AI-powered
                  insights.
                </p>
              </div>
            )}

            {/* --- AI Review Results --- */}
            {reviewResult && (
              <div className="space-y-5 animate-fade-in">
                <div>
                  <h4 className="flex items-center gap-2 font-bold text-blue-400">
                    <Star size={18} /> Quality Rating
                  </h4>
                  <p className="text-lg bg-black/30 p-3 rounded-md border border-white/10 font-semibold">
                    {reviewResult.qualityRating}
                  </p>
                </div>

                <div>
                  <h4 className="flex items-center gap-2 font-bold text-green-400">
                    <FileText size={18} /> Code Explanation
                  </h4>
                  <p className="text-sm bg-black/30 p-3 rounded-md border border-white/10 whitespace-pre-wrap">
                    {reviewResult.codeExplanation}
                  </p>
                </div>

                <div>
                  <h4 className="flex items-center gap-2 font-bold text-yellow-400">
                    <WandSparkles size={18} /> Suggestions for Improvement
                  </h4>
                  <p className="text-sm bg-black/30 p-3 rounded-md border border-white/10 whitespace-pre-wrap">
                    {reviewResult.suggestions}
                  </p>
                </div>

                <div>
                  <h4 className="flex items-center gap-2 font-bold text-red-400">
                    <ShieldAlert size={18} /> Syntax & Bugs
                  </h4>
                  <p className="text-sm bg-black/30 p-3 rounded-md border border-white/10 whitespace-pre-wrap">
                    <strong>Potential Bugs:</strong>{" "}
                    {reviewResult.potentialBugs}
                    <br />
                    <strong>Syntax Errors:</strong>{" "}
                    {reviewResult.syntaxErrors}
                  </p>
                </div>

                <div>
                  <h4 className="flex items-center gap-2 font-bold text-cyan-400">
                    <Wrench size={18} /> Recommended Fixes
                  </h4>
                  <p className="text-sm bg-black/30 p-3 rounded-md border border-white/10 whitespace-pre-wrap font-mono">
                    {reviewResult.fixes}
                  </p>
                </div>

                {/* 🧠 NEW SECTION: Time Complexity */}
                {reviewResult.timeComplexity && (
                  <div>
                    <h4 className="flex items-center gap-2 font-bold text-purple-400">
                      <Brain size={18} /> Time Complexity Analysis
                    </h4>
                    <p className="text-sm bg-black/30 p-3 rounded-md border border-white/10 whitespace-pre-wrap font-mono">
                      {reviewResult.timeComplexity}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Editor;
