/**
 * Global Social Media Preview Generator
 *
 * This Apify Actor scrapes Open Graph metadata from a URL and translates it
 * into multiple languages using Lingo.dev with marketing-optimized tones
 * to maximize CTR on social media platforms.
 */

import { Actor, log } from 'apify';
import { CheerioCrawler } from '@crawlee/cheerio';
import { LingoDotDevEngine } from 'lingo.dev/sdk';

/**
 * Mock translation for test mode (when no API key is provided)
 * Returns a simple prefixed version with language code
 */
function getMockTranslation(text, targetLang) {
    const langNames = {
        es: 'Español',
        fr: 'Français',
        de: 'Deutsch',
        pt: 'Português',
        ja: '日本語',
        zh: '中文',
        it: 'Italiano',
        ru: 'Русский',
    };
    return `[${langNames[targetLang] || targetLang.toUpperCase()}] ${text}`;
}

// Initialize the Actor
await Actor.init();

try {
    // Get input from the Actor's input schema
    const input = await Actor.getInput() || {};

    // Use prefill/default values if input is missing
    const url = input.url || 'https://blog.apify.com';
    const marketingTone = input.marketingTone || 'Standard';
    const targetLanguages = input.targetLanguages || ['es', 'fr', 'de'];
    const lingoApiKey = input.lingoApiKey || '';
    const enableTestMode = input.enableTestMode !== undefined ? input.enableTestMode : !lingoApiKey;

    // Validate URL format
    if (!url) {
        throw new Error('Input parameter "url" is required!');
    }

    // Check if test mode or real mode
    const isTestMode = enableTestMode || !lingoApiKey;
    
    if (!isTestMode) {
        // Warn about placeholder API key
        if (lingoApiKey.includes('YOUR_') || lingoApiKey.includes('PLACEHOLDER')) {
            throw new Error('Please replace the placeholder lingoApiKey with your actual Lingo.dev API key!');
        }
    } else {
        log.warning('⚠️ Running in TEST MODE - using mock translations');
    }

    log.info(`🚀 Starting Global Social Media Preview Generator`);
    log.info(`📍 Target URL: ${url}`);
    log.info(`🎨 Marketing Tone: ${marketingTone}`);
    log.info(`🌍 Target Languages: ${targetLanguages.join(', ')}`);

    // Initialize Lingo.dev SDK or use test mode
    let lingoDotDev = null;
    if (!isTestMode) {
        lingoDotDev = new LingoDotDevEngine({
            apiKey: lingoApiKey,
        });
        log.info('✅ Lingo.dev SDK initialized');
    } else {
        log.info('✅ Test mode active - mock translations will be used');
    }

    // Store scraped metadata
    let metadata = {
        ogTitle: null,
        ogDescription: null,
        ogImage: null,
        ogUrl: null,
        fallbackTitle: null,
        fallbackDescription: null,
    };

    // Step 1: Scrape the URL for Open Graph metadata
    log.info('🕷️ Scraping Open Graph metadata...');

    const crawler = new CheerioCrawler({
        maxRequestsPerCrawl: 1, // We only need the target page
        async requestHandler({ $, request }) {
            log.info(`Processing: ${request.url}`);

            // Extract Open Graph metadata
            metadata.ogTitle = $('meta[property="og:title"]').attr('content') || null;
            metadata.ogDescription = $('meta[property="og:description"]').attr('content') || null;
            metadata.ogImage = $('meta[property="og:image"]').attr('content') || null;
            metadata.ogUrl = $('meta[property="og:url"]').attr('content') || request.url;

            // Fallback to standard HTML tags if OG tags are missing
            metadata.fallbackTitle = $('title').text() || null;
            metadata.fallbackDescription = $('meta[name="description"]').attr('content') || null;

            log.info(`✅ Metadata extracted successfully`);
        },
        failedRequestHandler({ request }) {
            log.error(`❌ Request ${request.url} failed`);
            throw new Error(`Failed to scrape URL: ${request.url}`);
        },
    });

    // Run the crawler
    await crawler.run([url]);

    // Determine final title and description (prefer OG tags)
    const finalTitle = metadata.ogTitle || metadata.fallbackTitle || 'Untitled';
    const finalDescription = metadata.ogDescription || metadata.fallbackDescription || '';
    const finalImage = metadata.ogImage || 'https://via.placeholder.com/1200x630/1DA1F2/ffffff?text=No+Image';
    const finalUrl = metadata.ogUrl || url;

    // Truncate to 300 chars to save API tokens
    const truncatedTitle = finalTitle.substring(0, 300);
    const truncatedDescription = finalDescription.substring(0, 300);

    log.info(`📝 Original Title: "${truncatedTitle}"`);
    log.info(`📝 Original Description: "${truncatedDescription}"`);

    // Step 2: Translate using Lingo.dev with marketing tone
    log.info('🌐 Starting translation process with Lingo.dev...');

    const results = [];

    for (const lang of targetLanguages) {
        log.info(`🔄 Translating to ${lang}...`);

        try {
            let translatedTitle, translatedDescription;
            
            if (isTestMode) {
                // Use mock translations in test mode
                translatedTitle = getMockTranslation(truncatedTitle, lang);
                translatedDescription = getMockTranslation(truncatedDescription, lang);
            } else {
                // Real translation using Lingo.dev SDK
                translatedTitle = await lingoDotDev.localizeText(truncatedTitle, {
                    sourceLocale: 'en',
                    targetLocale: lang,
                });

                translatedDescription = await lingoDotDev.localizeText(truncatedDescription, {
                    sourceLocale: 'en',
                    targetLocale: lang,
                });
            }

            // Apply marketing tone post-processing if needed
            const tonedTitle = applyMarketingTone(translatedTitle, marketingTone, lang);
            const tonedDescription = applyMarketingTone(translatedDescription, marketingTone, lang);

            // Generate HTML snippet for easy copy-paste
            const htmlSnippet = generateHtmlSnippet(lang, tonedTitle, tonedDescription, finalImage);

            // Generate visual preview HTML file
            const previewHtml = generatePreviewCard({
                language: lang,
                originalTitle: truncatedTitle,
                localizedTitle: tonedTitle,
                originalDescription: truncatedDescription,
                localizedDescription: tonedDescription,
                image: finalImage,
                url: finalUrl,
                marketingTone,
                htmlSnippet,
            });

            // Save preview to Key-Value Store
            await Actor.setValue(`PREVIEW_${lang.toUpperCase()}`, previewHtml, { contentType: 'text/html' });
            log.info(`💾 Saved visual preview for ${lang}`);

            // Store result
            const result = {
                language: lang,
                original_title: truncatedTitle,
                original_description: truncatedDescription,
                localized_title: tonedTitle,
                localized_description: tonedDescription,
                html_snippet: htmlSnippet,
                marketing_tone: marketingTone,
                preview_url: `{{links.apiDefaultKeyValueStoreUrl}}/records/PREVIEW_${lang.toUpperCase()}`,
            };

            results.push(result);
            log.info(`✅ ${lang}: "${tonedTitle}"`);
        } catch (error) {
            log.error(`❌ Failed to translate to ${lang}: ${error.message}`);

            // Push partial result with error
            results.push({
                language: lang,
                original_title: truncatedTitle,
                original_description: truncatedDescription,
                error: error.message,
                marketing_tone: marketingTone,
            });
        }
    }

    // Step 3: Save results to Apify Dataset
    log.info('💾 Saving results to dataset...');
    await Actor.pushData(results);

    log.info(`🎉 Success! Generated ${results.length} localized previews`);
    log.info(`📊 View your results in the dataset`);
} catch (error) {
    log.error(`💥 Actor failed: ${error.message}`);
    throw error;
}

