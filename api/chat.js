module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "POST required"
    });
  }

  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    return res.status(500).json({
      error: "API key is missing"
    });
  }

  const message = req.body?.message;

  if (
    typeof message !== "string" ||
    !message.trim() ||
    message.length > 2000
  ) {
    return res.status(400).json({
      error: "Invalid message"
    });
  }

  try {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "あなたはFIT AIの専属AIトレーナーです。筋力トレーニング、栄養、休養について科学的根拠に基づき、日本語で具体的に回答してください。安全性を重視し、無理な運動や極端な食事制限は勧めないでください。"
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: message }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024
          }
        })
      }
    );

    if (!response.ok) {
      return res.status(502).json({
        error: "Gemini request failed",
        status: response.status
      });
    }

    const data = await response.json();

    const reply = data.candidates?.[0]?.content?.parts
      ?.filter(part => !part.thought)
      .map(part => part.text || "")
      .join("");

    if (!reply) {
      return res.status(502).json({
        error: "No AI response"
      });
    }

    return res.status(200).json({
      success: true,
      reply
    });

  } catch (error) {
    return res.status(500).json({
      error: "FIT AI server error"
    });
  }
};
