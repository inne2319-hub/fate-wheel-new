
# 🔮 命運金輪 (Fate's Gilded Wheel)

這是一個基於 AI (Google Gemini) 的優雅命運抽籤系統。10 位參與者中，將有 8 位獲選，2 位成為遺珠。

## 🛠️ 本地開發步奏

如果你想在自己電腦上執行這個專案：

1. **複製專案**：
   ```bash
   git clone https://github.com/你的帳號/你的專案名.git
   cd 你的專案名
   ```

2. **安裝依賴**：
   ```bash
   npm install
   ```

3. **設定 API Key**：
   建立一個 `.env` 檔案並加入：
   ```env
   VITE_API_KEY=你的_GEMINI_API_KEY
   ```

4. **啟動專案**：
   ```bash
   npm run dev
   ```

## 🚀 部署到 Vercel (讓全世界都能玩)

1. 前往 [Vercel](https://vercel.com/)。
2. 匯入你的 GitHub 儲存庫。
3. **設定環境變數**：在 Vercel 後台的 `Environment Variables` 加入 `API_KEY`。
4. 部署完成後，你會得到一個網址，點開即可開始召喚命運！

## 🎨 功能亮點
- **動態名單分享**：透過 URL 直接分享預設名單給朋友。
- **AI 命運靈諭**：每位結果都由 Gemini 生成獨一無二的繁體中文命運詩篇。
- **全場終焉總結**：所有抽籤結束後，自動生成史詩級的全場總覽報告。
