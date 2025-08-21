import express from "express";
import cors from "cors";
import * as cheerio from "cheerio";

const app = express();
app.use(express.json({ limit: "1mb" }));

// Allow all origins by default; set ALLOWED_ORIGIN env for stricter CORS
const allowed = process.env.ALLOWED_ORIGIN || "*";
app.use(cors({ origin: allowed === "*" ? true : allowed.split(","), credentials: false }));

app.get("/", (req, res) => res.json({ ok: true, message: "Teknito AI Policy API" }));

app.post("/api/scan", async (req, res) => {
  try {
    const { url } = req.body || {};
    if (!url) return res.status(400).json({ error: "Missing url" });

    // 1) Fetch HTML
    const html = await fetch(url, {
      redirect: "follow",
      headers: { "user-agent": "Mozilla/5.0 (compatible; TeknitoBot/1.0)" }
    }).then(r => r.text());

    // 2) Extract text
    const $ = cheerio.load(html);
    const bodyText = $("body").text().replace(/\s+/g, " ").slice(0, 50000);
    const lower = bodyText.toLowerCase();

    // 3) Heuristic checks (fast)
    const issues = [];
    if (!/privacy/.test(lower)) {
      issues.push({ issue: "Missing Privacy Policy", fix: "Add a Privacy Policy page and link it in footer & header." });
    }
    if (!/(refund|return policy)/.test(lower)) {
      issues.push({ issue: "No Refund/Return Policy", fix: "Add a Refund/Return policy with clear timeframe & process." });
    }
    if (!/(contact|email|phone)/.test(lower)) {
      issues.push({ issue: "Contact details hard to find", fix: "Add a Contact page or visible contact info on the site." });
    }
    if (/(best|#1|guaranteed|100% results)/.test(lower)) {
      issues.push({ issue: "Unsupported superlative claims", fix: "Remove 'best/#1/guaranteed' unless you can substantiate." });
    }
    if (/(earn|income|profit)/.test(lower) && /(day|week)/.test(lower) && /(guarantee|assured)/.test(lower)) {
      issues.push({ issue: "Risky money-making claims", fix: "Avoid guaranteed income/time-bound earning claims." });
    }
    if (/(cure|treat|reverse)/.test(lower) && /(disease|diabetes|cancer|illness)/.test(lower)) {
      issues.push({ issue: "Potential medical claims", fix: "Add medical disclaimers or remove unsubstantiated treatment claims." });
    }

    // 4) Score
    let score = 95 - issues.length * 7;
    score = Math.max(60, Math.min(100, score));

    // 5) (Optional) Enhance with LLM if OPENAI_API_KEY set (pseudo — user can add later)
    // If you add OpenAI, you could create extraSuggestions here and concat to issues.

    res.json({ score, issues });
  } catch (e) {
    res.status(500).json({ error: "Scan failed", detail: String(e) });
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log("API listening on " + port));
