const express = require('express');
const router = express.Router();

router.post('/solver', async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Question is required." });
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPEN_ROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "arcee-ai/trinity-large-preview:free",
        messages: [
          {
            role: "system",
            content: "You are an expert academic doubt solver. Provide clear, concise, and helpful answers. Answer should not exceed four lines. If the question is unclear, ask for clarification. Always be polite and encouraging."
          },
          {
            role: "user",
            content: question
          }
        ],
        max_tokens: 1024,
      })
    });

    if (!response.ok) {
      const errData = await response.json();
      console.error("OpenRouter error:", errData);
      if (response.status === 429) {
        return res.status(429).json({ error: "Too many requests. Please wait and try again." });
      }
      return res.status(500).json({ error: "AI service error. Please try again." });
    }

    const data = await response.json();
    const text = data.choices[0]?.message?.content || "No answer generated.";
    res.json({ answer: text });

  } catch (error) {
    console.error("Error solving doubt:", error);
    res.status(500).json({ error: "Failed to solve doubt. Please try again later." });
  }
});

module.exports = router;