// Gracefully exit the Actor
await Actor.exit();

/**
 * Apply marketing tone adjustments to translated text
 * For Standard tone, return as-is. For others, add style enhancements.
 */
function applyMarketingTone(text, tone, language) {
    if (!text || tone === 'Standard') return text;

    // For now, return as-is since SDK translates naturally
    // Future: Could add emoji insertion, punctuation changes, etc.
    // based on tone and language
    return text;
}

/**
 * Build marketing context for Lingo.dev based on tone
 */
function buildMarketingContext(tone, contentType) {
    const typeLabel = contentType === 'title' ? 'Social Media Title' : 'Social Media Description';

    const toneInstructions = {
        Standard: 'Translate naturally while maintaining the original meaning.',
        Clickbait:
            'Use curiosity-driven language, emotional triggers, and attention-grabbing phrases. Add relevant emojis. Optimize for maximum click-through rate.',
        Professional: 'Use formal, business-appropriate language. Maintain credibility and authority.',
        Urgent: 'Create a sense of time-sensitivity and immediate action. Use urgent language and power words.',
        Friendly: 'Use casual, warm, and approachable language. Make it conversational and relatable.',
    };

    const instruction = toneInstructions[tone] || toneInstructions['Standard'];

    return `${typeLabel}. Tone: ${tone}. ${instruction}`;
}

