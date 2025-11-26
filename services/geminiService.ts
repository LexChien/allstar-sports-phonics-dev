
import { GoogleGenAI, Modality, HarmCategory, HarmBlockThreshold } from "@google/genai";

// Initialize Gemini Client
// Note: Using process.env.API_KEY as mandated.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Audio Context Singleton
let audioContext: AudioContext | null = null;
// Track current active TTS request to abort previous ones
let currentController: AbortController | null = null;

export const getAudioContext = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  }
  return audioContext;
};

/**
 * Decodes a base64 string into an AudioBuffer.
 */
async function decodeAudioData(
  base64String: string,
  ctx: AudioContext
): Promise<AudioBuffer> {
  const binaryString = atob(base64String);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  const dataInt16 = new Int16Array(bytes.buffer);
  const numChannels = 1;
  const sampleRate = 24000;
  
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      // Convert Int16 to Float32 (-1.0 to 1.0)
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

/**
 * Generates speech for a Zhuyin symbol or English Letter/Word.
 */
export const speakSymbol = async (symbol: string) => {
  if (!symbol) return;

  try {
    // 1. Abort previous request if it exists
    if (currentController) {
      currentController.abort();
    }
    // 2. Create new controller
    currentController = new AbortController();
    
    // Note: The Google GenAI Node/JS SDK might not directly accept 'signal' in generateContent options 
    // in all versions, but we use the flag to prevent playback if canceled.
    const myController = currentController;

    const ctx = getAudioContext();
    // Resume context if suspended (browser autoplay policy)
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    // Determine prompt based on content type
    let promptText = `Pronounce this clearly: ${symbol}`;
    
    // Check if it's a Chinese word (Soccer Mode)
    // Regex matches Chinese characters (Unicode range)
    if (/[\u4e00-\u9fa5]/.test(symbol) && symbol.length > 1) {
       promptText = `請用中文清楚唸出單字 "${symbol}"，並引導小朋友問：${symbol}的注音是哪一個？`;
    } 
    // Check if it's a single English Letter
    else if (/^[A-Z]$/.test(symbol)) {
       promptText = `Pronounce the English letter: ${symbol}`;
    } 
    // Check if it's an English Word
    else if (/^[a-zA-Z\s\-]+$/.test(symbol) && symbol.length > 1) {
       promptText = `Pronounce the English word: ${symbol}`;
    }
    // Check if it's a Zhuyin symbol
    else if (/[\u3105-\u3129]/.test(symbol)) {
       promptText = `請清楚唸出注音符號: ${symbol}`;
    }

    // Double check cancellation before API call
    if (myController.signal.aborted) return;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: promptText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // Friendly voice
          },
        },
        // Important: Safety settings to prevent blocking simple characters/words
        safetySettings: [
          { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
        ],
      },
    });

    // Check cancellation after API call
    if (myController.signal.aborted) return;

    // Robustly find the audio part. It might not be the first part.
    let base64Audio: string | undefined;
    const parts = response.candidates?.[0]?.content?.parts;
    
    if (parts) {
      for (const part of parts) {
        if (part.inlineData?.data) {
          base64Audio = part.inlineData.data;
          break;
        }
      }
    }
    
    if (!base64Audio) {
      console.error("No audio data received from Gemini. Content might be blocked or structure varies.");
      if (parts) {
          parts.forEach(p => {
              if (p.text) console.warn("Gemini returned text instead:", p.text);
          });
      }
      return;
    }

    // Check cancellation before decoding
    if (myController.signal.aborted) return;

    const audioBuffer = await decodeAudioData(base64Audio, ctx);
    
    // Check cancellation before playing
    if (myController.signal.aborted) return;

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    source.start();

  } catch (error) {
    // Ignore abort errors
    if (error instanceof Error && error.name === 'AbortError') return;
    console.error("TTS Error:", error);
  }
};
