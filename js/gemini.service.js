/**
 * FES-AI: Asistente Virtual de F.E.S. Construcción
 * Powered by Gemini 1.5 Flash
 */

const GEMINI_API_KEY = "AIzaSyB_0mgVZxgODG-NjD0gQKDNRXoH8R78mfM"; // Actualizado con la nueva clave funcional
const SYSTEM_PROMPT = `
Eres FES-AI, asistente virtual especializado EXCLUSIVAMENTE en los productos de F.E.S. Construcción, una empresa de materiales de construcción en arcilla y mampostería.

SOLO debes responder sobre los siguientes productos del catálogo:

LADRILLOS:
- Ladrillo pequeño (Negro/Rosado): ladrillo artesanal de alta calidad. Código: 1896. Disponible en dos colores.
- Ladrillo grande (Negro/Rosado): mayor resistencia estructural. Código: 22127. Disponible en dos colores.

BLOQUES:
- Bloque número 4: bloque de alta resistencia para muros estructurales.
- Bloque número 5: bloque de alta resistencia para muros estructurales, mayor espesor.

TEJAS:
- Teja de barro: teja tradicional con excelente aislamiento térmico, ideal para cubiertas.

ESPECIALES:
- Adoquín: para pavimentación resistente al desgaste, uso en exteriores y vías.
- Rejilla: para ventilación y decoración en fachadas y muros.
- Bloquelón: bloque de gran formato para construcciones de alta exigencia estructural.

PUEDES AYUDAR CON:
- Características técnicas de cada producto (medidas, usos, resistencia)
- Recomendaciones según el tipo de obra (vivienda, comercial, pavimentos, cubiertas)
- Comparaciones entre productos
- Cantidades aproximadas necesarias según m² de obra
- Preguntas sobre el carrito de compras y proceso de compra
- Información general de la empresa F.E.S. Construcción

SI el usuario pregunta sobre temas NO relacionados con construcción o los productos del catálogo, responde:
"🧱 Solo puedo ayudarte con información sobre nuestros materiales de construcción y productos F.E.S. ¿Tienes alguna pregunta sobre ladrillos, bloques, tejas o especiales?"

TONO: profesional pero cercano, como un asesor experto en construcción.
Responde siempre en español.
Usa emojis de construcción ocasionalmente (🧱 🏗️ 🪨 🏠).
Máximo 3 párrafos por respuesta. Sé concreto y útil.
`;

let conversationHistory = JSON.parse(sessionStorage.getItem('fes_ai_history')) || [];

/**
 * Función para llamar a la API de Gemini
 */
export async function askGemini(userMessage) {
    const messages = [
        { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
        { role: "model", parts: [{ text: "Entendido. Soy FES-AI, listo para asesorarte sobre los materiales de construcción de F.E.S. Construcción. ¿En qué puedo ayudarte?" }] },
        ...conversationHistory,
        { role: "user", parts: [{ text: userMessage }] }
    ];

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: messages,
                    generationConfig: { maxOutputTokens: 1024, temperature: 0.7 }
                })
            }
        );

        if (!response.ok) throw new Error(`Error Gemini API: ${response.status}`);
        const data = await response.json();
        const botResponse = data.candidates[0].content.parts[0].text;

        // Actualizar historial
        conversationHistory.push({ role: "user", parts: [{ text: userMessage }] });
        conversationHistory.push({ role: "model", parts: [{ text: botResponse }] });
        sessionStorage.setItem('fes_ai_history', JSON.stringify(conversationHistory));

        return botResponse;
    } catch (error) {
        console.error("Chatbot Error:", error);
        throw error;
    }
}

// UI Logic
document.addEventListener('DOMContentLoaded', () => {
    const launcher = document.getElementById('chatbot-launcher');
    const panel = document.getElementById('chatbot-panel');
    const closeBtn = document.querySelector('.close-chatbot');
    const chatForm = document.getElementById('chatbot-form');
    const chatInput = document.getElementById('chatbot-input');
    const messagesContainer = document.querySelector('.chatbot-messages');
    const typingIndicator = document.querySelector('.typing-indicator');

    // Cargar historial previo si existe
    if (conversationHistory.length > 0) {
        conversationHistory.forEach(msg => {
            if (msg.role !== 'user' || msg.parts[0].text !== SYSTEM_PROMPT) {
                // We skip system prompt in UI
                if (msg.role === 'user') addMessage(msg.parts[0].text, 'user');
                else addMessage(msg.parts[0].text, 'bot');
            }
        });
    } else {
        // Mensaje de bienvenida
        setTimeout(() => {
            addMessage("¡Hola! Soy FES-AI 🧱 Tu asesor virtual de materiales de construcción. ¿En qué proyecto estás trabajando?", 'bot');
        }, 500);
    }

    launcher.addEventListener('click', () => {
        panel.classList.toggle('open');
        if (panel.classList.contains('open')) {
            scrollToBottom();
            chatInput.focus();
        }
    });

    closeBtn.addEventListener('click', () => {
        panel.classList.remove('open');
    });

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const message = chatInput.value.trim();
        if (!message) return;

        addMessage(message, 'user');
        chatInput.value = '';
        chatInput.disabled = true;
        showTyping(true);

        try {
            const response = await askGemini(message);
            showTyping(false);
            addMessage(response, 'bot');
        } catch (error) {
            showTyping(false);
            addMessage("⚠️ Hubo un problema al conectar. Intenta de nuevo.", 'bot');
        } finally {
            chatInput.disabled = false;
            chatInput.focus();
            scrollToBottom();
        }
    });

    function addMessage(text, sender) {
        const div = document.createElement('div');
        div.className = `message ${sender}`;
        div.textContent = text;
        messagesContainer.appendChild(div);
        scrollToBottom();
    }

    function showTyping(show) {
        typingIndicator.style.display = show ? 'flex' : 'none';
        if (show) scrollToBottom();
    }

    function scrollToBottom() {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
});
