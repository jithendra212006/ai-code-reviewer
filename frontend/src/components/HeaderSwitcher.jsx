import React, { useState, useEffect, useRef } from "react";
import { Sun, Moon, Code, Zap, Cpu, FileCode2, BrainCircuit } from "lucide-react"; // Make sure your chosen icon is imported
import { useTheme } from "../ThemeContext";
import { gsap } from "gsap";
import { UserButton } from "@clerk/clerk-react";

const tabs = [
  { key: "python", label: "Python", icon: <Code size={16} /> },
  { key: "java", label: "Java", icon: <Cpu size={16} /> },
  { key: "cpp", label: "C++", icon: <Zap size={16} /> },
  { key: "c", label: "C", icon: <FileCode2 size={16} /> },
];

const quotes = [
  "Code is like humor. When you have to explain it, it’s bad.",
  "Fix the cause, not the symptom.",
  "Simplicity is the soul of efficiency.",
  "Experience is the name everyone gives to their mistakes.",
  "Make it work, make it right, make it fast.",
];

export default function HeaderSwitcher({ language, setLanguage }) {
  const { dark, setDark } = useTheme();
  const [quoteIndex, setQuoteIndex] = useState(0);
  const quoteRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      gsap.fromTo(
        quoteRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }
      );
      setQuoteIndex((prev) => (prev + 1) % quotes.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
      {/* Title */}
      <div className="flex items-center gap-3">
        {/* CHANGED: Logo background and icon color */}
        <div className="bg-white/10 backdrop-blur-sm p-4 rounded-full border border-cyan-500/20">
          <BrainCircuit className="text-blue-400" size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-sky-400 text-transparent bg-clip-text">CODEXA</h1>
          <p className="text-sm opacity-80">
            Professional code analysis with AI insights
          </p>
        </div>
      </div>

      {/* Middle Section - Tab Switcher + Quotes */}
      <div className="flex items-center gap-6 flex-shrink-0">
        {/* Tab Switcher */}
        {/* CHANGED: Tab switcher background to a glass effect */}
        <div className="relative bg-black/20 backdrop-blur-sm rounded-full px-2 py-2 flex gap-1 border border-white/10">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setLanguage(t.key)}
              // CHANGED: Active tab style and inactive text color
              className={`relative px-4 py-2 flex items-center gap-2 rounded-full text-sm font-medium transition-colors ${
                language === t.key
                  ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white" // Active state is now cyan
                  : "text-gray-200 hover:bg-white/10" // Inactive state
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Quote Box */}
        {/* CHANGED: Quote box background to a glass effect */}
        <div className="bg-black/20 backdrop-blur-sm px-5 py-3 rounded-full w-72 text-center border border-white/10">
          <div
            ref={quoteRef}
            className="text-sm italic text-gray-200 leading-snug"
          >
            {quotes[quoteIndex]}
          </div>
        </div>
      </div>

      {/* Right Section - Dark Mode Toggle + User Button */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setDark((d) => !d)}
          className="p-2 bg-white/10 backdrop-blur flex items-center rounded-full"
        >
          {dark ? (
            <Sun size={18} className="text-yellow-300" />
          ) : (
            <Moon size={18} className="text-sky-300" />
          )}
        </button>
        <UserButton afterSignOutUrl="/" />
      </div>
    </div>
  );
}