
import { GoogleGenAI, Type } from "@google/genai";
import { ClassMetrics, Suggestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Analyze a video frame for engagement and generate interventions
export const analyzeClassroomFrame = async (
  base64Image: string,
  currentTopic: string
): Promise<{ metrics: ClassMetrics; suggestion: Suggestion | null }> => {
  try {
    const prompt = `
      You are a real-time classroom monitoring AI. 
      Analyze this image of a classroom. 
      
      1. Estimate the engagement level (0-100) for the Front, Middle, and Back rows based on body language (posture, eye contact, phone usage).
      2. If the average engagement is low (< 60) or specific rows are distracted, generate a "Micro-Intervention".
         - If the topic "${currentTopic}" seems hard, suggest a simplification or a game.
         - Otherwise, generate a quick multiple-choice Quiz question related to "${currentTopic}" to wake them up.
      
      Return JSON only.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: base64Image } },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            frontRowEngagement: { type: Type.INTEGER },
            middleRowEngagement: { type: Type.INTEGER },
            backRowEngagement: { type: Type.INTEGER },
            averageEngagement: { type: Type.INTEGER },
            intervention: {
              type: Type.OBJECT,
              properties: {
                required: { type: Type.BOOLEAN },
                type: { type: Type.STRING, enum: ["alert", "strategy", "quiz"] },
                message: { type: Type.STRING },
                quizData: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctAnswer: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    
    // Default fallback values if AI fails to parse image clearly
    const metrics: ClassMetrics = {
      timestamp: Date.now(),
      averageEngagement: result.averageEngagement ?? 50,
      frontRowAvg: result.frontRowEngagement ?? 50,
      middleRowAvg: result.middleRowEngagement ?? 50,
      backRowAvg: result.backRowEngagement ?? 50,
    };

    let suggestion: Suggestion | null = null;

    if (result.intervention?.required) {
      suggestion = {
        id: crypto.randomUUID(),
        type: result.intervention.type,
        message: result.intervention.message,
        timestamp: new Date(),
        topicContext: currentTopic,
        quiz: result.intervention.quizData,
      };
    }

    return { metrics, suggestion };
  } catch (error) {
    console.error("Error analyzing frame:", error);
    // Return neutral data on error to keep app running
    return {
      metrics: {
        timestamp: Date.now(),
        averageEngagement: 0,
        frontRowAvg: 0,
        middleRowAvg: 0,
        backRowAvg: 0,
      },
      suggestion: null,
    };
  }
};

export const generateSessionNotes = async (
  topic: string,
  metricsHistory: ClassMetrics[],
  durationMinutes: number
): Promise<string> => {
  try {
    const avgScore = metricsHistory.reduce((acc, m) => acc + m.averageEngagement, 0) / (metricsHistory.length || 1);
    
    const prompt = `
      Create a summary report and classroom notes for a teaching session.
      
      Session Details:
      - Topic: ${topic}
      - Duration: ${durationMinutes.toFixed(1)} minutes
      - Average Engagement Score: ${avgScore.toFixed(1)}/100
      
      Please generate:
      1. A professional summary of the session topic.
      2. Key takeaways that were likely covered under the topic "${topic}".
      3. An analysis of student engagement (e.g., if the score was low, mention that the topic might need review).
      4. A "Next Steps" section for the teacher.
      
      Format the output in clean Markdown.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
    });

    return response.text || "Failed to generate notes.";
  } catch (error) {
    console.error("Error generating notes:", error);
    return "Error generating session notes. Please try again.";
  }
};
