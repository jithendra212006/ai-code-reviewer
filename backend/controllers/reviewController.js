const { getAuth } = require("@clerk/express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const Review = require("../models/Review");
const User = require("../models/User");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });


const getInternalUserId = async (clerkId) => {
  const user = await User.findOne({ clerkId });
  return user ? user._id : null;
};

exports.reviewCode = async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const { code, language } = req.body;

    if (!userId) return res.status(401).json({ message: "Not authorized." });
    if (!code || !language) return res.status(400).json({ message: "code and language are required." });

    const internalUserId = await getInternalUserId(userId);
    if (!internalUserId) return res.status(404).json({ message: "User not found in database." });

  
    const prompt = `
You are an expert software developer and code reviewer. Review the following ${language} code thoroughly and return a valid, well-formed JSON object ONLY. Do NOT include markdown, code fences, or any extra text — only pure JSON.

JSON structure (keys must match exactly):
{
  "qualityRating": "Excellent | Good | Fair | Poor",
  "suggestions": "...",
  "codeExplanation": "...",
  "potentialBugs": "...",
  "syntaxErrors": "...",
  "fixes": "...",
  "timeComplexity": "Big-O notation and short explanation"
}

Now review this code:
${"```" + language}
${code}
${"```"}
`;

    const result = await model.generateContent(prompt);

    // --- Safely extract text output from possible shapes of the Gemini response ---
    let responseText = "";
    try {
      if (result && result.response && typeof result.response.text === "function") {
        responseText = result.response.text();
      } else if (result && typeof result.response === "string") {
        responseText = result.response;
      } else if (typeof result === "string") {
        responseText = result;
      } else if (result && result.output && Array.isArray(result.output)) {
        // try common alternative shapes
        responseText = result.output.map((o) => (o.content && o.content[0] && o.content[0].text) || "").join("\n");
      } else {
        responseText = JSON.stringify(result);
      }
    } catch (e) {
      responseText = String(result || "");
    }

    // --- Cleanup common wrappers (code fences, leading/trailing text) ---
    // remove ```lang or ```json, but keep the inner content
    responseText = responseText.replace(/```[a-zA-Z0-9_-]*\n?/g, "").replace(/```/g, "");

    // Trim anything before the first JSON-like char { or [
    const firstBrace = responseText.indexOf("{");
    const firstBracket = responseText.indexOf("[");
    let firstIndex = -1;
    if (firstBrace === -1) firstIndex = firstBracket;
    else if (firstBracket === -1) firstIndex = firstBrace;
    else firstIndex = Math.min(firstBrace, firstBracket);

    if (firstIndex > 0) responseText = responseText.slice(firstIndex);

    // Trim anything after the last } or ]
    const lastBrace = responseText.lastIndexOf("}");
    const lastBracket = responseText.lastIndexOf("]");
    const lastIndex = Math.max(lastBrace, lastBracket);
    if (lastIndex !== -1 && lastIndex < responseText.length - 1) {
      responseText = responseText.slice(0, lastIndex + 1);
    }

    // Now try multiple parsing strategies, but never throw to the outer try
    let jsonResponse = null;
    let parseError = null;

    const tryParse = (text) => {
      try {
        return { ok: true, value: JSON.parse(text) };
      } catch (err) {
        return { ok: false, err };
      }
    };

    // 1) direct parse
    let p = tryParse(responseText);
    if (p.ok) {
      jsonResponse = p.value;
    } else {
      // 2) remove trailing commas like `,}` and `,]`
      const noTrailingCommas = responseText.replace(/,\s*([}\]])/g, "$1");
      p = tryParse(noTrailingCommas);
      if (p.ok) {
        jsonResponse = p.value;
      } else {
        // 3) try to extract the first {...} or [...] substring and parse that
        const objMatch = responseText.match(/\{[\s\S]*\}/);
        const arrMatch = responseText.match(/\[[\s\S]*\]/);
        if (objMatch) {
          p = tryParse(objMatch[0]);
          if (p.ok) jsonResponse = p.value;
        }
        if (!jsonResponse && arrMatch) {
          p = tryParse(arrMatch[0]);
          if (p.ok) jsonResponse = p.value;
        }
        // record parse error if still failing
        if (!jsonResponse) parseError = p.err || new Error("Unable to parse JSON response from Gemini.");
      }
    }

    // If parsing still failed, create a safe fallback object so your app never crashes
    if (!jsonResponse) {
      jsonResponse = {
        qualityRating: "Unknown",
        suggestions: "Could not reliably parse AI output. See `_rawResponse` for full content.",
        codeExplanation: "Could not reliably parse AI output. See `_rawResponse` for full content.",
        potentialBugs: "Could not reliably parse AI output.",
        syntaxErrors: "Could not reliably parse AI output.",
        fixes: "Could not reliably parse AI output.",
        timeComplexity: "Could not reliably parse AI output.",
        _rawResponse: responseText,
        _parseError: parseError ? (parseError.message || String(parseError)) : "Unknown parse error",
      };
    }

    // Save to DB
    const newReview = new Review({
      user: internalUserId,
      language,
      code,
      result: jsonResponse,
      rawResponse: responseText, // extra top-level raw copy (schema supports this)
    });
    await newReview.save();

    res.status(200).json(jsonResponse);
  } catch (error) {
    console.error("--- FULL GEMINI API ERROR ---");
    console.error(error);
    console.error("-----------------------------");
    res.status(500).json({
      message:
        "Failed to get review from Gemini AI. Please check API key, billing, and server logs.",
    });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) return res.status(401).json({ message: "Not authorized." });
    const internalUserId = await getInternalUserId(userId);
    if (!internalUserId) return res.status(404).json({ message: "User not found." });
    const reviews = await Review.find({ user: internalUserId }).sort({ createdAt: -1 });
    res.status(200).json(reviews);
  } catch (error) {
    console.error("Error fetching history:", error);
    res.status(500).json({ message: "Failed to fetch review history." });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) return res.status(401).json({ message: "Not authorized." });
    const internalUserId = await getInternalUserId(userId);
    if (!internalUserId) return res.status(404).json({ message: "User not found." });
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found." });
    if (review.user.toString() !== internalUserId.toString()) {
      return res.status(403).json({ message: "User not authorized to delete this review." });
    }
    await review.deleteOne();
    res.status(200).json({ message: "Review removed." });
  } catch (error) {
    console.error("Error deleting review:", error);
    res.status(500).json({ message: "Server error." });
  }
};

exports.clearAllHistory = async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) return res.status(401).json({ message: "Not authorized." });
    const internalUserId = await getInternalUserId(userId);
    if (!internalUserId) return res.status(404).json({ message: "User not found." });
    await Review.deleteMany({ user: internalUserId });
    res.status(200).json({ message: "All reviews cleared." });
  } catch (error) {
    console.error("Error clearing history:", error);
    res.status(500).json({ message: "Server error." });
  }
};
