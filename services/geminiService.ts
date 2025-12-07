import { GoogleGenAI } from "@google/genai";

const getAiClient = () => {
  if (!process.env.API_KEY) {
    console.warn("API Key non trovata. Le funzionalità AI potrebbero non funzionare.");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const enhancePostContent = async (text: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return text;

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `Riscrivi il seguente post per un social network in modo che sia più coinvolgente, corretto grammaticalmente e interessante, mantenendo il significato originale e la lingua italiana. Restituisci SOLO il testo migliorato, senza virgolette o preamboli: "${text}"`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text?.trim() || text;
  } catch (error) {
    console.error("Errore durante il miglioramento del post con Gemini:", error);
    return text;
  }
};

export const suggestReply = async (postContent: string): Promise<string> => {
    const ai = getAiClient();
    if (!ai) return "";
  
    try {
      const model = 'gemini-2.5-flash';
      const prompt = `Genera un commento breve, amichevole e pertinente in italiano per rispondere a questo post social: "${postContent}". Restituisci SOLO il testo del commento.`;
  
      const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
      });
  
      return response.text?.trim() || "";
    } catch (error) {
      console.error("Errore generazione risposta:", error);
      return "";
    }
  };