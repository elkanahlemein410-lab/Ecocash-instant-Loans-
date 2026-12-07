
import express from "express";
import cors from "cors";

const app = express();

app.use(cors({
  origin: process.env.ALLOWED_ORIGIN
}));

app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  res.send("Telegram Survey Backend is running.");
});

app.post("/submit-survey", async (req, res) => {
  try {
    const { answers } = req.body;

    if (!answers || typeof answers !== "object" ||
        Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Invalid survey data"
      });
    }

    const message = [
      "📋 NEW SURVEY SUBMISSION",
      "",
      ...Object.entries(answers).map(
        ([key, value]) => `${key}: ${String(value).slice(0, 1000)}`
      )
    ].join("\n");

    const response = await fetch(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: message
        })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.ok) {
      console.error("Telegram error:", result);
      return res.status(502).json({
        success: false,
        message: "Telegram delivery failed"
      });
    }

    res.json({
      success: true,
      message: "Survey submitted successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

const PORT = process.env.PORT || 10000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
