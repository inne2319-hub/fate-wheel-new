
import { GoogleGenAI } from "@google/genai";
import { DrawResult, Participant } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const generateFateDecree = async (name: string, result: DrawResult): Promise<string> => {
  try {
    const prompt = `Act as a mystical Oracle of Fate. Generate a short, poetic, and high-impact "Divine Decree" (fortune) in Traditional Chinese (Taiwan style) for a person named "${name}" who has just ${result === DrawResult.WIN ? 'won a lucky draw' : 'lost a lucky draw'}. 
    The total pool was 10 people and 8 winners. 
    If they won, congratulate them with celestial elegance. 
    If they lost (the rare 2 out of 10 chance), offer a mysterious but hopeful message about their unique path.
    Keep it under 30 words.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.9,
        topP: 0.95,
      },
    });

    return response.text?.trim() || (result === DrawResult.WIN ? "星辰指引了你的道路，你是被眷顧之人。" : "雖此刻未得金翼，命運的轉折正於暗處萌芽。");
  } catch (error) {
    console.error("Gemini Error:", error);
    return result === DrawResult.WIN ? "金光閃耀，勝利降臨。" : "命運另有安排，請靜待時機。";
  }
};

export const generateSessionSummary = async (participants: Participant[]): Promise<string> => {
  try {
    const winners = participants.filter(p => p.result === DrawResult.WIN).map(p => p.name).join('、');
    const losers = participants.filter(p => p.result === DrawResult.LOSE).map(p => p.name).join('、');
    
    const prompt = `你是一位神秘的命運祭司。這場「命運金輪」抽籤剛結束。
    總結以下結果：
    獲選之人（8位）：${winners}
    遺珠之人（2位）：${losers}
    請撰寫一段富有莊嚴感、神祕感且優美的總結報告（繁體中文），描述這場命運的交織。
    最後要有一句警世或祝福的話。字數約 100 字以內。`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text?.trim() || "命運之輪已停止轉動，入選者承接天命，遺珠者另闢蹊徑。";
  } catch (error) {
    return "命運之輪已停止轉動，所有的選擇都已歸位。";
  }
};
