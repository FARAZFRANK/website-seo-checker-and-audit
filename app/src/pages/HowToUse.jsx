import React, { useState } from 'react';
import { Box, Typography, Tabs, Tab, Accordion, AccordionSummary, AccordionDetails, Button, Link } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HistoryIcon from '@mui/icons-material/History';
import SwapCallsIcon from '@mui/icons-material/SwapCalls';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import SettingsIcon from '@mui/icons-material/Settings';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import FindInPageIcon from '@mui/icons-material/FindInPage';
import MapIcon from '@mui/icons-material/Map';
import TuneIcon from '@mui/icons-material/Tune';
import ContactSupportIcon from '@mui/icons-material/ContactSupport';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import AddLinkIcon from '@mui/icons-material/AddLink';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';

function ProTag() {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        px: 0.75,
        py: 0.2,
        borderRadius: '4px',
        bgcolor: 'var(--accent, #2271b1)',
        color: '#ffffff',
        fontSize: '10px',
        fontWeight: 700,
        letterSpacing: '0.05em',
        lineHeight: 1.2,
        verticalAlign: 'middle',
      }}
    >
      PRO
    </Box>
  );
}

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`how-to-tabpanel-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function HowToUse() {
  const [value, setValue] = useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const accordionStyle = {
    mb: 2, 
    background: 'transparent', 
    
    border: '1px solid var(--border)', 
    borderRadius: '12px !important', 
    boxShadow: 'none', 
    '&:before': { display: 'none' }
  };

  return (
    <Box className="how-to-doc" sx={{ fontFamily: 'var(--sans)' }}>
      <Box className="page-head" sx={{ display: 'block' }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: 'var(--text-h)', fontFamily: 'var(--sans)' }}>
          How To Use Frank SEO
        </Typography>
        <Typography variant="body1" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
          Welcome to your complete, easy-to-understand guide for Frank SEO. We've broken down every feature so you can get the best rankings on Google without needing technical knowledge!
        </Typography>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'var(--border)' }}>
        <Tabs 
          value={value} 
          onChange={handleChange} 
          variant="scrollable"
          scrollButtons="auto"
          textColor="inherit"
          indicatorColor="primary"
          sx={{
            '& .MuiTab-root': {
              minWidth: 'auto',
              px: 1.75,
              textTransform: 'none',
              fontWeight: 600
            }
          }}
        >
          <Tab label="Dashboard" />
          <Tab label="Audit history" />
          <Tab label="Redirects" />
          <Tab label="404 monitor" />
          <Tab label="XML sitemap" />
          <Tab label="Settings" />
          <Tab
            label={
              <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                <span>Pro Features</span>
                <ProTag />
              </Box>
            }
          />
          <Tab label="Support" />
        </Tabs>
      </Box>

      {/* =========================================
          DASHBOARD TAB 
      ========================================= */}
      <TabPanel value={value} index={0}>
        <Accordion defaultExpanded sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <FindInPageIcon sx={{ color: '#ec4899' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>AI Competitor Audits (Beat #1 on Google)</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> This is our most powerful tool. It looks at the website currently ranking #1 on Google, compares it to your website, and tells you exactly what you need to change to steal their spot!
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use the options:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '10px' }}><strong>Competitor URL:</strong> Go to Google, search for your keyword, copy the link of the competitor page, and paste it into the URL box in the <strong>Competitor Analysis</strong> tab.</li>
              <li style={{ marginBottom: '10px' }}><strong>Start Comparison:</strong> Audits the competitor page live and compares its SEO score and issues against your site average.</li>
              <li style={{ marginBottom: '10px' }}><strong>AI Action Plan:</strong> Once an AI provider is configured, click <strong>Generate AI strategy</strong> for prioritized steps to outrank that page.</li>
            </ul>
            <Typography variant="body1">
              <strong>Usecase:</strong> Use this whenever you write a new blog post or if you have an old page that is stuck on page 2 of Google and refuses to climb higher.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <AutoAwesomeIcon sx={{ color: 'var(--primary)' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>Gutenberg Page Editor (AI SEO Sidebar)</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> When you are writing a post inside WordPress, click the Frank SEO icon in the top right corner. It opens a sidebar that guides you while you type.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use the options:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '10px' }}><strong>Focus Keyword:</strong> Type the word you want to rank for. The sidebar will instantly check your text and tell you if you've used the word enough times.</li>
              <li style={{ marginBottom: '10px' }}><strong>AI Generate Button (✨):</strong> Don't know how to write a catchy title? Click this button! The AI will read your whole post and write a perfect, click-worthy SEO Title and Description for you.</li>
              <li style={{ marginBottom: '10px' }}><strong>Social Media (OpenGraph):</strong> Want your link to look different when shared on Facebook or X? You can override the social title, social description, and paste a custom Social Image URL here.</li>
              <li style={{ marginBottom: '10px' }}><strong>Advanced Schema Builder:</strong> Paste raw JSON-LD here for recipes, courses, or events. Frank SEO also automatically detects your FAQ blocks (Yoast/RankMath) and turns them into Google FAQ snippets automatically!</li>
              <li style={{ marginBottom: '10px' }}><strong>Index vs NoIndex Toggle:</strong> Leave this on "Index" so Google can find your page. Only turn it to "NoIndex" if it's a private page (like a Thank You page or login screen) that you want to hide from search engines.</li>
            </ul>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <AutoAwesomeIcon sx={{ color: '#f59e0b' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>E-Commerce & Images Automation (Set & Forget)</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Frank SEO automatically works in the background to optimize your WooCommerce products and images without any extra setup.
            </Typography>
            <Typography variant="body1" paragraph><strong>Included Features:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '10px' }}><strong>WooCommerce Product Schema:</strong> Automatically outputs rich snippets for products (Price, Currency, Stock Status, Reviews) so your products look amazing in Google Shopping results.</li>
              <li style={{ marginBottom: '10px' }}><strong>Missing Image SEO:</strong> Forget to add 'Alt' text to your images? Frank SEO safely injects your post title as the Alt text for any empty images, keeping Google happy and improving accessibility.</li>
            </ul>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <MapIcon sx={{ color: '#8b5cf6' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>Automatic XML Sitemap</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> A sitemap is like a map of your website that Google uses to find all your pages. Unlike old plugins that generate a slow physical file, Frank SEO generates your sitemap entirely on-the-fly dynamically. This guarantees it is updated the exact second you publish a new post!
            </Typography>
            <Typography variant="body1" paragraph>
              <strong>How to use it:</strong> Go to the <strong>XML Sitemap tab</strong> in the left sidebar and ensure "Enable XML Sitemap Feature" is toggled ON. You can select exactly which post types and taxonomies to include, enable Google Image sitemaps, and adjust pagination limits. Click "Save Configuration" to update your live sitemaps instantly! 
            </Typography>
            <Typography variant="body1">
              Once saved, you can find your beautiful sitemap by typing <code>yourwebsite.com/sitemap.xml</code> in your browser. Just submit that link to Google Search Console once, and you're done forever!
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <TuneIcon sx={{ color: '#ec4899' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>External Integrations & Core Systems</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Frank SEO includes advanced systems that usually cost $99/yr in other plugins. 
            </Typography>
            <Typography variant="body1" paragraph><strong>Included Premium Features:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '10px' }}><strong>Google Analytics 4 & Search Console:</strong> Paste your measurement ID in Settings, and Frank SEO automatically injects the exact verification and tracking codes securely into your website header. No coding required.</li>
              <li style={{ marginBottom: '10px' }}><strong>AI crawler rules:</strong> Optionally add disallow rules to your <code>robots.txt</code> file to control which AI training crawlers and answer bots can access your content.</li>
              <li style={{ marginBottom: '10px' }}><strong>Auto-Redirects on Slug Change:</strong> Never lose traffic again! If you edit an old blog post and accidentally change its link (slug), Frank SEO automatically creates a 301 Permanent Redirect behind the scenes from the old link to the new link.</li>
              <li style={{ marginBottom: '10px' }}><strong>SEO Breadcrumbs:</strong> You can place the shortcode <code>[frank_seo_breadcrumbs]</code> anywhere on your pages to output a beautiful, Google-friendly breadcrumb trail with full Schema.org JSON-LD markup attached.</li>
            </ul>
          </AccordionDetails>
        </Accordion>
      </TabPanel>

      {/* =========================================
          AUDIT HISTORY TAB 
      ========================================= */}
      <TabPanel value={value} index={1}>
        <Accordion defaultExpanded sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <HistoryIcon sx={{ color: 'var(--text-h)' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>Viewing Audit Status Changes</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Keeps a chronological ledger of SEO issue workflow transitions (such as marking an issue Ignored or Fixed, or reopening it).
            </Typography>
            <Typography variant="body1" paragraph><strong>What each row shows:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '10px' }}><strong>Page &amp; Issue Type:</strong> Identifies the audited post and the exact SEO check that changed status.</li>
              <li style={{ marginBottom: '10px' }}><strong>Transition &amp; Timestamp:</strong> Shows the previous and next status values along with when the change occurred.</li>
            </ul>
            <Typography variant="body1">
              <strong>Usecase:</strong> Keep track of which SEO issues your team resolved or intentionally suppressed during site updates.
            </Typography>
          </AccordionDetails>
        </Accordion>
      </TabPanel>

      {/* =========================================
          REDIRECTS TAB 
      ========================================= */}
      <TabPanel value={value} index={2}>
        <Accordion defaultExpanded sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <SwapCallsIcon sx={{ color: '#10b981' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>URL Redirects Manager</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> If you delete an old post or change its link, visitors will hit a dead end (a 404 error) and Google will penalize your ranking. A redirect safely forwards visitors from the old deleted link to a new working link automatically!
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use the options:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '10px' }}><strong>Source Path:</strong> Type the old, broken link here (e.g. <code>/old-pizza-recipe/</code>).</li>
              <li style={{ marginBottom: '10px' }}><strong>Target Destination:</strong> Type the new working link where you want people to go instead (e.g. <code>/new-pizza-recipe/</code>).</li>
              <li style={{ marginBottom: '10px' }}>
                <strong>Redirect Type (Important!):</strong>
                <ul>
                  <li><strong>301 Permanent (Use this 99% of the time):</strong> Tells Google "I permanently moved this page. Please transfer all my old SEO ranking power to the new link!"</li>
                  <li><strong>302/307 Temporary:</strong> Tells Google "This page is broken today, but it will be back soon, so don't update my SEO rankings." Rarely used.</li>
                </ul>
              </li>
            </ul>
          </AccordionDetails>
        </Accordion>
      </TabPanel>

      {/* =========================================
          404 MONITOR TAB 
      ========================================= */}
      <TabPanel value={value} index={3}>
        <Accordion defaultExpanded sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <ReportProblemIcon sx={{ color: '#f59e0b' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>404 Error Monitor (Broken Links)</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> It silently acts like a security camera for your website. Whenever a real person or a Google Search bot tries to visit a page that doesn't exist, it logs it here.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use the options:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '10px' }}><strong>Hits Column:</strong> Shows how many times people tried to visit that broken link. High numbers mean you are actively losing lots of visitors!</li>
              <li style={{ marginBottom: '10px' }}><strong>Redirect Button:</strong> If you see a broken link with high hits, click this button. It will instantly pop open the Redirects Manager so you can forward that lost traffic to your homepage or a related article, saving your visitors!</li>
              <li style={{ marginBottom: '10px' }}><strong>Visual Frontend Highlighter:</strong> Frank SEO automatically outlines any broken links in a bold red dashed border when you view your live posts (only visible to logged-in admins). No more manually hunting down broken URLs!</li>
            </ul>
            <Typography variant="body1">
              <strong>Usecase:</strong> Check this tab once a week. If you see a lot of broken links getting hit, use the Redirect button to plug the holes in your website's traffic bucket.
            </Typography>
          </AccordionDetails>
        </Accordion>
      </TabPanel>

      {/* =========================================
          XML SITEMAP TAB 
      ========================================= */}
      <TabPanel value={value} index={4}>
        <Accordion defaultExpanded sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <AccountTreeIcon sx={{ color: 'var(--primary)' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>XML Sitemap Architecture & Indexing (/sitemap_index.xml)</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Frank SEO automatically provides an enterprise-grade XML Sitemap engine conforming to the latest Google and Bing webmaster standards. Instead of generating a single massive file that crashes your server on large websites, it serves an index file (<code>/sitemap_index.xml</code>) linking to sub-sitemaps (e.g. <code>post-sitemap1.xml</code>, <code>page-sitemap1.xml</code>).
            </Typography>
            <Typography variant="body1" paragraph><strong>Key Capabilities:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '10px' }}><strong>Sitemap Pagination:</strong> Splits content into chunked sub-sitemaps based on your configurable URLs per sitemap limit (100 to 2,000 URLs).</li>
              <li style={{ marginBottom: '10px' }}><strong>Branded XSLT View:</strong> Opening your sitemap in any browser displays a sleek, branded interactive table with real-time live search filtering.</li>
              <li style={{ marginBottom: '10px' }}><strong>Submitting to Google:</strong> Simply copy your sitemap index URL and paste <code>sitemap_index.xml</code> into your Google Search Console Sitemaps field.</li>
            </ul>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <AutoAwesomeIcon sx={{ color: '#10b981' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>Google Image Sitemaps Extraction</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Google Images can drive significant organic search traffic. Under the <strong>Images & Media</strong> sub-tab, Frank SEO automatically extracts featured images, Gutenberg and Classic editor content photos, and WooCommerce product gallery images and wraps them inside official <code>&lt;image:image&gt;</code> tags.
            </Typography>
            <Typography variant="body1">
              <strong>Usecase:</strong> Leave this setting ON so Google immediately indexes your visual media alongside your articles and products.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <TuneIcon sx={{ color: '#f59e0b' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>Auto-Sync, Taxonomies & Intelligent Caching</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>Intelligent Transient Caching:</strong> Rather than executing database queries on every bot hit, sitemaps are cached in transient memory for 24 hours. The second you publish, edit, or trash a post or category, Frank SEO automatically invalidates and regenerates the cache dynamically.
            </Typography>
            <Typography variant="body1" paragraph><strong>Auto-Sync Safeguards:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '10px' }}><strong>NoIndex Sync:</strong> Any post marked 'NoIndex' in the editor is automatically excluded from sitemaps.</li>
              <li style={{ marginBottom: '10px' }}><strong>Soft 404 Prevention:</strong> Categories, tags, and taxonomies are only indexed if they have at least 1 published post assigned (count &gt; 0).</li>
              <li style={{ marginBottom: '10px' }}><strong>Redirects Filtering:</strong> Posts with active 301/302 redirects are automatically filtered out.</li>
            </ul>
            <Typography variant="body1">
              <strong>Purge Cache Button:</strong> You can click the <strong>"Purge Cache"</strong> button in the XML Sitemap tab header at any time to instantly flush all cached sitemaps and reload rewrite rules.
            </Typography>
          </AccordionDetails>
        </Accordion>
      </TabPanel>

      {/* =========================================
          SETTINGS TAB 
      ========================================= */}
      <TabPanel value={value} index={5}>
        <Accordion defaultExpanded sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <SettingsIcon sx={{ color: '#64748b' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>Plugin Configuration</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> This is the engine room. It controls how the plugin scans your website and connects to artificial intelligence.
            </Typography>
            
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: 'var(--text-h)' }}>1. API Integrations</Typography>
            <Typography variant="body2" paragraph>
              <strong>Google Gemini API Key:</strong> The plugin needs this "key" to unlock its AI powers (like generating titles or analyzing competitors). You can generate a free key from Google AI Studio and paste it here. It is kept completely secure.
            </Typography>

            <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: 'var(--text-h)' }}>2. Automation & Emails</Typography>
            <Typography variant="body2" paragraph>
              <strong>Background Audits:</strong> You can tell the plugin to scan your entire website automatically (Daily, Weekly, or Monthly) while you sleep. Monthly is recommended for most websites so it doesn't slow down your server.
            </Typography>
            <Typography variant="body2" paragraph>
              <strong>Email Reports:</strong> If you turn this on, the plugin will email you a beautiful PDF-like summary report whenever a scan finishes, telling you your SEO score and what needs fixing.
            </Typography>

            <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: 'var(--text-h)' }}>3. Crawl Settings</Typography>
            <Typography variant="body2" paragraph>
              <strong>Max Crawl Depth:</strong> How many "clicks" deep the scanner should go when checking your website. Leaving it at 3 means it checks your homepage, pages linked from your homepage, and pages linked from those pages.
            </Typography>
            <Typography variant="body2" paragraph>
              <strong>Crawl Delay (Seconds):</strong> If you have a very cheap or slow web host, scanning hundreds of pages fast might crash your site. Increasing this delay makes the scanner wait a few seconds between checking each page, keeping your site fast and safe.
            </Typography>

            <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: 'var(--text-h)' }}>4. Link Analytics (Exclusions)</Typography>
            <Typography variant="body2" paragraph>
              <strong>Exclude Menus / Footers / Sidebars:</strong> When the auditor checks your page for broken links, you can tell it to ignore links inside your header menus, footers, and sidebars so it focuses strictly on the main content of your article.
            </Typography>

            <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: 'var(--text-h)' }}>5. Global Features Integration</Typography>
            <Typography variant="body2" paragraph>
              <strong>Toggle Major Features:</strong> If you use another plugin for a specific task (like WooCommerce SEO or Local Business Schema) and don't want Frank SEO to handle it, you can individually turn off those features here to prevent conflicts. By default, everything is enabled so you don't need any other plugins.
            </Typography>

            <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: '#ef4444' }}>6. Danger Zone</Typography>
            <Typography variant="body2" paragraph>
              <strong>Completely Reset Plugin Data:</strong> If you ever want to wipe the slate clean, clicking the red reset button at the bottom of the Settings page will delete all audit history, 404 logs, redirects, purge XML sitemap transient caches, and restore clean defaults. This cannot be undone.
            </Typography>
          </AccordionDetails>
        </Accordion>
      </TabPanel>

      {/* =========================================
          PRO FEATURES TAB 
      ========================================= */}
      <TabPanel value={value} index={6}>
        <Accordion defaultExpanded sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <AssessmentOutlinedIcon sx={{ color: 'var(--primary)' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                Internal Linking Reports (Orphan Pages, Link Coverage, Anchor Text &amp; Density)
              </Typography>
              <ProTag />
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Analyzes every scanned page and internal link to uncover <strong>Orphan Pages</strong> (0 inbound links and not in menus), <strong>Link Coverage</strong> (inbound/outbound counts per page), <strong>Anchor Text Quality</strong> (empty, generic like &ldquo;click here&rdquo;, ambiguous, or over-long &gt;60 chars), and <strong>Link Density</strong> (internal links per 100 words).
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use it:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '8px' }}>First run a site scan from <strong>Dashboard</strong> so Pro has fresh page and link data.</li>
              <li style={{ marginBottom: '8px' }}>Open <strong>SEO Reports</strong> in the sidebar and switch between <strong>Orphan Pages</strong>, <strong>Link Coverage</strong>, <strong>Anchor Text</strong>, and <strong>Link Density</strong> tabs.</li>
              <li style={{ marginBottom: '8px' }}>Use the search bar, status/score filters, column sorting, and <strong>Export CSV</strong> button on any report.</li>
            </ul>
            <Typography variant="body1">
              <strong>Benefit:</strong> Eliminates hidden orphan pages, prevents over-linking penalties, and ensures descriptive anchor text passes clear relevance signals to Google.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <HubOutlinedIcon sx={{ color: '#8b5cf6' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                Click Depth &amp; Topic Clusters
              </Typography>
              <ProTag />
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Calculates the shortest internal link path from your homepage (Depth 0) or main navigation menus (Depth 1) to every audited page, groups pages into topic clusters/site sections, and highlights <strong>Deep (4+)</strong>, <strong>Unreachable</strong>, and <strong>Dead-end</strong> (0 outbound links) pages.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use it:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '8px' }}>Go to <strong>SEO Reports &rarr; Click Depth</strong>.</li>
              <li style={{ marginBottom: '8px' }}>Review <strong>Topic clusters &amp; site sections</strong> to see reachability percentages, <strong>Top internal link hubs</strong> to find your strongest authority pages, and filter <strong>All pages by click depth</strong> for Deep or Unreachable URLs.</li>
            </ul>
            <Typography variant="body1">
              <strong>Benefit:</strong> Helps search engines crawl important pages within 3 clicks and distributes link equity evenly across your site architecture.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <ContentCopyOutlinedIcon sx={{ color: '#f59e0b' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                Content &amp; Duplicates Audit (Cannibalization &amp; Thin Content)
              </Typography>
              <ProTag />
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Detects pages sharing identical SEO/post titles, duplicate meta descriptions, competing focus/target keywords (<strong>Keyword Cannibalization</strong>), and <strong>Thin Content</strong> pages below 300 words.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use it:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '8px' }}>Open <strong>SEO Reports &rarr; Content &amp; Duplicates</strong>.</li>
              <li style={{ marginBottom: '8px' }}>Click <strong>Edit</strong> next to any competing page to differentiate its title, description, or focus keyword, or expand thin pages with helpful content.</li>
            </ul>
            <Typography variant="body1">
              <strong>Benefit:</strong> Stops your own pages from competing against each other in search results and improves overall site content quality.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <AddLinkIcon sx={{ color: '#10b981' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                Internal Link Suggestions, Target Keywords &amp; Ignore Rules
              </Typography>
              <ProTag />
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Scans your content for natural link opportunities (prioritizing your target/focus keywords first, then page titles/slugs), lets you edit anchor phrases inline, optionally draft natural sentences with AI, apply links in bulk, and undo any batch safely.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use it:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '8px' }}>Click <strong>Link Suggestions</strong> in the sidebar.</li>
              <li style={{ marginBottom: '8px' }}>Optionally expand <strong>Target keywords for destination pages</strong> to add custom phrases, or <strong>Ignore rules &amp; excluded pages</strong> to skip specific anchors, post IDs, or post types.</li>
              <li style={{ marginBottom: '8px' }}>Select rows, tweak anchor text if needed (or click <strong>Draft sentence (AI)</strong>), and click <strong>Insert Selected</strong>. Use <strong>Undo last batch</strong> anytime to revert edits cleanly.</li>
            </ul>
            <Typography variant="body1">
              <strong>Benefit:</strong> Builds a strong internal link graph in minutes instead of manually editing dozens of posts, while keeping full WordPress revision safety.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <BuildOutlinedIcon sx={{ color: '#ef4444' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                Link Repair (Bulk URL Replacer &amp; Broken-Link Inline Fixer)
              </Typography>
              <ProTag />
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Provides a safe <strong>Bulk URL Link Replacer</strong> (protected against HTML comments and code blocks) and a <strong>Broken Links Inline Fixer</strong> for HTTP 400+ links found during audits — supporting per-row Replace, Unlink, Bulk Unlink, and full Undo.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use it:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '8px' }}>Click <strong>Link Repair</strong> in the sidebar.</li>
              <li style={{ marginBottom: '8px' }}>For bulk URL migrations, enter the old URL, new URL, choose <em>Normalized</em> or <em>Exact</em> matching, click <strong>Preview Matches</strong>, and then <strong>Replace URLs Across Posts</strong>.</li>
              <li style={{ marginBottom: '8px' }}>In the broken links table below, paste a replacement URL and click <strong>Replace</strong>, click <strong>Unlink</strong>, or select multiple rows for <strong>Bulk Unlink</strong>.</li>
            </ul>
            <Typography variant="body1">
              <strong>Benefit:</strong> Fixes dead links and outdated URLs site-wide in seconds without risky raw database search-and-replace queries.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <DescriptionOutlinedIcon sx={{ color: '#0ea5e9' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                CSV Exports (8 Datasets) &amp; White-Label Executive Report
              </Typography>
              <ProTag />
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Lets you download UTF-8 CSV spreadsheets (with formula neutralization) across 8 datasets (Orphans, Coverage, Anchors, Density, Click Depth, Duplicates, Broken Links, Priority Issues) and generate a branded, print-ready <strong>Executive SEO Report</strong>.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use it:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '8px' }}>Click <strong>Exports &amp; Report</strong> in the sidebar.</li>
              <li style={{ marginBottom: '8px' }}>Download any dataset CSV button, expand <strong>Customize White-Label Executive Report Branding</strong> to add your Agency Name, Client Name, and Summary Note, then click <strong>Print / Save Executive Report as PDF</strong>.</li>
            </ul>
            <Typography variant="body1">
              <strong>Benefit:</strong> Perfect for agencies and freelancers delivering client-ready PDF audits and spreadsheet deep-dives.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <SmartToyOutlinedIcon sx={{ color: '#0ea5e9' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                llms.txt Generator (AI Search / AEO &amp; GEO Readiness)
              </Typography>
              <ProTag />
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Dynamically serves a structured <code>/llms.txt</code> file listing your brand summary, top pages, posts, categories, and XML sitemap URL — with zero FTP setup required.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use it:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '8px' }}>Go to <strong>Pro Tools &rarr; 1. llms.txt Generator</strong> in the sidebar.</li>
              <li style={{ marginBottom: '8px' }}>Toggle <strong>Enable dynamic /llms.txt endpoint</strong> ON, customize your Brand Title, Summary, Post Types, Categories checkbox, and max items per post type.</li>
              <li style={{ marginBottom: '8px' }}>Click <strong>Save llms.txt Settings</strong>, inspect the Live Preview, and click <strong>Open /llms.txt</strong> to verify it is live.</li>
            </ul>
            <Typography variant="body1">
              <strong>Benefit:</strong> Makes it much easier for ChatGPT, Claude, Perplexity, and Google AI Overviews to understand your site structure and cite your content accurately.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <SecurityOutlinedIcon sx={{ color: '#6366f1' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                Visual robots.txt Editor
              </Typography>
              <ProTag />
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Lets you manage your virtual WordPress <code>robots.txt</code> rules directly from the dashboard while automatically preserving your XML Sitemap reference.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use it:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '8px' }}>Open <strong>Pro Tools &rarr; 2. Visual robots.txt Editor</strong>.</li>
              <li style={{ marginBottom: '8px' }}>Toggle <strong>Enable custom robots.txt rules</strong> ON, edit your directives, and click <strong>Insert Sitemap URL</strong> if needed.</li>
              <li style={{ marginBottom: '8px' }}>Click <strong>Save robots.txt</strong> and verify the final file under <strong>Effective rendered output</strong> or <strong>Open /robots.txt</strong>.</li>
            </ul>
            <Typography variant="body1">
              <strong>Benefit:</strong> Full crawler control without touching server files or risking broken FTP edits.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <BoltOutlinedIcon sx={{ color: '#f59e0b' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                Instant Indexing (IndexNow)
              </Typography>
              <ProTag />
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Automatically notifies IndexNow search engines (Bing, Yandex, Naver, etc.) the instant you publish or update content, with an auto-served <code>/{'{key}'}.txt</code> verification file and submission history log.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use it:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '8px' }}>Open <strong>Pro Tools &rarr; 3. Instant Indexing (IndexNow)</strong>.</li>
              <li style={{ marginBottom: '8px' }}>Toggle <strong>Enable IndexNow</strong> and <strong>Auto-ping on publish / update</strong> ON, then click <strong>Save IndexNow Settings</strong>.</li>
              <li style={{ marginBottom: '8px' }}>Click <strong>Verify Key File</strong> to confirm your key is live, or submit URLs instantly using <strong>Submit URL</strong> / <strong>Ping 10 Recent Posts</strong>.</li>
            </ul>
            <Typography variant="body1">
              <strong>Benefit:</strong> Speeds up indexing of new posts and urgent content updates from days/weeks down to minutes.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <SwapHorizIcon sx={{ color: '#10b981' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                One-Click SEO Importer / Migrator
              </Typography>
              <ProTag />
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Automatically scans your database for SEO metadata from <strong>Yoast SEO</strong>, <strong>Rank Math SEO</strong>, <strong>All in One SEO (AIOSEO)</strong>, and <strong>SEOPress</strong> and copies SEO titles, meta descriptions, focus keywords, canonical URLs, and <code>noindex</code> flags into Frank SEO.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use it:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '8px' }}>Open <strong>Pro Tools &rarr; 4. One-Click SEO Importer / Migrator</strong>.</li>
              <li style={{ marginBottom: '8px' }}>Review the <strong>Posts Detected</strong> count for your previous SEO plugin.</li>
              <li style={{ marginBottom: '8px' }}>Leave <em>Overwrite</em> unchecked to fill only empty fields safely (or check it to replace existing values), then click <strong>Import Now</strong>.</li>
            </ul>
            <Typography variant="body1">
              <strong>Benefit:</strong> Switch to Frank SEO in one click without losing years of existing metadata — your old plugin data is never deleted.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <AutoAwesomeIcon sx={{ color: '#8b5cf6' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                AI One-Click Magic Fix (Duplicate Titles, Descriptions &amp; Keywords)
              </Typography>
              <ProTag />
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Uses your active BYOK AI provider (Gemini, OpenAI, Claude, or Custom endpoint) to rewrite and immediately save unique SEO titles and meta descriptions for competing pages right inside the audit table.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use it:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '8px' }}>Configure any AI provider key under <strong>AI Engine</strong>.</li>
              <li style={{ marginBottom: '8px' }}>Open <strong>SEO Reports &rarr; Content &amp; Duplicates</strong>.</li>
              <li style={{ marginBottom: '8px' }}>Click <strong>AI Fix</strong> next to any competing page to auto-generate and save a unique title or meta description, then rescan to refresh your report.</li>
            </ul>
            <Typography variant="body1">
              <strong>Benefit:</strong> Resolves duplicate metadata and keyword cannibalization in seconds instead of manually editing dozens of posts.
            </Typography>
          </AccordionDetails>
        </Accordion>

        <Accordion sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <AutoAwesomeIcon sx={{ color: '#ec4899' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                Multi-Provider BYOK AI Engine (OpenAI, Claude, Gemini &amp; Custom)
              </Typography>
              <ProTag />
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>What it does:</strong> Extends Frank SEO&rsquo;s AI tools (Gutenberg Meta Assistant, Bulk Meta Generator, Competitor Strategy, and Link Sentence Drafting) to support <strong>OpenAI</strong>, <strong>Anthropic Claude</strong>, <strong>Google Gemini</strong>, and any <strong>OpenAI-compatible endpoint</strong> (OpenRouter, Groq, Mistral, DeepSeek, or local Ollama / LM Studio) with model auto-discovery and fallback routing.
            </Typography>
            <Typography variant="body1" paragraph><strong>How to use it:</strong></Typography>
            <ul>
              <li style={{ marginBottom: '8px' }}>Click <strong>AI Engine</strong> in the sidebar.</li>
              <li style={{ marginBottom: '8px' }}>Enter your API key in the desired provider card (keys stay strictly on your WordPress server), pick a model or click <strong>Refresh available models</strong>, select your <strong>Active model engine</strong>, click <strong>Save AI Settings</strong>, and verify with <strong>Test Active Connection</strong>.</li>
            </ul>
            <Typography variant="body1">
              <strong>Benefit:</strong> Gives you full freedom to use your preferred AI model or local LLM with zero vendor lock-in.
            </Typography>
          </AccordionDetails>
        </Accordion>
      </TabPanel>

      {/* =========================================
          SUPPORT TAB 
      ========================================= */}
      <TabPanel value={value} index={7}>
        <Accordion defaultExpanded sx={accordionStyle}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: 'var(--text)' }} />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <ContactSupportIcon sx={{ color: '#3b82f6' }} />
              <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>Support & Feature Requests</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            <Typography variant="body1" paragraph>
              <strong>Having a problem?</strong> If you face any issues or bugs with the plugin, please create a support thread on the official WordPress repository so we can help you out:
            </Typography>
            <Box sx={{ mb: 2.5 }}>
              <Link href="https://wordpress.org/support/plugin/frank-website-seo-checker-and-audit/" target="_blank" rel="noopener noreferrer" sx={{ color: 'var(--primary)', fontWeight: 'bold' }}>
                Create a Support Thread on WordPress.org
              </Link>
            </Box>

            <Typography variant="body1" paragraph>
              <strong>Want a new feature?</strong> If you have any new feature requests or want to extend the functionality of the plugin, please contact us on our official website:
            </Typography>
            <Button 
              variant="contained" 
              color="primary" 
              href="https://wpfrank.com/contact/" 
              target="_blank" 
              rel="noopener noreferrer"
              sx={{ textTransform: 'none', fontWeight: 'bold', fontFamily: 'var(--sans)', borderRadius: '8px' }}
            >
              Contact Us at WPFrank
            </Button>
          </AccordionDetails>
        </Accordion>
      </TabPanel>
      
    </Box>
  );
}

export default HowToUse;
