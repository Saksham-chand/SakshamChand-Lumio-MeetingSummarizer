import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import OpenAI from "openai";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Initialize OpenAI client
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Test route
app.get("/", (req, res) => {
  console.log("GET / hit");
  res.send("✅ Backend is alive!");
});

// Route: AI Summarization (dummy for now)
app.post("/summarize", async (req, res) => {
  console.log("POST /summarize hit, body:", req.body);

  try {
    const { transcript, prompt } = req.body;

    // Call OpenAI API
    const response = await client.responses.create({
      model: "gpt-4.1-mini", // or any model you want
      input: `${prompt}\n\n${transcript}`
    });

    // Extract text from response
    const summaryText = response.output[0].content[0].text;

    console.log("Generated summary:", summaryText);

    res.json({ summary: summaryText });
  } catch (error) {
    console.error("Error generating summary:", error);
    res.status(500).json({ error: "Something went wrong generating the summary." });
  }
});


// Route: Send Email
app.post("/send-email", async (req, res) => {
  console.log("POST /send-email hit, body:", req.body);

  try {
    const { to, subject, text } = req.body;
    let transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
    });

    res.json({ success: true });
  } catch (err) {
    console.error("Email error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));

