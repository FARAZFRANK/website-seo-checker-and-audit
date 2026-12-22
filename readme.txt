=== Website SEO Checker & Site Audit – On-Page SEO, Schema Markup, Sitemap & Redirects ===
Contributors: awordpresslife, razipathhan, hanif0991, muhammadshahid, fkfaisalkhan007, sharikkhan007, zishlife, FARAZFRANK
Tags: seo, seo audit, ai seo, schema, xml sitemap
Requires at least: 5.8
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.2.3
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

AI-enabled WordPress SEO plugin: on-page audits, Gemini AI meta & strategy, JSON-LD schema, XML sitemaps, redirects, and 404 monitoring.

== Description ==

**Frank Website SEO Checker And Audit** is an **AI-enabled WordPress SEO plugin** that audits your published posts and pages, automates SEO metadata and competitor strategy using Google Gemini AI (optional BYOK), and generates the technical output search engines rely on: JSON-LD schema markup, meta tags, canonical URLs, robots directives, XML sitemaps, and breadcrumbs. It also monitors broken links and 404 errors and lets you fix them with 301/302/307 redirects from the same dashboard.

Every feature listed below is included in the free version.

Core auditing runs entirely inside your WordPress admin on your own server. AI features are strictly optional and activate only when you add your own Google Gemini API key in Settings and click an AI action.

= Key SEO & AI Features =

* **AI Meta Title & Description Generator** — Automatically generate optimized SEO titles and meta descriptions right inside the post/page editor sidebar using your Google Gemini API key, with customizable AI writing tone/style.
* **Bulk AI Meta Generation** — Generate and save SEO titles and meta descriptions for multiple posts and pages in one batch (up to 5 pages per run), with 12-hour caching to save API quota.
* **AI Keyword Suggestions** — Extract and suggest relevant focus keywords directly from your page title and content.
* **Competitor Analysis & AI Strategy** — Audit any competitor URL for on-page SEO issues and generate an AI-powered, impact-prioritized action plan to outrank it.
* **Smart Gemini Flash Model Discovery** — Automatically discovers and caches available Gemini Flash models with fallback and rate-limit protection.
* **Comprehensive SEO Audit** — Run a global scan on all published posts and pages (plus XML sitemap URLs) to detect crucial SEO issues with a single click.
* **SEO Score & Analyzer** — Each page receives an automated SEO health score (0–100%). The scanner identifies missing meta titles, meta descriptions, heading structure problems, missing alt tags, and more.
* **Broken Link Checker** — Track internal and outbound links on each page with HTTP status verification, crawl interval throttling, and wildcard URL exclusion patterns.
* **Scheduled Scans & Email Reports** — Automate your SEO monitoring with Daily, Weekly, or Monthly background WP-Cron audits. Receive a formatted HTML report directly in your inbox (supports multiple recipients).
* **Dynamic XML Sitemaps** — Automatically generate `/sitemap_index.xml`, paginated post/page/taxonomy sub-sitemaps, Google `<image:image>` tags, and a searchable XSLT stylesheet.
* **Redirect Manager & 404 Monitor** — Track 404 Not Found hits, create 301/302/307 redirects with one click, and enable automatic 301 redirects when a published post slug changes.
* **Per-Post Robots & Canonical Controls** — Set `noindex` and `nofollow` per post/page via the editor SEO Robots meta box, plus custom canonical URLs and `wp_robots` integration.
* **WooCommerce SEO Integration** — Automatically injects Product Schema (JSON-LD) and OpenGraph pricing tags for WooCommerce products.
* **Local Business SEO** — Configure your business name, address, phone, and type to automatically generate LocalBusiness JSON-LD Schema.
* **Advanced Schema Builder** — Craft custom JSON-LD Schema directly on your posts and pages. Automatically detects and builds Schema for WordPress FAQ blocks (including Yoast and Rank Math FAQ blocks).
* **Image SEO Optimizer** — Automatically injects missing `alt` attributes into images within your content based on the post title or SEO title.
* **Granular AI Bot Blocker** — Opt-in `robots.txt` controls letting you block specific AI training and search crawlers individually.
* **Breadcrumbs System** — Output SEO-friendly breadcrumbs and BreadcrumbList schema via `[frank_seo_breadcrumbs]` shortcode.
* **Google Analytics 4 & Search Console** — Paste your GA4 Measurement ID and Google Search Console verification code directly in Settings.
* **Audit History, Bulk Actions & Reset** — Logs every scan and status change with timestamps, supports bulk delete and Fixed/Ignored statuses, and includes a full plugin reset option in Danger Zone.

