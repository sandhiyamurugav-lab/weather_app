import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini if key exists
  let ai: GoogleGenAI | null = null;
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  // Get fallback recommendations
  function getFallbackInsights(temp: number, humidity: number, windSpeed: number, description: string) {
    const isRainy = description.toLowerCase().includes("rain") || description.toLowerCase().includes("shower") || description.toLowerCase().includes("drizzle") || description.toLowerCase().includes("storm");
    const isSnowy = description.toLowerCase().includes("snow");
    
    let clothing = "Wear comfortable casual attire suitable for the day.";
    let travel = "Normal travel conditions. Safe to commute.";
    let activities = "Great day for standard indoor and outdoor activities.";
    let summary = `Enjoy the day! Current temperature is ${temp}°C.`;

    if (isRainy) {
      clothing = "Wear a waterproof jacket or raincoat. Carry a sturdy umbrella and wear water-resistant footwear.";
      travel = "Expect wet roads and potential traffic delays. Drive slower, maintain extra braking distance, and watch out for water pooling.";
      activities = "Opt for indoor activities today. Excellent time to visit museums, cafes, or read a book at home.";
      summary = "It is raining. Stay dry and drive carefully!";
    } else if (isSnowy) {
      clothing = "Dress in warm thermal layers. Wear a heavy insulated winter coat, gloves, a beanie, and slip-resistant snow boots.";
      travel = "Slippery roads and icy patches. Commute only if necessary. Use snow tires or chains, and allow plenty of extra time.";
      activities = "Enjoy winter activities like building a snowman, ice skating, or stay warm inside with hot cocoa.";
      summary = "Snowy conditions. Keep warm and avoid unnecessary travel.";
    } else if (temp >= 30) {
      clothing = "Wear lightweight, loose-fitting, and light-colored clothing made of breathable fabrics like cotton or linen. Wear sunglasses and a hat.";
      travel = "Ensure the vehicle's AC is functioning. Carry plenty of drinking water for the commute. Peak sun hours might cause engine stress.";
      activities = "Limit intense outdoor exercises during midday (11 AM to 4 PM). Great day for swimming, indoor gyms, or staying in air-conditioned spaces.";
      summary = `It's hot today (${temp}°C). Stay hydrated and seek shade!`;
    } else if (temp <= 10) {
      clothing = "Dress in layers: thermal undergarments, a warm wool sweater, and a windproof jacket or winter coat. Don't forget a scarf and gloves.";
      travel = "Cold temperatures may reduce tire pressure and battery efficiency. Check vehicle before departing.";
      activities = "Perfect for crisp, brisk walks if layered well, otherwise enjoy indoor hobbies, hot dining, or movie nights.";
      summary = `Bracingly cold today (${temp}°C). Wrap up warm!`;
    } else if (windSpeed >= 25) {
      clothing = "Wear windbreakers or tightly woven jackets to keep out the chill. Secure hats or loose accessories.";
      travel = "Strong gusts can buffet vehicles, especially on bridges and open highways. Keep a firm grip on the steering wheel.";
      activities = "Avoid wind-sensitive outdoor sports (like badminton, tennis, or cycling). Perfect day for kite-flying in safe open spaces or cozy indoor board games.";
      summary = `Windy conditions detected (${windSpeed} km/h). Hold on to your hat!`;
    } else if (humidity >= 85) {
      clothing = "Wear moisture-wicking activewear or very light cotton. Avoid heavy synthetic materials that trap heat.";
      travel = "Humid air may cause windshield fogging. Keep windshield wipers and defoggers active.";
      activities = "Expect higher perspiration. Gentle outdoor activities are fine, but keep water handy. Indoor air-conditioned workouts are highly comfortable.";
      summary = "High humidity level makes it feel muggy. Stay cool!";
    } else {
      clothing = "Comfortable light layers. A light cardigan or jacket is great for cooler mornings or evenings.";
      travel = "Excellent, clear travel conditions. Perfect for road trips, cycling, or walking commutes.";
      activities = "Superb day for hiking, picnics in the park, outdoor dining, photography, and general exploring.";
      summary = "Beautiful, temperate weather today. Perfect for being out and about!";
    }

    return { clothing, travel, activities, summary };
  }

  // API Endpoints
  app.post("/api/weather-insights", async (req, res) => {
    const { city, temp, humidity, windSpeed, description, forecastSummary } = req.body;

    if (temp === undefined || humidity === undefined || windSpeed === undefined) {
      return res.status(400).json({ error: "Missing required weather parameters." });
    }

    if (!ai) {
      // Return fallback if Gemini API is not initialized
      const fallback = getFallbackInsights(Number(temp), Number(humidity), Number(windSpeed), description || "");
      return res.json({ ...fallback, isAI: false });
    }

    try {
      const prompt = `You are a Weather Intelligence Expert. Provide tailored, smart clothing, travel, and activity recommendations based on the following current weather parameters:
City: ${city || "the requested location"}
Current Temperature: ${temp}°C
Humidity: ${humidity}%
Wind Speed: ${windSpeed} km/h
Weather Condition: ${description || "Clear/Standard"}
Upcoming Forecast: ${forecastSummary || "Stable conditions"}

Generate a highly personalized, smart response. Avoid generic statements; customize your advice directly to these metrics and mention the specific city/values naturally.

You MUST respond in valid JSON matching this schema exactly:
{
  "clothing": "detailed clothing recommendations",
  "travel": "specific travel, transit, and commute suggestions or safety alerts",
  "activities": "recommended outdoor or indoor activities suited for these specific metrics",
  "summary": "a single-sentence, highly engaging summary or daily tip tailored to this weather"
}

Make sure the output is ONLY the JSON object. Do not wrap in markdown or backticks (e.g., do not use \`\`\`json). Just return the raw JSON string.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        }
      });

      const text = response.text?.trim() || "";
      try {
        const parsed = JSON.parse(text);
        res.json({ ...parsed, isAI: true });
      } catch (parseError) {
        console.error("Failed to parse Gemini JSON:", text, parseError);
        const fallback = getFallbackInsights(Number(temp), Number(humidity), Number(windSpeed), description || "");
        res.json({ ...fallback, isAI: false });
      }
    } catch (err) {
      console.error("Gemini content generation failed:", err);
      const fallback = getFallbackInsights(Number(temp), Number(humidity), Number(windSpeed), description || "");
      res.json({ ...fallback, isAI: false });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
