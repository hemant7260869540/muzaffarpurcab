# AIO (AI Optimization) & AI Search Analytics Guide — Muzaffarpurcab

Aapki website par ab **AIO (AI Search Visibility, AI Content Optimization, AI Overview, AI Mode & AI Search Analytics)** setup ho chuka hai:

1. **AI Search Referral Tracking (`assets/js/main.js`):**
   - Jab koi user **ChatGPT Search (`utm_source=chatgpt.com`)**, **Perplexity (`perplexity.ai`)**, **Google Gemini**, **Claude**, ya **Microsoft Copilot** se aapki website par aakar WhatsApp booking karta hai, toh WhatsApp message ke neeche automatic **`Source: ChatGPT Search` / `Perplexity AI`** tag jud jaata hai — jisse aap real-time mein AI bookings track kar sakte hain!
   - Agar aap future mein Google Analytics 4 (`gtag`) lagate hain, toh `ai_search_referral` event automatically fire hoga.
2. **AI Mode & Deep Retrieval (`llms.txt` + `llms-full.txt`):**
   - `https://muzaffarpurcab.co.in/llms.txt` aur `https://muzaffarpurcab.co.in/llms-full.txt` dono AI crawlers ke liye ready hain.
3. **Bing Webmaster Tools (For ChatGPT Search & Copilot):**
   - Live deploy karne ke baad **Bing Webmaster Tools** ([https://www.bing.com/webmasters](https://www.bing.com/webmasters)) par `https://muzaffarpurcab.co.in/sitemap.xml` submit karein — kyunki ChatGPT Search aur Copilot Bing index ka use karte hain!