= SEO Audit =

* Run a global audit of all published posts and pages in one click, or schedule automatic scans daily, weekly, or monthly.
* Each page receives a SEO score between 0 and 100, with a breakdown of detected errors, warnings, and notices — such as missing meta titles, missing meta descriptions, heading structure problems, and missing image alt attributes.
* Track internal and outbound links on every audited page, including HTTP status verification, so broken links and 404 responses are caught early.
* Scans run asynchronously in the background: you can navigate away while the audit continues, watch live progress, or cancel a scan at any time.
* Receive an HTML audit report by email when scheduled scans finish, with support for multiple recipients.
* Review audit history with timestamps, re-scan a single page on demand, and use bulk actions to delete audits or mark issues as Fixed or Ignored.

= Schema Markup =

* Generate LocalBusiness JSON-LD schema from your business name, address, phone number, and business type.
* Output WooCommerce Product schema (JSON-LD) and OpenGraph product pricing tags automatically on product pages.
* Create custom JSON-LD schema for individual posts and pages.
* Detect WordPress FAQ blocks (including Yoast and Rank Math FAQ blocks) and generate matching FAQ schema automatically.

= Meta Tags and Social Sharing =

* Fix missing or duplicated meta titles and meta descriptions flagged by the audit using the built-in editors.
* Override OpenGraph and Twitter card tags per page through the social media settings screen.

= Sitemaps and Indexing =

* Generate a dynamic XML sitemap that stays up to date as you publish new content, helping Google and Bing discover and index your pages.
* Output SEO-friendly breadcrumbs for site navigation and search engine understanding.

= Redirects and Error Monitoring =

* Log 404 Not Found requests as they happen and create 301 permanent redirects to recover traffic from moved or deleted URLs.

= AI SEO Automation =

* Configure your Google Gemini API key and preferred **AI Writing Style / Tone** in **Settings → AI Assistant**.
* Inside the post/page editor sidebar, click **Generate with AI** to automatically create SEO-friendly titles and meta descriptions, or click **Suggest Keywords** to get keyword ideas from your content.
* Use **Bulk AI Generation** to populate missing SEO titles and meta descriptions across up to 5 posts/pages at a time.
* Open the **Competitor Analysis** tab on the Dashboard to audit a competitor URL and generate a prioritized AI action plan.

= Additional Tools =

* Fill in missing image alt attributes automatically, using the post title or SEO title as the fallback value.
* Optionally block specific known AI scraper bots from crawling your site via `robots.txt`.
* Exclude specific URL wildcard patterns from audits and throttle link checks using the Crawl Interval setting.
* Enable or disable each major integration individually in Settings.

= Dashboard =

* All tools run in a single-page admin dashboard built with React, including light/dark mode, sortable tables, column visibility controls, score-range filtering, and a visual scan progress bar.
* The scanner and dashboard operate in the admin area; public-facing pages only receive the generated meta tags, schema output, and sitemap files described above.

= How It Works =

1. Navigate to **Frank SEO Audit** in your WordPress admin sidebar.
2. Click **Run Global Audit** to crawl your published content, or set up a scheduled scan in the settings.
3. Review SEO scores, errors, warnings, and link statuses in the dashboard table.
4. Open **View Details** on any page for the full issue and link breakdown.
5. Fix issues with the built-in meta editors, or mark them as ignored to track remediation progress.

= Optional Pro Add-on (Frank SEO Checker Pro) =

If you install **Frank SEO Checker Pro**, it seamlessly integrates into this same React dashboard and unlocks:

