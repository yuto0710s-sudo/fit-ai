module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const key = process.env.GEMINI_API_KEY;

  if (!key) {
    return res.status(500).json({
      error: "API key is missing"
    });
  }

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models",
      {
        headers: {
          "x-goog-api-key": key
        }
      }
    );

    if (!response.ok) {
      return res.status(502).json({
        error: "Gemini connection failed",
        status: response.status
      });
    }

    return res.status(200).json({
      success: true,
      message: "FIT AI connection successful"
    });

  } catch {
    return res.status(500).json({
      error: "Connection error"
    });
  }
};
