import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, Trash2, ArrowLeft, Star } from "lucide-react";
import gsap from "gsap";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";

export default function History() {
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const [reviews, setReviews] = useState([]);
  const { getToken } = useAuth();

  useEffect(() => {
    gsap.fromTo(
      pageRef.current,
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }
    );

    const fetchHistory = async () => {
      try {
        const token = await getToken();
        
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/review/history`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setReviews(res.data);
      } catch (error) {
        console.error("Could not fetch history", error);
      }
    };

    fetchHistory();
  }, [getToken]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      const token = await getToken();
      // ✅ CHANGED: Using the VITE_API_URL environment variable
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/review/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReviews(reviews.filter((r) => r._id !== id));
    } catch (error) {
      console.error("Failed to delete review", error);
      alert("Could not delete review.");
    }
  };

  const handleClearAll = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete ALL your reviews? This cannot be undone."
      )
    )
      return;
    try {
      const token = await getToken();
      // ✅ CHANGED: Using the VITE_API_URL environment variable
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/review/clear/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReviews([]);
    } catch (error) {
      console.error("Failed to clear history", error);
      alert("Could not clear history.");
    }
  };

  return (
    <div
      ref={pageRef}
      className="min-h-screen w-screen bg-gradient-to-br from-slate-900 to-slate-950 text-white p-8"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate("/editor")}
          className="flex items-center gap-2 text-gray-300 hover:text-white transition"
        >
          <ArrowLeft size={20} />
          Back to Reviewer
        </button>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Clock size={22} className="text-blue-400" />
          Code Review History
        </h1>
        <button
          onClick={handleClearAll}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 transition"
        >
          <Trash2 size={18} />
          Clear All
        </button>
      </div>

      {/* Reviews */}
      <p className="mb-4 text-gray-400">
        {reviews.length} review{reviews.length !== 1 && "s"} in your history
      </p>
      <div className="space-y-4">
        {reviews.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500">
              No reviews yet. Go to the Editor to add one.
            </p>
          </div>
        )}
        {reviews.map((review) => (
          <div
            key={review._id}
            className="bg-slate-900/50 backdrop-blur-lg border border-blue-900 p-5 rounded-xl"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold flex items-center gap-2 text-white">
                <span className="text-blue-400">⚡</span>
                {review.language.toUpperCase()} Code Review
              </h3>
              <div className="flex items-center gap-3">
                <span className="text-xs bg-slate-700 px-3 py-1 rounded-full">
                  {review.language}
                </span>
                <Trash2
                  size={18}
                  className="text-gray-400 hover:text-red-500 cursor-pointer"
                  onClick={() => handleDelete(review._id)}
                />
              </div>
            </div>
            <div className="text-sm text-gray-400 flex items-center gap-2 mb-2">
              <Clock size={14} />
              {new Date(review.createdAt).toLocaleString()}
            </div>
            <pre className="bg-black/40 p-3 rounded-lg text-sm overflow-x-auto mb-3">
              {review.code}
            </pre>

            <div className="space-y-2 border-t border-blue-900/50 pt-3 text-sm text-gray-300">
              <h4 className="font-semibold text-base text-white mb-2">AI Analysis:</h4>
              <p className="flex items-center gap-2 font-medium">
                <Star size={16} className="text-blue-400" /> 
                <strong>Rating:</strong> {review.result.qualityRating}
              </p>
              <p className="line-clamp-2"> 
                <strong>Explanation:</strong> {review.result.codeExplanation}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