* **llms.txt Generator (AEO / GEO Readiness)** — Serves a dynamic `/llms.txt` directory (no FTP required) with customizable brand title, summary, post types, categories, and live preview. Helps AI search engines like ChatGPT, Claude, Perplexity, and Google AI Overviews discover and cite your best pages.
* **Visual robots.txt Editor** — Edit your virtual `robots.txt` directly from **Pro Tools** with live effective output preview and a one-click **Insert Sitemap URL** helper while safely preserving XML Sitemap lines.
* **Instant Indexing (IndexNow)** — Auto-generates an API key and serves `/{key}.txt` automatically. Pings Bing, Yandex, Naver, and IndexNow partners the moment you publish or update posts, plus manual URL submission, **Ping 10 Recent Posts**, and a live submission log table.
* **One-Click SEO Importer / Migrator** — Detects existing metadata from **Yoast SEO**, **Rank Math SEO**, **All in One SEO (AIOSEO)**, and **SEOPress** and safely imports SEO titles, meta descriptions, focus keywords, canonical URLs, and `noindex` flags (with an optional overwrite toggle) without deleting old plugin data.
* **AI One-Click Magic Fix** — Directly inside **SEO Reports → Content & Duplicates**, click **AI Fix** on any competing page to auto-generate and save a unique SEO title or meta description using your active AI provider (Gemini, OpenAI, Claude, or Custom endpoint).
* Plus Orphan Pages, Link Coverage, Anchor Text Quality, Link Density, Click Depth & Topic Clusters, Link Suggestions with bulk apply/undo, Bulk URL Link Replacer & Broken-Link Inline Fixer, 8 CSV Exports, and White-Label Printable Executive Reports.

= Privacy =

Core SEO auditing, sitemaps, schema, and redirects run locally on your own server. No content leaves your site automatically.

* **Google Gemini AI (Optional):** Only when an administrator adds a Gemini API key in Settings and explicitly clicks an AI action (single/bulk title & description generation or competitor strategy), the page title, content excerpt, focus keyword, and competitor URL are sent to the Google Gemini API (`generativelanguage.googleapis.com`). Results are cached locally for 12 hours.
* **Competitor Audits:** Fetching a competitor page makes a direct HTTP request from your server to that URL.
* **404 Monitor:** Stores the requested URL, hit count, referer, and user agent so redirects can be created; IP addresses are not stored.
* **Google Analytics 4:** Activates only if you enter a GA4 Measurement ID in Settings.

== Installation ==

1. In your WordPress admin, go to Plugins > Add New, search for "Website SEO Checker", then click Install Now. Alternatively, upload the `frank-website-seo-checker-and-audit` folder to the `/wp-content/plugins/` directory.
2. Activate the plugin through the **Plugins** menu in WordPress.
3. Navigate to **Frank SEO Audit** in the admin sidebar to begin auditing.

== Build Instructions ==

The source code for the React single-page application is included inside the plugin package under the `app/` directory. If you wish to study, modify, or compile the JavaScript and CSS assets, follow these steps:

1. Navigate to the `app/` directory:
   `cd app`
2. Install npm dependencies:
   `npm install`
3. Compile the production bundles to `assets/dist/`:
   `npm run build`
4. For interactive development with hot module replacement (HMR), run:
   `npm run dev`

== Frequently Asked Questions ==

= What post types does the plugin audit? =
All published **posts** and **pages** are audited by default.

= How is the SEO score calculated? =
Each page starts at 100 points. Points are deducted per detected issue: -15 for each error, -5 for each warning, and -2 for each notice. The final score is clamped between 0 and 100.

= Is this plugin compatible with my theme and page builders? =
Yes. The plugin works independently of your theme and is compatible with Gutenberg, Elementor, Divi, Beaver Builder, and other major WordPress page builders.

= Does this plugin work with WooCommerce? =
Yes. When WooCommerce products are detected, the plugin outputs Product schema (JSON-LD) and OpenGraph pricing metadata automatically.

= Will this plugin slow down my website? =
Scanning runs asynchronously in the WordPress admin, so audits continue in the background even if you close the tab. Public-facing pages receive only generated output such as meta tags, schema markup, and the XML sitemap.

= Can I use this plugin alongside other SEO plugins? =
You can, but it is not recommended. Running multiple SEO plugins together can produce duplicate meta tags and conflicting schema markup, which may confuse search engines. If you switch from another SEO plugin (such as Yoast, Rank Math, or AIOSEO), disable its overlapping modules first.

= Do I need to be an SEO expert to use this plugin? =
No. The audit lists each issue with a clear explanation of what to fix, so beginners can work through errors and warnings step by step.

= Is there a premium or "Pro" version I have to pay for? =
No. All features — including Local Business schema, WooCommerce integration, schema generation, sitemaps, and redirects — are included in the free version.

= Does it automatically generate a sitemap? =
Yes. The plugin includes a dynamic XML sitemap engine that keeps an up-to-date map of your content for Google, Bing, and other search engines.

= Can I re-audit a single page? =
Yes. On the page details screen you can re-scan an individual page without running a full global audit.

