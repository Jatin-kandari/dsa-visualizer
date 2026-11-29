export const config = {
    runtime: 'edge',
};

export default async function handler(req) {
    if (req.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
            status: 405,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    let apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
        return new Response(JSON.stringify({ 
            error: 'GROQ_API_KEY is missing in Vercel environment variables.' 
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    // Clean key: strip accidental quotes or whitespace from Vercel paste
    apiKey = apiKey.trim().replace(/^["']|["']$/g, '').trim();

    let body = {};
    try {
        body = await req.json();
    } catch {
        body = {};
    }

    const systemPrompt = body.systemPrompt || "You are a helpful DSA tutor.";
    const userPrompt = body.userPrompt || "Hello";

    // 1. Ask Groq which models this exact key is permitted to access
    let liveChatModels = [];
    try {
        const modelsRes = await fetch("https://api.groq.com/openai/v1/models", {
            headers: { "Authorization": `Bearer ${apiKey}` }
        });

        if (!modelsRes.ok) {
            const errData = await modelsRes.json().catch(() => ({}));
            return new Response(JSON.stringify({
                error: `Groq Authentication Failed (${modelsRes.status}): ${errData.error?.message || "Invalid Key"}. Check GROQ_API_KEY in Vercel.`
            }), {
                status: modelsRes.status,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const modelsData = await modelsRes.json();
        if (modelsData && Array.isArray(modelsData.data)) {
            // Filter out non-chat models (audio, whisper, guard, vision)
            liveChatModels = modelsData.data
                .map(m => m.id)
                .filter(id => 
                    !id.includes("whisper") && 
                    !id.includes("guard") && 
                    !id.includes("vision") &&
                    !id.includes("embed")
                );
        }
    } catch (mErr) {
        console.warn("Could not query model list, using fallback priority list:", mErr);
    }

    // Standard priority list
    const priorityList = [
        "llama-3.1-8b-instant",
        "llama-3.3-70b-versatile",
        "llama3-70b-8192",
        "llama3-8b-8192",
        "gemma2-9b-it"
    ];

    // Build model queue: prioritize known chat models present on your account
    let candidateQueue = [];
    priorityList.forEach(m => {
        if (liveChatModels.includes(m)) candidateQueue.push(m);
    });
    // Add any remaining models discovered on your account
    liveChatModels.forEach(m => {
        if (!candidateQueue.includes(m)) candidateQueue.push(m);
    });

    // Fallback if discovery returned empty
    if (candidateQueue.length === 0) {
        candidateQueue = priorityList;
    }

    // 2. Try the discovered models in order
    let lastError = null;
    for (const model of candidateQueue) {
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
                lastError = data.error?.message || `HTTP ${groqRes.status}`;
            }
        } catch (err) {
            lastError = err.message;
        }
    }

    return new Response(JSON.stringify({ 
        error: `Models tested (${candidateQueue.slice(0, 3).join(', ')}): ${lastError}` 
    }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
    });
}