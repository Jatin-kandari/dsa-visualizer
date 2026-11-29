// Serverless proxy running securely on Vercel
module.exports = async (req, res) => {
    // Only accept POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // Securely pull key from Vercel's Environment Variables
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
        return res.status(500).json({ 
            error: 'Server error: GROQ_API_KEY is not configured in Vercel environment variables.' 
        });
    }

    const { systemPrompt, userPrompt, model = "llama-3.3-70b-versatile" } = req.body || {};

    try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt }
                ],
                temperature: 0.3,
                max_tokens: 600
            })
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({ 
                error: data.error?.message || "Groq API error" 
            });
        }

        return res.status(200).json({
            text: data.choices[0]?.message?.content || "",
            model: model
        });

    } catch (err) {
        return res.status(500).json({ error: err.message || "Failed to reach AI service" });
    }
};