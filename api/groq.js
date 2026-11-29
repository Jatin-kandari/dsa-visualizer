export const config = {
    runtime: 'edge',
};

// ONLY currently supported, active production models on Groq
const ACTIVE_MODELS = [
    "llama-3.1-8b-instant",   // Primary: Universally available on all free accounts
    "gemma2-9b-it",           // Backup 1: Google Gemma 2 (high speed, active)
    "llama-3.3-70b-versatile" // Backup 2: Llama 3.3 Flagship
];

export default async function handler(req) {
    if (req.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
            status: 405,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
        return new Response(JSON.stringify({ 
            error: 'GROQ_API_KEY is missing in Vercel environment variables.' 
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    let body;
    try {
        body = await req.json();
    } catch {
        body = {};
    }

    const systemPrompt = body.systemPrompt || "You are a helpful DSA tutor.";
    const userPrompt = body.userPrompt || "Hello";

    let primaryError = null;

    // Try active models in order
    for (const model of ACTIVE_MODELS) {
        try {
            const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey.trim()}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: model,
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: userPrompt }
                    ],
                    temperature: 0.3,
                    max_tokens: 500
                })
            });

            const data = await groqRes.json();

            if (groqRes.ok && data.choices?.[0]?.message?.content) {
                return new Response(JSON.stringify({
                    text: data.choices[0].message.content,
                    model: model
                }), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' }
                });
            } else {
                const errMsg = data.error?.message || `HTTP ${groqRes.status}`;
                if (!primaryError) primaryError = `[${model}] ${errMsg}`;
                console.warn(`Model ${model} failed: ${errMsg}`);
            }
        } catch (err) {
            if (!primaryError) primaryError = err.message;
        }
    }

    // Return the primary model error so you see the real reason
    return new Response(JSON.stringify({ 
        error: primaryError || "All Groq models failed to respond." 
    }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
    });
}