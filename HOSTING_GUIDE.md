# Lifetime Free Hosting Guide — Muzaffarpurcab (`muzaffarpurcab.co.in`)

Yeh website **100% static HTML/CSS/JS** par bani hai — isme koi paid server, database, ya WordPress hosting ki zaroorat nahi hai. Aap isko **lifetime bilkul FREE** host kar sakte hain.

---

## Option 1: Vercel (Lifetime Free + Free SSL + Custom Domain)

1. **Free Account Banayein**: [https://vercel.com/signup](https://vercel.com/signup) par GitHub/Email se free account banayein.
2. **Deploy karein (2 tarike)**:
   - **GitHub se (Recommended):** Is `muzaffarpurcab` folder ko GitHub repo mein upload karein → Vercel mein **Add New → Project** → repo select karke **Deploy** par click karein (Framework Preset: `Other`).
   - **Vercel CLI se:** Terminal mein `muzaffarpurcab` folder ke andar `npx vercel --prod` chalayein.
3. **Custom Domain (`muzaffarpurcab.co.in`) Connect karein**:
   - Vercel Project → **Settings → Domains** → `muzaffarpurcab.co.in` aur `www.muzaffarpurcab.co.in` add karein.
   - Apne domain registrar (GoDaddy, BigRock, Hostinger, etc.) mein Vercel ke diye gaye **A Record (`76.76.21.21`)** aur **CNAME (`cname.vercel-dns.com`)** add karein.

---

## Option 2: Cloudflare Pages (Unlimited Bandwidth + Free SSL)

1. [https://dash.cloudflare.com/](https://dash.cloudflare.com/) par free account banayein.
2. **Workers & Pages → Create → Pages → Upload assets** → `muzaffarpurcab` folder drag & drop karke deploy karein.
3. **Custom domains** mein `muzaffarpurcab.co.in` add karein aur registrar mein Cloudflare nameservers update karein.

---

## Option 3: GitHub Pages (100% Free Forever)

1. GitHub repository mein `muzaffarpurcab` folder ki files push karein.
2. **Settings → Pages → Deploy from a branch (`main` / `root`)** select karein aur `muzaffarpurcab.co.in` connect karein.
