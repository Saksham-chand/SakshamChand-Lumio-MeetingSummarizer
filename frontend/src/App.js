import React, { useState } from "react";
import axios from "axios";

export default function App() {
  const [transcript, setTranscript] = useState("");
  const [prompt, setPrompt] = useState("Summarize in bullet points for executives.");
  const [summary, setSummary] = useState("");
  const [emails, setEmails] = useState(""); // comma separated

  // read a .txt file and load into textarea
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setTranscript(text);
  };

  const generateSummary = async () => {
    if (!transcript.trim()) return alert("Please paste or upload a transcript.");
    try {
      const res = await axios.post("/summarize", { transcript, prompt });
      setSummary(res.data.summary || "");
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Failed to summarize. Check backend logs and OPENAI key.");
    }
  };

  const sendEmail = async () => {
    if (!summary.trim()) return alert("Nothing to send. Generate or edit a summary first.");
    const to = emails.split(",").map((s) => s.trim()).filter(Boolean);
    if (to.length === 0) return alert("Enter at least one recipient email (comma-separated).");
    try {
      await axios.post("/send-email", {
        to,
        subject: "Meeting Summary",
        text: summary,
      });
      alert("✅ Email sent!");
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Failed to send email. Check EMAIL_USER/PASS and allow app passwords.");
    }
  };

  return (
    <div style={{ padding: 16, maxWidth: 800, margin: "0 auto", fontFamily: "sans-serif" }}>
      <h2>AI Meeting Notes Summarizer</h2>

      <div style={{ marginBottom: 12 }}>
        <label>
          <b>Upload transcript (.txt): </b>
          <input type="file" accept=".txt" onChange={handleFile} />
        </label>
      </div>

      <div>
        <b>Transcript</b>
        <textarea
          rows={8}
          style={{ width: "100%", marginTop: 6 }}
          placeholder="Paste transcript here..."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <b>Instruction / Prompt</b>
        <input
          style={{ width: "100%", marginTop: 6, padding: 8 }}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder='e.g., "Highlight only action items"'
        />
      </div>

      <button style={{ marginTop: 12 }} onClick={generateSummary}>
        Generate Summary
      </button>

      <div style={{ marginTop: 20 }}>
        <b>Summary (editable)</b>
        <textarea
          rows={8}
          style={{ width: "100%", marginTop: 6 }}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Your summary will appear here. You can edit it before sending."
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <b>Recipient Emails (comma-separated)</b>
        <input
          style={{ width: "100%", marginTop: 6, padding: 8 }}
          value={emails}
          onChange={(e) => setEmails(e.target.value)}
          placeholder="user1@example.com, user2@example.com"
        />
      </div>

      <button style={{ marginTop: 12 }} onClick={sendEmail}>
        Send Email
      </button>
    </div>
  );
}
