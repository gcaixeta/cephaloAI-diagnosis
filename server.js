import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

dotenv.config();
const ai = new GoogleGenAI({});

const buildPrompt = (angles) => {
  return `
  Generate a cephalometric pre-diagnosis based on these angles: ${JSON.stringify(angles)}

  Respond **only in JSON** with the following format:
  {
    "diagnosis": "Pre-diagnosis summary",
    "recommendations": ["Suggestion 1", "Suggestion 2", "Suggestion 3", "Suggestion 4"]
  }
  `;
};

const app = express();
app.use(express.json());
app.use(cors());

app.post("/diagnosis", async (req, res) => {
  try {
    const angles = req.body;
    console.log("Angles received:", JSON.stringify(angles, null, 2));

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: buildPrompt(angles),
    });



    // Extract text from the model response
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error("The AI returned no text in the response.");
    }

    const cleanText = text.replace(/```json|```/g, "").trim();

    console.log("Raw AI response:", text);

    // Parse the JSON returned by the AI
    let parsed;
    try {
      parsed = JSON.parse(cleanText);
    } catch (err) {
      console.error("Parse error.");
    }

    return res.json({
      diagnosis: parsed.diagnosis,
      recommendations: parsed.recommendations,
    });

  } catch (err) {
    console.error("Error generating diagnosis:", err);
    res.status(500).json({ error: "Error generating diagnosis" });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