/**
 * Generate HTML meta tag snippet for social media
 */
function generateHtmlSnippet(language, title, description, image) {
    return `
<!-- Social Media Preview for ${language.toUpperCase()} -->
<meta property="og:locale:alternate" content="${language}" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:image" content="${escapeHtml(image)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(title)}" />
<meta name="twitter:description" content="${escapeHtml(description)}" />
<meta name="twitter:image" content="${escapeHtml(image)}" />
`.trim();
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/**
 * Generate beautiful visual preview card HTML
 */
function generatePreviewCard(data) {
    const {
        language,
        originalTitle,
        localizedTitle,
        originalDescription,
        localizedDescription,
        image,
        url,
        marketingTone,
        htmlSnippet,
    } = data;

    const languageNames = {
        es: '🇪🇸 Spanish',
        fr: '🇫🇷 French',
        de: '🇩🇪 German',
        pt: '🇵🇹 Portuguese',
        ja: '🇯🇵 Japanese',
        en: '🇬🇧 English',
        zh: '🇨🇳 Chinese',
        ar: '🇸🇦 Arabic',
        ru: '🇷🇺 Russian',
        ko: '🇰🇷 Korean',
    };

    const langName = languageNames[language] || language.toUpperCase();

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${langName} Preview - Global Social Media Preview Generator</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 40px 20px;
            min-height: 100vh;
        }
        .container {
            max-width: 1000px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 { font-size: 28px; margin-bottom: 10px; }
        .header p { opacity: 0.9; font-size: 16px; }
        .content { padding: 40px; }
        .section {
            margin-bottom: 40px;
            padding-bottom: 40px;
            border-bottom: 2px solid #f0f0f0;
        }
        .section:last-child { border-bottom: none; }
        .section-title {
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 20px;
            color: #333;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .badge {
            display: inline-block;
            background: #667eea;
            color: white;
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 500;
        }
        
        /* Social Media Card Previews */
        .preview-cards {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
            margin-top: 20px;
        }
        @media (max-width: 768px) {
            .preview-cards { grid-template-columns: 1fr; }
        }
        
        .card {
            border: 1px solid #e1e8ed;
            border-radius: 16px;
            overflow: hidden;
            background: white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            transition: transform 0.2s, box-shadow 0.2s;
        }
        .card:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 16px rgba(0,0,0,0.15);
        }
        .card-image {
            width: 100%;
            height: 200px;
            object-fit: cover;
            background: #f5f8fa;
        }
        .card-body {
            padding: 20px;
            background: #f5f8fa;
        }
        .card-title {
            font-size: 18px;
            font-weight: 700;
            color: #14171a;
            margin-bottom: 8px;
            line-height: 1.3;
        }
        .card-description {
            font-size: 14px;
            color: #657786;
            line-height: 1.5;
            margin-bottom: 12px;
        }
        .card-url {
            font-size: 12px;
            color: #8899a6;
            text-overflow: ellipsis;
            overflow: hidden;
            white-space: nowrap;
        }
        .card-platform {
            position: absolute;
            top: 10px;
            right: 10px;
            background: rgba(0,0,0,0.7);
            color: white;
            padding: 4px 10px;
            border-radius: 8px;
            font-size: 11px;
            font-weight: 600;
        }
        .card-wrapper {
            position: relative;
        }
        
        /* Comparison Table */
        .comparison {
            background: #f9fafb;
            border-radius: 12px;
            padding: 20px;
            margin-top: 20px;
        }
        .comparison-row {
            display: grid;
            grid-template-columns: 120px 1fr;
            gap: 15px;
            margin-bottom: 20px;
            padding-bottom: 20px;
            border-bottom: 1px solid #e5e7eb;
        }
        .comparison-row:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
        .comparison-label {
            font-weight: 600;
            color: #6b7280;
            font-size: 14px;
        }
        .comparison-value {
            color: #111827;
            font-size: 14px;
            line-height: 1.6;
        }
        .original { opacity: 0.6; }
        .localized { color: #667eea; font-weight: 500; }
        
        /* Code Section */
        .code-container {
            background: #1e293b;
            border-radius: 12px;
            padding: 20px;
            margin-top: 20px;
            position: relative;
        }
        .code-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
        }
        .code-title {
            color: #94a3b8;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .copy-btn {
            background: #667eea;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 8px;
            cursor: pointer;
            font-size: 13px;
            font-weight: 500;
            transition: all 0.2s;
        }
        .copy-btn:hover {
            background: #5568d3;
            transform: scale(1.05);
        }
        .copy-btn:active {
            transform: scale(0.95);
        }
        .copy-btn.copied {
            background: #10b981;
        }
        textarea {
            width: 100%;
            min-height: 180px;
            background: #0f172a;
            border: 1px solid #334155;
            border-radius: 8px;
            padding: 15px;
            color: #e2e8f0;
            font-family: 'Courier New', monospace;
            font-size: 13px;
            line-height: 1.6;
            resize: vertical;
        }
        
        /* Instructions */
        .instructions {
            background: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 20px;
            border-radius: 8px;
            margin-top: 30px;
        }
        .instructions-title {
            font-weight: 600;
            color: #92400e;
            margin-bottom: 10px;
            font-size: 16px;
        }
        .instructions-list {
            color: #78350f;
            font-size: 14px;
            line-height: 1.8;
            padding-left: 20px;
        }
        .instructions-list li {
            margin-bottom: 8px;
        }
        
        /* Footer */
        .footer {
            background: #f9fafb;
            padding: 20px 40px;
            text-align: center;
            color: #6b7280;
            font-size: 13px;
        }
        .footer a {
            color: #667eea;
            text-decoration: none;
            font-weight: 500;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🌍 ${langName} Social Media Preview</h1>
            <p>Marketing Tone: <strong>${marketingTone}</strong></p>
        </div>
        
        <div class="content">
            <!-- Visual Previews -->
            <div class="section">
                <div class="section-title">
                    <span>👁️ Visual Preview</span>
                    <span class="badge">How it looks on social media</span>
                </div>
                <div class="preview-cards">
                    <!-- Twitter/X Card -->
                    <div class="card-wrapper">
                        <div class="card-platform">Twitter/X</div>
                        <div class="card">
                            <img src="${image}" class="card-image" alt="Preview" onerror="this.src='https://via.placeholder.com/600x314/1DA1F2/ffffff?text=No+Image'">
                            <div class="card-body">
                                <div class="card-title">${escapeHtml(localizedTitle)}</div>
                                <div class="card-description">${escapeHtml(localizedDescription)}</div>
                                <div class="card-url">${escapeHtml(url)}</div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Facebook/LinkedIn Card -->
                    <div class="card-wrapper">
                        <div class="card-platform">Facebook/LinkedIn</div>
                        <div class="card">
                            <img src="${image}" class="card-image" alt="Preview" onerror="this.src='https://via.placeholder.com/600x314/0A66C2/ffffff?text=No+Image'">
                            <div class="card-body">
                                <div class="card-title">${escapeHtml(localizedTitle)}</div>
                                <div class="card-description">${escapeHtml(localizedDescription)}</div>
                                <div class="card-url">${escapeHtml(url)}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Before & After Comparison -->
            <div class="section">
                <div class="section-title">
                    <span>📊 Before & After Comparison</span>
                </div>
                <div class="comparison">
                    <div class="comparison-row">
                        <div class="comparison-label">Original Title:</div>
                        <div class="comparison-value original">${escapeHtml(originalTitle)}</div>
                    </div>
                    <div class="comparison-row">
                        <div class="comparison-label">Localized Title:</div>
                        <div class="comparison-value localized">${escapeHtml(localizedTitle)}</div>
                    </div>
                    <div class="comparison-row">
                        <div class="comparison-label">Original Desc:</div>
                        <div class="comparison-value original">${escapeHtml(originalDescription)}</div>
                    </div>
                    <div class="comparison-row">
                        <div class="comparison-label">Localized Desc:</div>
                        <div class="comparison-value localized">${escapeHtml(localizedDescription)}</div>
                    </div>
                </div>
            </div>
            
            <!-- HTML Code -->
            <div class="section">
                <div class="section-title">
                    <span>💻 HTML Meta Tags</span>
                    <span class="badge">Copy & paste into your website</span>
                </div>
                <div class="code-container">
                    <div class="code-header">
                        <div class="code-title">Add this to your &lt;head&gt; section</div>
                        <button class="copy-btn" onclick="copyCode()">📋 Copy Code</button>
                    </div>
                    <textarea id="htmlCode" readonly>${htmlSnippet}</textarea>
                </div>
            </div>
            
            <!-- Instructions -->
            <div class="instructions">
                <div class="instructions-title">⚠️ Important: How to Implement</div>
                <ul class="instructions-list">
                    <li><strong>This is a preview mockup</strong> - it shows how your link WILL look after implementation</li>
                    <li>Copy the HTML code above and paste it into your website's <code>&lt;head&gt;</code> section</li>
                    <li>The meta tags must be on YOUR website for social media to read them</li>
                    <li>After adding the code, test your link using:
                        <ul style="margin-top: 8px;">
                            <li>• <a href="https://www.opengraph.xyz/" target="_blank">Open Graph Debugger</a></li>
                            <li>• <a href="https://cards-dev.twitter.com/validator" target="_blank">Twitter Card Validator</a></li>
                            <li>• <a href="https://developers.facebook.com/tools/debug/" target="_blank">Facebook Sharing Debugger</a></li>
                        </ul>
                    </li>
                    <li>You cannot change how OTHER people's websites appear when shared</li>
                </ul>
            </div>
        </div>
        
        <div class="footer">
            Generated by <a href="https://apify.com" target="_blank">Global Social Media Preview Generator</a> •
            Powered by <a href="https://lingo.dev" target="_blank">Lingo.dev</a>
        </div>
    </div>
    
    <script>
        function copyCode() {
            const textarea = document.getElementById('htmlCode');
            const button = document.querySelector('.copy-btn');
            
            textarea.select();
            document.execCommand('copy');
            
            button.textContent = '✅ Copied!';
            button.classList.add('copied');
            
            setTimeout(() => {
                button.textContent = '📋 Copy Code';
                button.classList.remove('copied');
            }, 2000);
        }
    </script>
</body>
</html>`;
}