= How do the AI SEO features work and what can they automate? =
When you add your own Google Gemini API key in **Settings → AI Assistant**, the plugin can automatically generate SEO meta titles and meta descriptions (both in the single post/page editor sidebar and in bulk for up to 5 pages at once), suggest focus keywords from your content, and create prioritized AI action plans from Competitor Analysis audits. You can also choose the AI writing tone/style in Settings.

= Do I need a paid AI subscription to use this plugin? =
No. All core SEO features (audits, broken link checking, XML sitemaps, schema markup, redirects, 404 monitor, breadcrumbs, and image alt optimization) work 100% without any API key. The AI features use a Bring-Your-Own-Key (BYOK) model and work with Google Gemini's free-tier API key as well as paid keys.

= Can I control search engine indexing (noindex / nofollow) per post or page? =
Yes. Each post and page includes a **Frank SEO Robots** meta box in the editor where you can toggle `noindex` and `nofollow`, plus configure custom canonical URLs and social metadata.

= Does this plugin send my website data to external servers? =
Core auditing runs locally on your own server. Website content is only sent externally when you explicitly configure a Google Gemini API key and click an AI action (in which case the page title, excerpt, focus keyword, or competitor URL is sent to `generativelanguage.googleapis.com`), or if you optionally enable Google Analytics 4 by entering your GA4 ID.

= How does the AI Bot Blocker work? =
The AI Bot Blocker is opt-in (off by default). When enabled in Settings, you can select specific AI training and search crawlers (such as GPTBot, ClaudeBot, Google-Extended, CCBot, Bytespider, etc.) to disallow in your site's `robots.txt`. Compliance depends on each bot respecting `robots.txt` directives.

= What PHP version is required? =
PHP 7.4 or higher.

== Screenshots ==

1. SEO analysis overview dashboard with per-page audit scores
2. Global audit configuration options
3. Audit scheduling and email report preferences
4. Global feature integration toggles in Settings

== Changelog ==

= 1.2.3 =
* [2026-12-22]
* Fix: Resolved WordPress Plugin Check errors and warnings across `readme.txt` (limited tags to 5, shortened Short Description to 136 chars, updated `Tested up to: 7.2`), `class-frank-seo-meta-renderer.php` (enqueued GA4 properly with `wp_enqueue_script` / `wp_add_inline_script` and proper escaping), `class-frank-seo-admin.php` (safe `type="module"` script tag replacement + nonce-verification comments), `frank-website-seo-checker-and-audit.php` (`gmdate()`, prepared `SHOW TABLES LIKE`, removed discouraged `load_plugin_textdomain()`), `class-frank-seo-redirect-manager.php` (`wp_safe_redirect()` with `allowed_redirect_hosts`), `class-frank-seo-rest-api.php`, and `class-frank-seo-sitemap.php`.
* Feature: Added **Free vs Pro** comparison page and **Upgrade to Pro** callout in the sidebar (`FreeVsPro.jsx`, hidden automatically when Pro is active).
* Docs: Documented **AI SEO Checker Pro v3.1.0** features (`llms.txt`, Visual `robots.txt` Editor, IndexNow, One-Click SEO Migrator, AI Magic Fix) in `readme.txt` and `How To Use -> Pro Features`.

