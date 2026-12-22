# Frank Website SEO Checker And Audit

![Version](https://img.shields.io/badge/version-1.2.3-blue.svg)
![WordPress](https://img.shields.io/badge/WordPress-5.8+-blue.svg)
![PHP](https://img.shields.io/badge/PHP-7.4+-blue.svg)
![License](https://img.shields.io/badge/license-GPLv2-green.svg)

**Frank Website SEO Checker And Audit** is an **AI-enabled WordPress SEO plugin** with a modern, single-page application (SPA) dashboard inside your WordPress admin. It automates on-page SEO audits, generates SEO meta titles, descriptions, and competitor strategies using Google Gemini AI (BYOK), and outputs JSON-LD schema, XML sitemaps, robots directives, breadcrumbs, and 301/302/307 redirects without slowing down your server.

## ✨ Key Features

- **AI Meta Title & Description Generator (Gemini AI)** — Automatically generate SEO titles and meta descriptions in the editor sidebar or in bulk (up to 5 pages per batch) with customizable writing tone/style and 12-hour caching.
- **AI Keyword Suggestions & Competitor Strategy** — Extract focus keyword suggestions from content and generate prioritized AI action plans from Competitor Analysis audits.
- **Smart Gemini Flash Model Discovery** — Automatically discovers and caches available Gemini Flash models with fallback and rate-limit protection.
- **Asynchronous Background Auditing** — Scan hundreds of pages automatically in the background without worrying about browser timeouts or tab-switching interruptions.
- **Real-Time SEO Score (0–100%)** — Each page receives an automated SEO health score based on detected errors, warnings, and notices.
- **Deep Issue & Link Audit** — Identifies missing meta titles, meta descriptions, heading structure problems, missing alt tags, and verifies internal/outbound HTTP link statuses with crawl interval throttling and wildcard URL exclusions.
- **Dynamic XML Sitemaps** — Generates `/sitemap_index.xml`, paginated sub-sitemaps, Google `<image:image>` tags, non-empty taxonomy sitemaps, and a searchable XSLT stylesheet.
- **Redirect Manager & 404 Monitor** — Logs 404 hits, creates 301/302/307 redirects, and auto-creates 301 redirects when published post slugs change.
- **Per-Post Robots & Canonical Controls** — Editor Robots meta box (`noindex` / `nofollow`), `wp_robots` integration, and custom canonical URLs.
- **Schema Markup, Image SEO & Breadcrumbs** — LocalBusiness JSON-LD, WooCommerce Product schema, FAQ block auto-schema, automatic missing image `alt` injection, and `[frank_seo_breadcrumbs]` shortcode.
- **Granular AI Bot Blocker** — Opt-in `robots.txt` controls for blocking specific AI training/search crawlers individually.
- **Audit History, Scheduling & Email Reports** — Logs scans and issue status changes with timestamps; supports Daily/Weekly/Monthly WP-Cron scans and multi-recipient HTML email reports.
- **Modern UI** — Clean React + Material UI interface featuring Light & Dark Mode, collapsible icon rail, sortable/filterable tables, and a Danger Zone full reset option.

## 🚀 Installation

1. Download the plugin package.
2. Upload the `frank-website-seo-checker-and-audit` folder to your `/wp-content/plugins/` directory.
3. Activate the plugin through the **Plugins** menu in WordPress.
4. Navigate to **Frank SEO Audit** in the admin sidebar.
5. Click **Run Global Audit** to begin your first background crawl!

## 🛠 Tech Stack

| Layer      | Technology                            |
|------------|---------------------------------------|
| Backend    | PHP (OOP), WordPress REST API, Async  |
| Database   | MySQL / MariaDB (custom tables)       |
| Frontend   | React 18, Vite, Material UI (MUI)     |
| Build      | Vite → `assets/dist/`                 |

## 📁 Project Structure

```
frank-website-seo-checker-and-audit/
├── frank-website-seo-checker-and-audit.php  # Main plugin file
├── readme.txt                               # WordPress.org readme
├── README.md                                # GitHub documentation
├── includes/
│   ├── class-frank-seo-activator.php        # DB table creation on activation
│   ├── class-frank-seo-admin.php            # Admin menu & asset enqueueing
│   ├── class-frank-seo-auditor.php          # Core crawl & audit engine
│   └── class-frank-seo-rest-api.php         # REST API endpoints & Async queues
├── app/                                     # React SPA source
│   ├── src/
│   │   ├── pages/                           # Dashboard, PageDetail, History, Settings
│   │   ├── api.js                           # REST API client
│   │   └── App.jsx                          # Router & layout shell
│   ├── package.json
│   └── vite.config.js
└── assets/
    └── dist/                                # Production build output (tracked)
```

## 💻 Development & Building

The source code for the React single-page application is included inside the plugin package under the `app/` directory. 

### Prerequisites
- Node.js 18+
- npm or yarn

### Setup Instructions

```bash
# Clone into your plugins directory
cd wp-content/plugins/
git clone https://github.com/FARAZFRANK/website-seo-checker-and-audit.git frank-website-seo-checker-and-audit

# Install frontend dependencies
cd frank-website-seo-checker-and-audit/app
npm install

# Build for production
npm run build

# Run dev server with Hot Module Replacement (HMR)
npm run dev
```

The Vite build automatically outputs the compiled JavaScript and CSS to the `assets/dist/` folder, which is enqueued by the WordPress backend.

## 🔌 REST API Endpoints

All endpoints require `manage_options` capability (admin only).

| Method   | Endpoint                              | Description                 |
|----------|---------------------------------------|-----------------------------|
| `GET`    | `/frank-seo/v1/summary`              | Dashboard summary stats     |
| `GET`    | `/frank-seo/v1/pages`                | List audited pages          |
| `GET`    | `/frank-seo/v1/pages/{id}`           | Page audit details          |
| `POST`   | `/frank-seo/v1/scan/start-background`| Initiate background scan    |
| `GET`    | `/frank-seo/v1/scan/progress`        | Poll scan progress          |
| `POST`   | `/frank-seo/v1/scan/process-chunk`   | Internal async processor    |
| `DELETE` | `/frank-seo/v1/pages/{id}`           | Delete page audit           |
| `POST`   | `/frank-seo/v1/pages/bulk-delete`    | Bulk delete audits          |
| `POST`   | `/frank-seo/v1/issues/{id}/status`   | Update issue status         |
| `GET`    | `/frank-seo/v1/settings`             | Get plugin settings         |
| `POST`   | `/frank-seo/v1/settings`             | Update plugin settings      |
| `POST`   | `/frank-seo/v1/seo-ai/generate`      | AI meta title & description |
| `POST`   | `/frank-seo/v1/seo-ai/bulk`          | Bulk AI meta generation     |
| `POST`   | `/frank-seo/v1/seo-ai/keywords`      | AI keyword suggestions      |
| `POST`   | `/frank-seo/v1/competitor-strategy`  | AI competitor action plan   |
| `GET/POST` | `/frank-seo/v1/redirects`          | List or save redirect rules |
| `GET`    | `/frank-seo/v1/logs-404`             | List 404 monitor logs       |
| `GET`    | `/frank-seo/v1/sitemap/metadata`     | XML sitemap status & stats  |

## 📊 Score Calculation

```
Score = 100 - (Errors × 15) - (Warnings × 5) - (Notices × 2)
```
*Note: The score is securely clamped between 0 and 100.*

## 📝 Changelog

### 1.2.3 (2026-12-22)
- **Plugin Check Fixes**: Limited `readme.txt` tags to 5, shortened Short Description to 136 chars, updated `Tested up to: 7.2`, properly enqueued GA4 (`wp_enqueue_script` + `wp_add_inline_script`), replaced raw `<script>` string construction in `add_module_type_attribute()`, switched to `gmdate()`, prepared `SHOW TABLES LIKE`, removed discouraged `load_plugin_textdomain()`, switched redirects to `wp_safe_redirect()` with `allowed_redirect_hosts`, and added clean PHPCS annotations for direct table reads.
- **Free vs Pro Comparison Page**: Added `FreeVsPro.jsx` comparison table and **Upgrade to Pro** callout (hidden automatically when Pro is active).
- **Pro v3.1.0 Documentation**: Documented `llms.txt`, Visual `robots.txt` Editor, IndexNow, One-Click SEO Migrator, and AI Magic Fix in `readme.txt` and `How To Use -> Pro Features`.

### 1.2.2 (2026-12-21)
- **Skeleton Shimmer Loaders**: Added wave skeleton shimmer loading states (`PageSkeleton`) across Dashboard, Pro Reports, Audit History, Redirects, 404 Monitor, XML Sitemap, Settings, and Page Detail screens.
- **Background Scan Self-Healing Fix**: Fixed live-site scan stalls by increasing HTTPS loopback dispatch timeout (`0.01s` → `1.5s`), adding `frank_seo_scan_chunk_lock` mutex protection, `updated_at` tracking, automatic poll recovery in `get_scan_progress()`, and clean `Cancel Scan` handling.
- **Email Report Frequency**: Added `Daily`, `Weekly`, and `Monthly` frequency selection under **Email & Report Preferences** backed by the `frank_seo_scheduled_email` WP-Cron hook.
- **Pro SPA Integration & Docs**: Unified Pro Reports into the React + MUI shell with logical sidebar & horizontal tab order, synchronized WP admin submenu highlighting, self-explanatory KPI hints, and a **Pro Features** documentation tab with upgraded readability typography in **How To Use**.
- **Dropdown & Portal Fixes**: Restricted `.MuiBackdrop-root` overlay to modals only, cleaned up menu item focus rings, and scoped MUI `Popover`/`Menu`/`Modal`/`Popper` portals inside `#frank-seo-audit-root` for solid light/dark surface rendering.
- **Collapsible Sidebar & Branding**: Fixed collapsed sidebar width (`64px`), added MUI section icons, restored the `📊` collapsed brand icon, moved the `v1.2.2` pill badge into the bold `Frank SEO` header, and removed the top sticky gap (`overflow-x: clip`).
- **Progress Bar & Buttons**: Restored Global Audit scan progress bar fill visibility, converted Sitemap `Copy URL` / `Test in Browser` links into buttons, made Settings `Apply Configurations` sticky across the full page height, styled `Reset Plugin Data` with solid danger red, and opened `Edit This Page` in a new tab.
- **Styled Confirmation Dialogs**: Replaced native browser `window.confirm` popups in 404 Monitor and Redirects with styled MUI confirmation dialogs.
- **Redirect Manager Fixes**: Enabled configured redirects on all matching front-end URLs (live and 404) and normalized pasted full URLs + WordPress subdirectory prefixes in `save_redirect()`.
- **Documentation**: Updated `readme.txt` and `README.md` with AI SEO automation details, Privacy disclosure, and AI + SEO FAQs.

### 1.2.1 (2026-12-17)
- **UI/UX Redesign**: Refreshed the admin SPA dashboard, navigation rail, and Gutenberg/editor sidebar with a cleaner editorial layout, bundled Wix Madefor typography, and synced WordPress submenu highlighting.
- **AI SEO & Gemini Engine**: Added automatic Gemini Flash model discovery with fallback/rate-limit handling, bulk AI meta generation (`/seo-ai/bulk`), AI keyword suggestions (`/seo-ai/keywords`), and AI competitor strategy generation (`/competitor-strategy`).
- **Robots & Meta Box**: Added a per-post SEO Robots Meta Box (`noindex` / `nofollow`), `wp_robots` integration, and `get_canonical_url` filtering.
- **Auditor & Cron Fixes**: Enforced `checkMetaData`, `checkAltTags`, `checkBrokenLinks`, `crawlInterval`, `excludePatterns`, and `xmlSitemaps` settings during audits; added 25s cron execution budgeting, PHP 8.2+ `DOMDocument` UTF-8 compatibility, and clean deactivation hook cleanup.
- **Granular AI Bot Blocker**: Made AI Bot Blocker opt-in by default with per-crawler controls and safe `robots.txt` sanitization.
- **Privacy & i18n**: Added WordPress Privacy Policy content disclosure (`wp_add_privacy_policy_content`) and textdomain loading (`frank_seo_load_textdomain`).
- **Compatibility**: Tested up to WordPress 7.1.2.

### 1.2.0 (2026-09-25)
- **Feature (XML Sitemap Engine)**: Added high-performance XML sitemap index (`/sitemap_index.xml`) with automatic chunk pagination (100–2,000 URLs).
- **UI/UX**: Dedicated first-class "XML Sitemap" sidebar navigation tab and WordPress admin submenu for easy configuration.
- **Performance (Caching)**: Smart transient caching (`frank_seo_sm_*`) dynamically flushed on content save/update/delete.
- **Image Sitemaps**: Automated `<image:image>` extraction for featured images, inline content photos, and WooCommerce product gallery media.
- **Taxonomies**: Non-empty term sitemaps (`count > 0`) preventing Google soft-404 errors.
- **Auto-Sync & Filtering**: Automatically honors `noindex` robots flags, search engine visibility settings, redirects (301/302), and draft states.
- **Styling**: Modern, branded XSLT template (`assets/sitemap.xsl`) with live client-side search filtering.
- **Extensibility**: Added developer filter hooks (`frank_seo_sitemap_url_entry`, `frank_seo_sitemap_post_types`, `frank_seo_sitemap_taxonomies`, `frank_seo_sitemap_index_items`, `frank_seo_sitemap_items_per_page`).

### 1.1.1 (2026-08-24)
- Tested plugin with latest WordPress v7.1

### 1.1.0 (2026-06-11)
- **Compliance**: Passed comprehensive WordPress Plugin Review Guidelines compliance audit.
- **Documentation**: Refactored readme.txt for high SEO visibility with keyword-rich feature descriptions.
- **Support**: Added a detailed "Frequently Asked Questions" section covering top SEO questions.

### 1.0.9 (2026-06-10)
- **Feature**: Refactored the scanning process to run entirely as an asynchronous background job, preventing timeouts when switching browser tabs.
- **Enhancement**: Updated dashboard UI to intelligently poll and resume scanning progress if the user navigates away and comes back.

### 1.0.8
- Added a collapse toggle button to the main dashboard sidebar for a cleaner UI experience.

### 1.0.7
- Added "Global Features Integration" toggles in Settings so admins can easily disable major components.
- Updated "Comparison" tab to showcase newly added features.

### 1.0.6
- Added WooCommerce SEO tags (Product Schema and OpenGraph Pricing).
- Added Local Business SEO settings and Auto-Schema Generation.
- Added Advanced Social Media Override UI (OpenGraph/Twitter).
- Added Missing Image Alt Tag Auto-injector (`the_content` filter).
- Added Custom JSON-LD Schema builder for posts/pages.
- Added WordPress FAQ blocks Auto-Schema Generation.

## 📄 License

GPLv2 or later — [License](https://www.gnu.org/licenses/gpl-2.0.html)
