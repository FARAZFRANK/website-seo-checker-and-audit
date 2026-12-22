import React from 'react';
import {
  Box,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';

const PRO_URL = 'https://wpfrank.com/wordpress-plugins/ai-seo-checker-pro';

const COMPARISON_ROWS = [
  { group: 'Core Audit & Technical SEO', feature: 'Global On-Page SEO Audit & 0–100 Score', free: true, pro: true },
  { group: 'Core Audit & Technical SEO', feature: 'Scheduled Scans & Email Reports (Daily / Weekly / Monthly)', free: true, pro: true },
  { group: 'Core Audit & Technical SEO', feature: 'Dynamic XML Sitemaps & Breadcrumbs Shortcode', free: true, pro: true },
  { group: 'Core Audit & Technical SEO', feature: 'Redirect Manager (301/302/307) & 404 Monitor', free: true, pro: true },
  { group: 'Core Audit & Technical SEO', feature: 'Schema Markup (LocalBusiness, WooCommerce, FAQ, Custom JSON-LD)', free: true, pro: true },
  { group: 'Core Audit & Technical SEO', feature: 'Image Alt Optimizer, AI Bot Blocker, GA4 & GSC Verification', free: true, pro: true },
  { group: 'Internal Linking & Site Structure', feature: 'Orphan Pages & Internal Link Coverage Reports', free: false, pro: true },
  { group: 'Internal Linking & Site Structure', feature: 'Anchor Text Quality (Empty, Generic, Ambiguous, Over-long)', free: false, pro: true },
  { group: 'Internal Linking & Site Structure', feature: 'Internal Link Density Analysis (per 100 words)', free: false, pro: true },
  { group: 'Internal Linking & Site Structure', feature: 'Click Depth, Dead-Ends & Topic Cluster Graph', free: false, pro: true },
  { group: 'Content Audits & Link Tools', feature: 'Duplicate Titles, Meta Descriptions & Keyword Cannibalization', free: false, pro: true },
  { group: 'Content Audits & Link Tools', feature: 'Thin Content (< 300 words) Detection', free: false, pro: true },
  { group: 'Content Audits & Link Tools', feature: 'Smart Internal Link Suggestions (Keywords, Ignore Rules, Inline Edit)', free: false, pro: true },
  { group: 'Content Audits & Link Tools', feature: 'Bulk Apply Internal Links & Multi-Batch Undo', free: false, pro: true },
  { group: 'Content Audits & Link Tools', feature: 'Bulk URL Link Replacer (Comment/Code Safe) + Broken-Link Inline Fixer', free: false, pro: true },
  { group: 'Growth & Indexing Tools', feature: 'llms.txt Generator (AEO / GEO Readiness for ChatGPT, Claude, Perplexity)', free: false, pro: true },
  { group: 'Growth & Indexing Tools', feature: 'Visual robots.txt Editor with Live Effective Preview', free: false, pro: true },
  { group: 'Growth & Indexing Tools', feature: 'Instant Indexing (IndexNow — Auto-ping, Key File & Log)', free: false, pro: true },
  { group: 'Growth & Indexing Tools', feature: 'One-Click SEO Migrator (Yoast, Rank Math, AIOSEO, SEOPress)', free: false, pro: true },
  { group: 'AI Engine & Client Reporting', feature: 'AI Meta Title/Desc & Keyword Suggestions (Google Gemini)', free: true, pro: true },
  { group: 'AI Engine & Client Reporting', feature: 'Multi-Provider BYOK AI (OpenAI, Claude, Gemini, OpenRouter/Groq/Ollama)', free: false, pro: true },
  { group: 'AI Engine & Client Reporting', feature: 'AI One-Click Magic Fix (Duplicate Titles & Descriptions)', free: false, pro: true },
  { group: 'AI Engine & Client Reporting', feature: 'AI Sentence Drafting for Internal Links', free: false, pro: true },
  { group: 'AI Engine & Client Reporting', feature: 'UTF-8 CSV Exports Across 8 Datasets (Formula-Safe)', free: false, pro: true },
  { group: 'AI Engine & Client Reporting', feature: 'White-Label Printable Executive SEO Report (PDF)', free: false, pro: true },
];

function StatusIcon({ enabled }) {
  return enabled ? (
    <CheckCircleRoundedIcon sx={{ color: '#10b981', fontSize: 22 }} aria-label="Included" />
  ) : (
    <RemoveRoundedIcon sx={{ color: 'var(--muted)', opacity: 0.55, fontSize: 22 }} aria-label="Not included" />
  );
}

export default function FreeVsPro() {
  return (
    <Box>
      {/* Top Callout Banner */}
      <Paper
        variant="outlined"
        className="glass-panel"
        sx={{
          p: { xs: 2.5, md: 3.5 },
          mb: 3.5,
          borderRadius: 'var(--radius)',
          borderColor: 'color-mix(in oklab, var(--primary) 35%, var(--border))',
          background: 'linear-gradient(135deg, color-mix(in oklab, var(--primary) 8%, var(--paper-2)), var(--paper-2))',
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
          spacing={2.5}
        >
          <Box sx={{ maxWidth: 680 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
              <WorkspacePremiumOutlinedIcon sx={{ color: 'var(--primary)', fontSize: 26 }} />
              <Typography
                variant="overline"
                sx={{ color: 'var(--primary)', fontWeight: 700, letterSpacing: '0.08em' }}
              >
                AI SEO Checker Pro
              </Typography>
            </Stack>
            <Typography
              variant="h4"
              sx={{
                fontFamily: 'var(--display, var(--font-display))',
                fontWeight: 800,
                color: 'var(--text-h)',
                letterSpacing: '-0.02em',
                mb: 1,
              }}
            >
              Upgrade to Frank SEO Checker Pro
            </Typography>
            <Typography variant="body1" sx={{ color: 'var(--ink-2)', lineHeight: 1.6 }}>
              Unlock advanced internal linking reports, automated link repair, <strong>llms.txt</strong> &amp; <strong>IndexNow</strong> indexing, one-click migration from Yoast/Rank Math/AIOSEO, multi-provider BYOK AI (OpenAI, Claude, Gemini, Ollama), AI Magic Fix, and white-label PDF executive reports.
            </Typography>
          </Box>

          <Button
            component="a"
            href={PRO_URL}
            target="_blank"
            rel="noopener noreferrer"
            variant="contained"
            size="large"
            endIcon={<OpenInNewIcon />}
            sx={{
              px: 3,
              py: 1.25,
              borderRadius: 'var(--radius-inner)',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            Upgrade to Pro
          </Button>
        </Stack>
      </Paper>

      {/* Comparison Table */}
      <Typography
        variant="h6"
        sx={{ fontWeight: 700, color: 'var(--text-h)', mb: 1.5 }}
      >
        Free vs Pro Feature Comparison
      </Typography>

      <TableContainer
        className="glass-panel custom-scrollbar"
        sx={{
          borderRadius: 'var(--radius)',
          border: '1px solid var(--glass-border)',
          boxShadow: 'var(--glass-shadow)',
          mb: 3.5,
        }}
      >
        <Table className="pro-data-table" sx={{ width: '100%' }}>
          <TableHead>
            <TableRow
              sx={{
                bgcolor: 'color-mix(in oklab, var(--ink) 2%, transparent)',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <TableCell sx={{ fontWeight: 700, color: 'var(--text-h)' }}>Feature</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, color: 'var(--text-h)', width: 130 }}>
                Free
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: 700, color: 'var(--primary)', width: 150 }}>
                <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="center">
                  <span>Pro</span>
                  <Box
                    component="span"
                    sx={{
                      px: 0.75,
                      py: 0.2,
                      borderRadius: '4px',
                      bgcolor: 'var(--primary)',
                      color: '#fff',
                      fontSize: '10px',
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                    }}
                  >
                    BEST
                  </Box>
                </Stack>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {COMPARISON_ROWS.map((row, idx) => (
              <TableRow
                key={idx}
                hover
                className="smooth-table-row"
                sx={{
                  borderBottom: '1px solid var(--border)',
                  '&:last-child': { borderBottom: 0 },
                }}
              >
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'var(--text-h)' }}>
                    {row.feature}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'var(--muted)' }}>
                    {row.group}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <StatusIcon enabled={row.free} />
                </TableCell>
                <TableCell align="center">
                  <StatusIcon enabled={row.pro} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Bottom Callout */}
      <Paper
        variant="outlined"
        className="glass-panel"
        sx={{
          p: 3,
          borderRadius: 'var(--radius)',
          textAlign: 'center',
          borderColor: 'var(--rule)',
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'var(--text-h)', mb: 0.75 }}>
          Ready to supercharge your WordPress SEO?
        </Typography>
        <Typography variant="body2" sx={{ color: 'var(--muted)', mb: 2 }}>
          Get full access to all Pro reports, link tools, indexing automation, multi-provider AI, and white-label reporting.
        </Typography>
        <Button
          component="a"
          href={PRO_URL}
          target="_blank"
          rel="noopener noreferrer"
          variant="contained"
          endIcon={<OpenInNewIcon />}
          sx={{ px: 3, borderRadius: 'var(--radius-inner)', fontWeight: 700 }}
        >
          Get AI SEO Checker Pro
        </Button>
      </Paper>
    </Box>
  );
}
