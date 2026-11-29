export const config = {
    runtime: 'edge',
};

// Universal candidate models on Groq (in order of priority)
const CANDIDATE_MODELS = [
    "llama-3.1-8b-instant",       // Universally active on 100% of Groq accounts
    "llama-3.3-70b-versatile",
    "llama3-8b-8192",
    "mixtral-8x7b-32768"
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

    const { systemPrompt, userPrompt } = body || {};

    let lastError = null;

    // Try candidate models in order until one succeeds
    for (const model of CANDIDATE_MODELS) {
        try {
            const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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
                lastError = data.error?.message || `Groq error on ${model}`;
                console.warn(`Model ${model} failed, trying next... Error: ${lastError}`);
            }
        } catch (err) {
            lastError = err.message;
        }
    }

    // If all candidate models fail
    return new Response(JSON.stringify({ 
        error: lastError || "All Groq models failed" 
    }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
    });
}