= 1.2.2 =
* [2026-12-21]
* UI/UX: Added wave skeleton shimmer loading states (`PageSkeleton`) across Dashboard, Pro Reports, Audit History, Redirects, 404 Monitor, XML Sitemap, Settings, and Page Detail screens.
* Fix: Resolved background scan stalls on live HTTPS servers by increasing loopback chunk dispatch timeout from `0.01s` to `1.5s`, adding `frank_seo_scan_chunk_lock` mutex protection, `updated_at` tracking, and self-healing poll recovery in `get_scan_progress()` plus clean `Cancel Scan` handling.
* Feature: Added **Email Report Frequency** (`Daily`, `Weekly`, `Monthly`) selector in Settings -> Email & Report Preferences backed by a dedicated `frank_seo_scheduled_email` WP-Cron hook.
* Feature: Integrated Pro Reports (`frank-seo-pro-reports`) into the unified React + MUI SPA shell with logical sidebar workflow order, `PRO` badges, synchronized horizontal tabs & WP admin submenu highlighting, self-explanatory KPI hints across all Pro tabs, and a dedicated **Pro Features** documentation tab with improved readability typography in **How To Use**.
* [2026-12-17]
* Fix: Removed unwanted dark backdrop overlay on dropdown menus (`MuiBackdrop-root:not(.MuiBackdrop-invisible)`), removed double focus rings on menu items, and scoped MUI Popover/Menu/Modal/Popper portals inside `#frank-seo-audit-root` so selects render cleanly in both light and dark modes.
* Fix: Fixed collapsible sidebar rail (`64px` collapsed width, MUI section icons, restored `📊` brand icon, bold `Frank SEO` branding with `v1.2.2` header pill badge, and eliminated top sticky gap via `overflow-x: clip`).
* Fix: Restored Global Audit scan progress bar fill visibility by removing the `--accent-gradient: none` override.
* Fix: Redirect Manager now executes configured 301/302/307 rules on all matching front-end requests (both 404 and live pages) and automatically normalizes pasted full URLs and WordPress subdirectory paths on save.
* Improvement: Converted Sitemap `Copy URL` and `Test in Browser` links into proper outlined/contained buttons, made Settings `Apply Configurations` sticky across the full page height, styled `Reset Plugin Data` with solid danger red, and opened `Edit This Page` in a new tab.
* Improvement: Replaced native browser `window.confirm` popups in 404 Monitor and Redirects with styled MUI confirmation dialogs.
* Docs: Updated `readme.txt` and `README.md` with AI-enabled SEO features, Privacy disclosure, missing settings documentation, and AI + SEO FAQs.

= 1.2.1 =
* [2026-12-17]
* UI/UX: Redesigned the admin SPA dashboard, navigation rail, and editor sidebar with a refined layout, bundled Wix Madefor fonts, and synced WordPress submenu highlighting.
* Feature: Added automatic Gemini Flash model discovery with fallback and rate-limit handling, bulk AI meta generation, AI keyword suggestions, and AI competitor strategy generation.
* Feature: Added a per-post SEO Robots Meta Box (noindex/nofollow), `wp_robots` filter integration, and `get_canonical_url` filtering.
* Improvement: Enforced audit settings (`checkMetaData`, `checkAltTags`, `checkBrokenLinks`, `crawlInterval`, `excludePatterns`, `xmlSitemaps`) in the scanner and added 25-second time budgeting for scheduled cron scans.
* Improvement: Updated AI Bot Blocker to be opt-in by default with granular per-crawler controls and safe `robots.txt` sanitization.
* Fix: Replaced deprecated `mb_convert_encoding` HTML-ENTITIES usage for PHP 8.2+ compatibility, added deactivation cron/queue cleanup, and loaded the plugin textdomain.
* Privacy: Added WordPress Privacy Policy content disclosure for AI actions and 404 monitoring.
* Tested plugin with WordPress v7.1.2.

= 1.2.0 =
* [2026-09-25]
* Feature: Complete enterprise-grade XML Sitemap Engine with automated sitemap index (/sitemap_index.xml) and paginated sub-sitemaps (e.g. post-sitemap1.xml).
* Feature: Dedicated first-class "XML Sitemap" sidebar navigation tab and WordPress admin submenu for seamless configuration.
* Feature: Smart transient caching (frank_seo_sm_*) with instant dynamic flushing on content publish, edit, or trash (save_post, transition_post_status, deleted_post).
* Feature: Specialized Google Image Sitemap extraction parsing <image:image> tags from featured images, inline content photos, and WooCommerce product galleries.
* Feature: Automatic term sitemaps for Categories, Tags, and custom taxonomies with soft-404 filtering (only terms with count > 0).
* Feature: Robust auto-sync logic filtering out 'noindex' URLs, drafts, password-protected items, and 301/302 redirects.
* Feature: Branded, interactive XSLT stylesheet (assets/sitemap.xsl) with dark/light mode and real-time client-side search filtering.
* Feature: Developer extensibility hooks including frank_seo_sitemap_url_entry, frank_seo_sitemap_post_types, frank_seo_sitemap_taxonomies, frank_seo_sitemap_index_items, and frank_seo_sitemap_items_per_page.

= 1.1.1 =
* [2026-08-24]
* Tested plugin with latest WordPress v7.1

= 1.1.0 =
* [2026-06-11]
* Passed comprehensive WordPress Plugin Review Guidelines compliance audit.
* Refactored readme.txt for high SEO visibility with keyword-rich feature descriptions.
* Added a detailed "Frequently Asked Questions" section covering top SEO questions.

