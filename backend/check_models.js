require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// This script will use the GEMINI_API_KEY from your .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
  console.log("--- Asking Google for a list of available AI models... ---");
  try {
    const result = await genAI.listModels();
    
    console.log("--- SUCCESS! Here are the models your API key can use: ---");
    for await (const m of result) {
      if (m.supportedGenerationMethods.includes("generateContent")) {
         console.log("* Model Name:", m.name, "(Supports generateContent)");
      }
    }
    console.log("\n--- Please use one of the model names listed above in your reviewController.js file. ---");

  } catch(error) {
    console.error("--- ERROR ---");
    console.error("Could not fetch the list of models. This might be an issue with your API key or billing settings in your Google Cloud project.");
    console.error(error.message);
  }
}

listModels();
