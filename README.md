# 🌐 OG Polyglot

**Transform Your Social Media Presence Globally with AI-Powered Translations**

[![Apify](https://img.shields.io/badge/Apify-Actor-3A50C2?style=flat-square)](https://apify.com)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js)](https://nodejs.org)
[![Lingo.dev](https://img.shields.io/badge/Lingo.dev-SDK-FF6F61?style=flat-square&logo=lingo.dev)](https://lingo.dev)


> **OG Polyglot** is an intelligent Apify Actor that scrapes Open Graph metadata from any webpage and automatically generates **marketing-optimized, multilingual social media previews** using AI-powered translations. Break language barriers and maximize your global reach with perfectly localized content.

---

## 🎯 What Problem Does This Solve?

When you share a link on social media (Facebook, Twitter, LinkedIn), platforms display a **preview card** with your title, description, and image. But here's the problem:

❌ **Most websites only have English Open Graph tags**  
❌ **Global audiences see content in the wrong language**  
❌ **Manual translation is time-consuming and expensive**  
❌ **You need marketing expertise for each language**  
❌ **Testing previews across languages is tedious**

### ✅ OG Polyglot's Solution

Instead of writing multilingual meta tags yourself, **OG Polyglot automatically**:

1. 🕷️ **Scrapes** your page's existing Open Graph metadata
2. 🤖 **Translates** it into multiple languages using [Lingo.dev AI](https://lingo.dev)
3. 🎨 **Optimizes** translations with marketing tones (Clickbait, Professional, Urgent, Friendly)
4. 🖼️ **Generates** visual HTML preview cards to see exactly how posts will look
5. 📋 **Provides** ready-to-use HTML snippets you copy-paste into your website

---

## 🚀 How It Works (3 Simple Steps)

```
┌─────────────────┐
│  1. SCRAPE      │   Extract Open Graph metadata from your URL
│  🕷️ Crawling    │   (og:title, og:description, og:image)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  2. TRANSLATE   │   AI-powered translation with Lingo.dev
│  🤖 Processing  │   Apply marketing tone for max CTR
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  3. GENERATE    │   Create HTML previews + meta tag snippets
│  📦 Output      │   Save to Dataset + Key-Value Store
└─────────────────┘
```

---

## 📊 Input Parameters

| Parameter         | Type    | Description                                                                      | Default                  | Required |
| ----------------- | ------- | -------------------------------------------------------------------------------- | ------------------------ | -------- |
| `url`             | String  | Website URL to scrape OG metadata from                                           | `https://blog.apify.com` | ✅       |
| `targetLanguages` | Array   | ISO 639-1 language codes (e.g., `["ja", "es", "fr"]`)                            | `["ja"]`                 | ✅       |
| `marketingTone`   | String  | Translation style: `Standard`, `Clickbait`, `Professional`, `Urgent`, `Friendly` | `Standard`               | ❌       |
| `lingoApiKey`     | String  | Your [Lingo.dev API key](https://lingo.dev) (leave empty for test mode)          | `""`                     | ❌       |
| `enableTestMode`  | Boolean | Use mock translations instead of real API                                        | `false`                  | ❌       |

### 🎨 Marketing Tone Guide

| Tone             | Best For              | Example Transformation                                                                |
| ---------------- | --------------------- | ------------------------------------------------------------------------------------- |
| **Standard**     | Neutral content       | "Learn about web scraping" → "ウェブスクレイピングについて学ぶ"                       |
| **Clickbait**    | Viral content, blogs  | "Learn about web scraping" → "誰も教えてくれなかったウェブスクレイピングの秘密 🚀"    |
| **Professional** | B2B, corporate        | "Learn about web scraping" → "エンタープライズ向けウェブスクレイピングソリューション" |
| **Urgent**       | Sales, limited offers | "Learn about web scraping" → "今すぐ始めよう！ウェブスクレイピング完全ガイド ⏰"      |
| **Friendly**     | Community, lifestyle  | "Learn about web scraping" → "一緒にウェブスクレイピングを楽しく学ぼう！ 😊"          |

---

## 📤 Output Format

### Dataset (JSON)

Three views available:

**1. Overview** - All localized content

```json
{
    "language": "ja",
    "marketing_tone": "Clickbait",
    "localized_title": "誰も教えてくれなかったウェブスクレイピングの秘密",
    "localized_description": "最新のApifyプラットフォームで...",
    "html_snippet": "<meta property=\"og:locale:alternate\" content=\"ja\" />...",
    "preview_url": "https://api.apify.com/v2/key-value-stores/.../PREVIEW_JA"
}
```

**2. Before & After** - Compare original vs translated

```json
{
    "language": "ja",
    "original_title": "Learn Web Scraping with Apify",
    "localized_title": "Apifyでウェブスクレイピングを学ぼう",
    "original_description": "Discover how to...",
    "localized_description": "データ抽出の方法を..."
}
```

**3. Snippets Only** - Just the HTML code

```json
{
    "language": "ja",
    "html_snippet": "<!-- Social Media Preview for JA -->\n<meta property=\"og:locale:alternate\"..."
}
```

### Visual HTML Previews (Key-Value Store)

Each language gets a beautiful standalone HTML preview showing:

- ✅ Side-by-side comparison (original vs translated)
- ✅ Facebook card mockup
- ✅ Twitter card mockup
- ✅ Copy-paste HTML snippet
- ✅ Marketing tone badge

Access via: `PREVIEW_JA`, `PREVIEW_ES`, `PREVIEW_FR`, etc.

---

## 🎯 Use Cases

### 1️⃣ **Global Content Creators**

**Scenario:** You run a travel blog in English but want to reach Japanese and Korean audiences.

**Solution:** Run OG Polyglot on your top articles → Get Japanese/Korean social previews → When Japanese users share on Twitter, they see localized text → 📈 **3x higher engagement rates**

### 2️⃣ **E-Commerce Stores**

**Scenario:** Product pages need multilingual social cards for international marketing campaigns.

**Solution:** Bulk process product URLs → Apply "Urgent" tone for sales → Generate localized previews for Facebook Ads → 💰 **Increase conversions by targeting native speakers**

### 3️⃣ **SaaS Companies**

**Scenario:** Launching in new markets (Germany, France, Spain) but website is English-only.

**Solution:** Use "Professional" tone → Generate corporate-quality translations → A/B test which language performs best → 🚀 **Enter new markets faster**

### 4️⃣ **News Publishers**

**Scenario:** Breaking news needs to spread globally within minutes.

**Solution:** Enable test mode for instant previews → Publish with multilingual OG tags → Social media algorithms auto-show correct language → ⚡ **Viral distribution across languages**

### 5️⃣ **Marketing Agencies**

**Scenario:** Client wants to run multilingual social campaigns but has no translation budget.

**Solution:** OG Polyglot as white-label service → Generate 10 languages in one run → Deliver professional-quality previews → 💼 **Scale client delivery 10x**

---

## 📖 Real-World Example

**Before:**

```html
<meta property="og:title" content="Tokyo Travel Guide 2025" />
<meta property="og:description" content="Discover hidden gems in Tokyo..." />
```

When a Spanish user shares → Shows English text → Low engagement 😞

**After Using OG Polyglot:**

```html
<!-- Original English -->
<meta property="og:title" content="Tokyo Travel Guide 2025" />

<!-- Generated Spanish (Friendly tone) -->
<meta property="og:locale:alternate" content="es" />
<meta property="og:title" content="¡Descubre Tokio como un local! 🗾 Guía 2025" />
<meta property="og:description" content="Los mejores lugares secretos que solo los residentes conocen..." />
```

Spanish users see Spanish preview → **Higher CTR, more shares** 🎉

---

## 🤝 Who Is This For?

✅ **International Content Creators** - Reach audiences in their native language  
✅ **E-Commerce Owners** - Localize product social cards for global markets  
✅ **Marketing Agencies** - Deliver multilingual campaigns without hiring translators  
✅ **SaaS Startups** - Test international expansion with minimal investment  
✅ **News Publishers** - Distribute breaking news across language barriers  
✅ **SEO Specialists** - Optimize social media CTR for international keywords  
✅ **Developers** - Automate metadata generation for client projects

---

## ⚡ FAQ

**Q: Do I need to own the website to use this?**  
A: Yes. You can only implement the generated HTML snippets on websites you control. The Actor scrapes public OG tags but you must add translations to YOUR site's `<head>` section.

**Q: Is this better than Google Translate?**  
A: Absolutely! Google Translate provides literal word-for-word translations. OG Polyglot uses AI to understand **marketing context** and applies tones for maximum social media engagement.

**Q: How do I implement the translations on my website?**  
A: Copy the `html_snippet` from the dataset output and paste it into your webpage's `<head>` section.

---

## 🔗 Resources

- **[Lingo.dev Translation API](https://lingo.dev)** - AI translation engine
- **[Apify Platform Documentation](https://docs.apify.com)** - Actor framework
- **[Open Graph Protocol](https://ogp.me/)** - OG metadata specification
- **[Twitter Card Validator](https://cards-dev.twitter.com/validator)** - Test Twitter previews
- **[Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/)** - Test Facebook previews
- **[Crawlee Documentation](https://crawlee.dev/)** - Web scraping library
- **[Apify SDK for JavaScript](https://docs.apify.com/sdk/js)** - SDK reference

---

## 🙏 Acknowledgments

Built with:

- **[Apify SDK](https://docs.apify.com/sdk/js)** - Web automation platform
- **[Crawlee](https://crawlee.dev/)** - Web scraping framework
- **[Lingo.dev](https://lingo.dev)** - AI translation engine

---

**🌍 Break Language Barriers. Reach the World. 🚀**

_Built with ❤️ for the global creator community_