= 1.0.9 =
* [2026-06-10]
* Refactored the scanning process to run entirely as an asynchronous background job, preventing timeouts when switching browser tabs.
* Updated dashboard UI to intelligently poll and resume scanning progress if the user navigates away and comes back.

= 1.0.8 =
* [2026-06-10]
* Added a collapse toggle button to the main dashboard sidebar for a cleaner UI experience.

= 1.0.7 =
* [2026-06-10]
* Added "Global Features Integration" toggles in Settings so admins can easily disable major components.
* Updated "Comparison" tab to showcase newly added features.

= 1.0.6 =
* [2026-06-10]
* Added WooCommerce SEO tags (Product Schema and OpenGraph Pricing).
* Added Local Business SEO settings and Auto-Schema Generation.
* Added Advanced Social Media Override UI (OpenGraph/Twitter).
* Added Missing Image Alt Tag Auto-injector (`the_content` filter).
* Added Custom JSON-LD Schema builder for posts/pages.
* Added WordPress FAQ blocks Auto-Schema Generation (Yoast & Rank Math detection).

= 1.0.5 =
* June 9, 2026
* Added a detailed "How To Use" documentation submenu page.
* Added a competitive "Comparison" submenu page.
* Fixed a critical Minified React Error #31 by decoupling the Dashboard React 19 app from WordPress's native React 18 element global.
* Fixed a styling bug where popup dialogs, inputs, and dropdown menus had unreadable white backgrounds in dark mode by applying a global Material UI ThemeProvider.
* Fixed a crash in the 404 Monitor page during redirect creation.

= 1.0.4 =
* Added a persistent Light/Dark mode switcher option to the admin dashboard header.
* Persisted selection across sessions using localStorage.
* Supported automated dark mode fallback based on system preferences.

= 1.0.3 =
* Added scan-completion email report setting to notify the admin with audit metrics.
* Added automated scheduled scans with Daily, Weekly, and Monthly background WP Cron options.
* Set Monthly background runs as the default frequency.
* Enabled multiple email recipients via a comma-separated setting.
* Created "Email & Report Preferences" UI card in settings.

= 1.0.2 =
* Resolved 20-page crawl limit to scan all published content.
* Implemented batch-based crawl processing to prevent timeouts.
* Added a beautiful visual scan progress bar (0-100%).
* Added "Cancel Scan" button to abort audits in real-time.
* Respected delay rate settings during scanning.

= 1.0.1 =
* Fixed dialog readability issues by making backgrounds solid and adding backdrop blur.
* Updated WP Admin menu and page title to "Frank SEO Checker & Audit".
* Version bump.

= 1.0.0 =
* Initial release.
* On-page SEO audit with score calculation.
* Inbound and outbound link tracking with HTTP status verification.
* Audit history with user attribution.
* React + Material UI admin dashboard.
* Column visibility toggle for the pages table.
* Bulk delete support.
* Sorting and score-range filtering.
* Settings panel with crawl configuration.

== Upgrade Notice ==

= 1.2.2 =
UI/UX polish (dropdowns, collapsible icon rail, progress bar, sticky Settings action card, styled confirmation dialogs), live & normalized Redirect Manager fixes, and updated AI SEO documentation.

= 1.2.1 =
Major UI/UX refresh, Gemini AI bulk meta & keyword/strategy tools, per-post Robots meta box, granular AI Bot Blocker, and audit/cron stability fixes. Tested up to WordPress 7.1.2.

= 1.2.0 =
Major release introducing the standalone, high-performance XML Sitemap module with dedicated dashboard tab, Google Image sitemaps, pagination, and dynamic caching.

= 1.1.0 =
Readme documentation refresh with expanded FAQs covering setup, scoring, privacy, and compatibility.

= 1.0.9 =
Major refactor for the global audit scanner. It now runs as a stable asynchronous background job, fixing timeout and tab-switching issues.

= 1.0.5 =
Introduces the new "How To Use" and "Comparison" pages, plus major stability and dark mode UI fixes for the React dashboard.

= 1.0.4 =
Introduces a custom theme switcher toggle for Light/Dark modes in the dashboard header.

= 1.0.3 =
Introduces email reporting settings (manual completion reports & scheduled background runs), custom recipient emails list, and schedules.

= 1.0.2 =
Adds batch-based crawl processing, real-time visual progress bar, cancel button, and removes the 20-page limit.

= 1.0.1 =
Minor update fixing dialog readability issues and naming consistency.

= 1.0.0 =
Initial release — install to begin auditing your site's on-page SEO.
