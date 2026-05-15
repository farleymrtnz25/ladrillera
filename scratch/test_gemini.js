const GEMINI_API_KEY = "AIzaSyAonDr8iUmHE-3rKk5IDUxIZoA27wIQFPk";
const SYSTEM_PROMPT = "Eres un asistente de prueba.";

async function test() {
    const messages = [
        { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
        { role: "model", parts: [{ text: "Hola" }] },
        { role: "user", parts: [{ text: "Prueba" }] }
    ];

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: messages,
                    generationConfig: { maxOutputTokens: 1024, temperature: 0.7 }
                })
            }
        );

        const data = await response.json();
        console.log("Status:", response.status);
        console.log("Response:", JSON.stringify(data, null, 2));
    } catch (error) {
        console.error("Error:", error);
    }
}

test();
