import React, { useState, useEffect } from 'react';
import { 
  Typography, 
  Box, 
  Button, 
  Switch, 
  Slider, 
  FormControl,
  FormControlLabel, 
  InputLabel,
  MenuItem, 
  Select, 
  TextField, 
  Grid,
  Snackbar,
  Alert,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  InputAdornment,
  IconButton,
  Chip,
  Tabs,
  Tab,
  Tooltip,
  Checkbox,
  FormGroup
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import TuneIcon from '@mui/icons-material/Tune';
import CodeIcon from '@mui/icons-material/Code';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LinkIcon from '@mui/icons-material/Link';
import DeleteIcon from '@mui/icons-material/Delete';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import StorefrontIcon from '@mui/icons-material/Storefront';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import MapIcon from '@mui/icons-material/Map';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CachedIcon from '@mui/icons-material/Cached';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LayersIcon from '@mui/icons-material/Layers';
import CategoryIcon from '@mui/icons-material/Category';
import RefreshIcon from '@mui/icons-material/Refresh';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import { Link } from 'react-router-dom';
import { getSettings, updateSettings, resetPlugin } from '../api';

// Mirrors Frank_SEO_Bot_Blocker::known_bots(). Only these agents can be
// written to robots.txt, so the list is duplicated rather than free text.
const AI_BOT_GROUPS = [
  {
    label: 'Training crawlers',
    bots: [
      ['GPTBot', 'OpenAI training crawler'],
      ['ClaudeBot', 'Anthropic crawler'],
      ['anthropic-ai', 'Anthropic (legacy agent)'],
      ['Google-Extended', 'Google AI training opt-out'],
      ['CCBot', 'Common Crawl'],
      ['Bytespider', 'ByteDance'],
      ['Diffbot', 'Diffbot'],
      ['Omgili', 'Omgili'],
      ['Omgilibot', 'Omgili (bot)'],
      ['ImagesiftBot', 'ImageSift'],
      ['FacebookBot', 'Meta AI crawler'],
      ['Amazonbot', 'Amazon'],
      ['cohere-ai', 'Cohere'],
    ],
  },
  {
    label: 'Answer engines',
    bots: [
      ['ChatGPT-User', 'ChatGPT browsing on a user request'],
      ['OAI-SearchBot', 'OpenAI search index'],
      ['Claude-Web', 'Claude browsing (legacy)'],
    ],
  },
];

function Settings() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState({
    xmlSitemaps: true,
    enableSitemap: true,
    sitemapPostTypes: ['post', 'page'],
    sitemapTaxonomies: ['category'],
    sitemapEntriesPerPage: 1000,
    sitemapIncludeImages: true,
    sitemapExcludePostIds: '',
    excludePatterns: "*/wp-admin/*\n*/wp-includes/*\n*?replytocom=*",
    crawlDepth: 3,
    crawlInterval: 2,
    schedule: "Monthly",
    checkMetaData: true,
    checkAltTags: true,
    checkBrokenLinks: true,
    excludeMenus: true,
    excludeFooters: true,
    excludeSidebars: true,
    emailRecipients: "",
    enableScanEmail: false,
    enableScheduledEmail: false,
    emailFrequency: "Weekly",
    geminiApiKey: "",
    hasGeminiApiKey: false,
    hasAiProvider: false,
    activeAiSummary: null,
    aiTone: "Professional",
    geminiUsage: { count: 0, date: "" },
    geminiStatus: {},
    geminiModel: "",
    geminiBlockedModels: 0,
    localBusinessName: "",
    localBusinessType: "LocalBusiness",
    localBusinessAddress: "",
    localBusinessCity: "",
    localBusinessZip: "",
    localBusinessPhone: "",
    enableWooCommerceSEO: true,
    enableLocalSEO: true,
    enableOpenGraph: true,
    enableImageSEO: true,
    enableAdvancedSchema: true,
    ga4Id: "",
    gscVerification: "",
    enableAiBotBlocker: false,
    aiBlockedBots: [],
    enableAutoRedirects: true,
    enableBreadcrumbs: true,
  });

  const [showApiKey, setShowApiKey] = useState(false);
  // The stored key never reaches the browser, so this field only ever holds a
  // replacement the owner is typing.
  const [geminiKeyInput, setGeminiKeyInput] = useState('');
  const [clearGeminiKey, setClearGeminiKey] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [openToast, setOpenToast] = useState(false);
  // A toast can be missed while scrolling a long form, so the card also keeps
  // an inline record of the last successful save.
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [toastMessage, setToastMessage] = useState('Configuration applied and saved successfully!');
  const [errorToast, setErrorToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [openResetDialog, setOpenResetDialog] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await getSettings();
        if (response && (response.settings || response.xmlSitemaps !== undefined)) {
          const apiSettings = response.settings || response;
          setSettings(prev => ({
            ...prev,
            xmlSitemaps: apiSettings.xmlSitemaps !== undefined ? !!apiSettings.xmlSitemaps : prev.xmlSitemaps,
            enableSitemap: apiSettings.enableSitemap !== undefined ? !!apiSettings.enableSitemap : (apiSettings.xmlSitemaps !== undefined ? !!apiSettings.xmlSitemaps : prev.enableSitemap),
            sitemapPostTypes: Array.isArray(apiSettings.sitemapPostTypes) ? apiSettings.sitemapPostTypes : prev.sitemapPostTypes,
            sitemapTaxonomies: Array.isArray(apiSettings.sitemapTaxonomies) ? apiSettings.sitemapTaxonomies : prev.sitemapTaxonomies,
            sitemapEntriesPerPage: apiSettings.sitemapEntriesPerPage ? Number(apiSettings.sitemapEntriesPerPage) : prev.sitemapEntriesPerPage,
            sitemapIncludeImages: apiSettings.sitemapIncludeImages !== undefined ? !!apiSettings.sitemapIncludeImages : prev.sitemapIncludeImages,
            sitemapExcludePostIds: apiSettings.sitemapExcludePostIds !== undefined ? apiSettings.sitemapExcludePostIds : prev.sitemapExcludePostIds,
            excludePatterns: apiSettings.excludePatterns !== undefined ? apiSettings.excludePatterns : prev.excludePatterns,
            crawlDepth: apiSettings.crawlDepth !== undefined ? Number(apiSettings.crawlDepth) : prev.crawlDepth,
            crawlInterval: apiSettings.crawlInterval !== undefined ? Number(apiSettings.crawlInterval) : prev.crawlInterval,
            schedule: apiSettings.schedule !== undefined ? apiSettings.schedule : prev.schedule,
            checkMetaData: apiSettings.checkMetaData !== undefined ? !!apiSettings.checkMetaData : prev.checkMetaData,
            checkAltTags: apiSettings.checkAltTags !== undefined ? !!apiSettings.checkAltTags : prev.checkAltTags,
            checkBrokenLinks: apiSettings.checkBrokenLinks !== undefined ? !!apiSettings.checkBrokenLinks : prev.checkBrokenLinks,
            excludeMenus: apiSettings.excludeMenus !== undefined ? !!apiSettings.excludeMenus : prev.excludeMenus,
            excludeFooters: apiSettings.excludeFooters !== undefined ? !!apiSettings.excludeFooters : prev.excludeFooters,
            excludeSidebars: apiSettings.excludeSidebars !== undefined ? !!apiSettings.excludeSidebars : prev.excludeSidebars,
            emailRecipients: apiSettings.emailRecipients !== undefined ? apiSettings.emailRecipients : prev.emailRecipients,
            enableScanEmail: apiSettings.enableScanEmail !== undefined ? !!apiSettings.enableScanEmail : prev.enableScanEmail,
            enableScheduledEmail: apiSettings.enableScheduledEmail !== undefined ? !!apiSettings.enableScheduledEmail : prev.enableScheduledEmail,
            emailFrequency: apiSettings.emailFrequency !== undefined ? apiSettings.emailFrequency : prev.emailFrequency,
            hasGeminiApiKey: !!apiSettings.hasGeminiApiKey,
            hasAiProvider: !!apiSettings.hasAiProvider,
            activeAiSummary: apiSettings.activeAiSummary || null,
            aiTone: apiSettings.aiTone !== undefined ? apiSettings.aiTone : prev.aiTone,
            geminiUsage: apiSettings.geminiUsage || prev.geminiUsage,
            geminiStatus: apiSettings.geminiStatus || prev.geminiStatus,
            geminiModel: apiSettings.geminiModel || '',
            geminiBlockedModels: Number(apiSettings.geminiBlockedModels) || 0,
            localBusinessName: apiSettings.localBusinessName !== undefined ? apiSettings.localBusinessName : prev.localBusinessName,
            localBusinessType: apiSettings.localBusinessType !== undefined ? apiSettings.localBusinessType : prev.localBusinessType,
            localBusinessAddress: apiSettings.localBusinessAddress !== undefined ? apiSettings.localBusinessAddress : prev.localBusinessAddress,
            localBusinessCity: apiSettings.localBusinessCity !== undefined ? apiSettings.localBusinessCity : prev.localBusinessCity,
            localBusinessZip: apiSettings.localBusinessZip !== undefined ? apiSettings.localBusinessZip : prev.localBusinessZip,
            localBusinessPhone: apiSettings.localBusinessPhone !== undefined ? apiSettings.localBusinessPhone : prev.localBusinessPhone,
            enableWooCommerceSEO: apiSettings.enableWooCommerceSEO !== undefined ? !!apiSettings.enableWooCommerceSEO : prev.enableWooCommerceSEO,
            enableLocalSEO: apiSettings.enableLocalSEO !== undefined ? !!apiSettings.enableLocalSEO : prev.enableLocalSEO,
            enableOpenGraph: apiSettings.enableOpenGraph !== undefined ? !!apiSettings.enableOpenGraph : prev.enableOpenGraph,
            enableImageSEO: apiSettings.enableImageSEO !== undefined ? !!apiSettings.enableImageSEO : prev.enableImageSEO,
            enableAdvancedSchema: apiSettings.enableAdvancedSchema !== undefined ? !!apiSettings.enableAdvancedSchema : prev.enableAdvancedSchema,
            ga4Id: apiSettings.ga4Id !== undefined ? apiSettings.ga4Id : prev.ga4Id,
            gscVerification: apiSettings.gscVerification !== undefined ? apiSettings.gscVerification : prev.gscVerification,
            enableAiBotBlocker: apiSettings.enableAiBotBlocker !== undefined ? !!apiSettings.enableAiBotBlocker : prev.enableAiBotBlocker,
            aiBlockedBots: Array.isArray(apiSettings.aiBlockedBots) ? apiSettings.aiBlockedBots : prev.aiBlockedBots,
            enableAutoRedirects: apiSettings.enableAutoRedirects !== undefined ? !!apiSettings.enableAutoRedirects : prev.enableAutoRedirects,
            enableBreadcrumbs: apiSettings.enableBreadcrumbs !== undefined ? !!apiSettings.enableBreadcrumbs : prev.enableBreadcrumbs,
          }));
        }
      } catch (err) {
        console.error("Failed to fetch settings from API:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  // Leaving with unsaved edits is easy to do on a form this long, so the browser
  // asks first. Cleared as soon as a save succeeds.
  useEffect(() => {
    if (!dirty) {
      return undefined;
    }

    const warn = (event) => {
      event.preventDefault();
      event.returnValue = '';
      return '';
    };

    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // Every field edit goes through here so a pending change clears the previous
  // "saved" confirmation instead of leaving a stale success message on screen.
  const updateSetting = (patch) => {
    setSettings(prev => ({
      ...prev,
      ...(typeof patch === 'function' ? patch(prev) : patch),
    }));
    setLastSavedAt(null);
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await updateSettings({
        ...settings,
        geminiApiKey: geminiKeyInput.trim(),
        clearGeminiApiKey: clearGeminiKey,
      });
      if (response && response.success) {
        const saved = response.settings || {};
        setSettings(prev => ({
          ...prev,
          hasGeminiApiKey: !!saved.hasGeminiApiKey,
          hasAiProvider: saved.hasAiProvider !== undefined ? !!saved.hasAiProvider : prev.hasAiProvider,
          activeAiSummary: saved.activeAiSummary !== undefined ? saved.activeAiSummary : prev.activeAiSummary,
          geminiUsage: saved.geminiUsage || prev.geminiUsage,
          geminiStatus: saved.geminiStatus || prev.geminiStatus,
          geminiModel: saved.geminiModel || '',
          geminiBlockedModels: Number(saved.geminiBlockedModels) || 0,
        }));
        setGeminiKeyInput('');
        setClearGeminiKey(false);
        setDirty(false);
        setLastSavedAt(new Date());
        setToastMessage('Configuration applied and saved successfully!');
        setOpenToast(true);
        // Lets the global "no Gemini key" notice re-check without a reload.
        window.dispatchEvent(new Event('frank-seo-settings-saved'));
      } else {
        setErrorMessage(response?.message || 'Failed to update configurations.');
        setErrorToast(true);
      }
    } catch (err) {
      console.error("Failed to save settings via API:", err);
      // The REST API rejects an invalid Gemini key with a specific message, so
      // pass that through instead of a generic network error.
      setErrorMessage(err?.response?.data?.message || 'A network error occurred while saving.');
      setErrorToast(true);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      const response = await resetPlugin();
      if (response && response.success) {
        setToastMessage('Plugin has been completely reset.');
        setOpenToast(true);
        setOpenResetDialog(false);
        // Refresh page to clear out react states and re-fetch settings
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        setErrorMessage(response?.message || 'Failed to reset plugin.');
        setErrorToast(true);
      }
    } catch (err) {
      console.error("Failed to reset plugin via API:", err);
      setErrorMessage('A network error occurred while resetting.');
      setErrorToast(true);
    } finally {
      setResetting(false);
    }
  };

  const handleCloseToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setOpenToast(false);
  };

  const handleCloseErrorToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setErrorToast(false);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress size={50} sx={{ color: 'var(--primary)' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ fontFamily: 'var(--sans)', pb: 5 }}>
      <Box className="page-head">
        <Box>
          <Typography 
            variant="h4" 
            sx={{ 
              fontFamily: 'var(--sans)', 
              fontWeight: 800, 
              color: 'var(--text-h)',
              letterSpacing: '-0.03em',
              mb: 0.5
            }}
          >
            Audit <span className="gradient-text">Configuration</span>
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            Configure and tune website crawlers, set schedules, and customize critical audit thresholds.
          </Typography>
        </Box>
      </Box>

      {/* Main Settings Grid Layout */}
      <Grid container spacing={3}>
        {/* Left Columns - Detailed settings modules */}
        <Grid item xs={12} lg={8}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Dedicated XML Sitemap Navigation Banner */}
            <Box 
              className="glass-panel" 
              sx={{ 
                p: 2.5, 
                borderRadius: 'var(--radius)', 
                border: '1px solid var(--border)',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                flexWrap: 'wrap', 
                gap: 2,
                background: 'var(--paper-2)'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: '1 1 280px', minWidth: 0 }}>
                <Box sx={{ 
                  width: 46, 
                  height: 46, 
                  flexShrink: 0,
                  borderRadius: 'var(--radius-inner)', 
                  bgcolor: 'color-mix(in oklab, var(--accent) 12%, transparent)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: 'var(--primary)'
                }}>
                  <AccountTreeIcon sx={{ fontSize: 26 }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, fontFamily: 'var(--sans)', color: 'var(--text-h)', fontSize: '1.05rem', letterSpacing: '-0.02em' }}>
                      XML Sitemap Engine
                    </Typography>
                    <Chip 
                      label="Dedicated Tab" 
                      size="small"
                      sx={{ 
                        fontWeight: 700, 
                        fontSize: '0.72rem',
                        fontFamily: 'var(--sans)',
                        bgcolor: 'color-mix(in oklab, var(--accent) 10%, transparent)',
                        color: 'var(--primary)',
                        borderRadius: '6px'
                      }}
                    />
                  </Box>
                  <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.84rem', fontFamily: 'var(--sans)' }}>
                    Configure CPTs, taxonomies, image sitemaps, pagination limits, and flush cache in the XML Sitemap tab.
                  </Typography>
                </Box>
              </Box>
              <Button
                variant="outlined"
                component={Link}
                to="/sitemap"
                endIcon={<ChevronRightIcon sx={{ fontSize: '18px !important' }} />}
                sx={{
                  flexShrink: 0,
                  textTransform: 'none',
                  fontFamily: 'var(--sans)',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  borderRadius: '10px',
                  color: 'var(--primary)',
                  borderColor: 'color-mix(in oklab, var(--accent) 35%, transparent)',
                  bgcolor: 'transparent',
                  px: 2.2,
                  py: 1,
                  '&:hover': {
                    borderColor: 'var(--primary)',
                    bgcolor: 'color-mix(in oklab, var(--accent) 8%, transparent)'
                  }
                }}
              >
                Open XML Sitemap
              </Button>
            </Box>

            {/* Crawler Settings Card */}
            <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                <TuneIcon sx={{ color: 'var(--primary)' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                  Crawler Preferences
                </Typography>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.xmlSitemaps} 
                        onChange={(e) => updateSetting({ xmlSitemaps: e.target.checked })}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: 'var(--primary)',
                            '& + .MuiSwitch-track': {
                              backgroundColor: 'var(--primary)',
                            },
                          },
                        }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.95rem', color: 'var(--text-h)' }}>
                          Discover & Crawl XML Sitemaps
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.82rem', fontFamily: 'var(--sans)' }}>
                          Extract pages directly from your website's sitemap files automatically.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12} sx={{ mt: 1 }}>
                  <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.95rem', color: 'var(--text-h)', mb: 1.5 }}>
                    Maximum Crawl Depth: <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{settings.crawlDepth} Levels</span>
                  </Typography>
                  <Slider
                    value={settings.crawlDepth}
                    min={1}
                    max={5}
                    step={1}
                    marks={[
                      { value: 1, label: '1 Level' },
                      { value: 2, label: '2' },
                      { value: 3, label: '3' },
                      { value: 4, label: '4' },
                      { value: 5, label: '5 Levels' },
                    ]}
                    onChange={(e, val) => updateSetting({ crawlDepth: val })}
                    sx={{
                      mx: 1.5,
                      width: 'calc(100% - 24px)',
                      color: 'var(--primary)',
                      '& .MuiSlider-thumb': {
                        '&:hover, &.Mui-focusVisible': {
                          boxShadow: '0px 0px 0px 8px color-mix(in oklab, var(--accent) 16%, transparent)',
                        },
                      },
                      '& .MuiSlider-markLabel': {
                        fontFamily: 'var(--sans)',
                        fontSize: '0.8rem',
                        '&[data-index="0"]': {
                          transform: 'translateX(0%)',
                        },
                        '&[data-index="4"]': {
                          transform: 'translateX(-100%)',
                        },
                      },
                    }}
                  />
                </Grid>

                <Grid item xs={12} sx={{ mt: 2 }}>
                  <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.95rem', color: 'var(--text-h)', mb: 1.5 }}>
                    Request Delay Rate: <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{settings.crawlInterval}s Delay</span>
                  </Typography>
                  <Slider
                    value={settings.crawlInterval}
                    min={0.5}
                    max={5}
                    step={0.5}
                    marks={[
                      { value: 0.5, label: '0.5s (Fast)' },
                      { value: 2, label: '2s' },
                      { value: 5, label: '5s (Safe)' },
                    ]}
                    onChange={(e, val) => updateSetting({ crawlInterval: val })}
                    sx={{
                      mx: 1.5,
                      width: 'calc(100% - 24px)',
                      color: 'var(--primary)',
                      '& .MuiSlider-thumb': {
                        '&:hover, &.Mui-focusVisible': {
                          boxShadow: '0px 0px 0px 8px color-mix(in oklab, var(--accent) 16%, transparent)',
                        },
                      },
                      '& .MuiSlider-markLabel': {
                        fontFamily: 'var(--sans)',
                        fontSize: '0.8rem',
                        '&[data-index="0"]': {
                          transform: 'translateX(0%)',
                        },
                        '&[data-index="2"]': {
                          transform: 'translateX(-100%)',
                        },
                      },
                    }}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Global Features Settings Card */}
            <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                <AutoAwesomeIcon sx={{ color: 'var(--primary)' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                  Global Features Integration
                </Typography>
              </Box>

              <Grid container spacing={3.5}>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.enableWooCommerceSEO} 
                        onChange={(e) => updateSetting({ enableWooCommerceSEO: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          WooCommerce SEO
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Enable automated Product Schema and OpenGraph tags.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.enableLocalSEO} 
                        onChange={(e) => updateSetting({ enableLocalSEO: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          Local Business SEO
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Enable Local Business schema rendering on the front page.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.enableOpenGraph} 
                        onChange={(e) => updateSetting({ enableOpenGraph: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          Social Media (OpenGraph)
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Output custom OpenGraph and Twitter tags to the header.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.enableImageSEO} 
                        onChange={(e) => updateSetting({ enableImageSEO: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          Automatic Image SEO
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Automatically inject alt attributes to missing images.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.enableAdvancedSchema} 
                        onChange={(e) => updateSetting({ enableAdvancedSchema: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          Advanced Schema Builder
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Enable Custom JSON-LD schema injection and FAQ auto-detection.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.enableAiBotBlocker} 
                        onChange={(e) => updateSetting({ enableAiBotBlocker: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          AI crawler rules
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Off by default. Blocking GPTBot or ClaudeBot also stops your pages being cited and linked in AI answers.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                {settings.enableAiBotBlocker && (
                  <Grid item xs={12}>
                    <Box
                      sx={{
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-inner)',
                        p: 2,
                        maxWidth: 760,
                      }}
                    >
                      <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.8rem', color: 'var(--text)', opacity: 0.75, mb: 1 }}>
                        Choose which crawlers to disallow in robots.txt. Nothing is blocked until you tick it.
                      </Typography>
                      {AI_BOT_GROUPS.map((group) => (
                        <Box key={group.label} sx={{ mt: 1.5 }}>
                          <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.75rem', letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text)', opacity: 0.6, mb: 0.5 }}>
                            {group.label}
                          </Typography>
                          <FormGroup sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, columnGap: 2 }}>
                            {group.bots.map(([bot, description]) => {
                              const checked = Array.isArray(settings.aiBlockedBots) && settings.aiBlockedBots.includes(bot);
                              return (
                                <FormControlLabel
                                  key={bot}
                                  control={
                                    <Checkbox
                                      size="small"
                                      checked={checked}
                                      onChange={() =>
                                        updateSetting((prev) => {
                                          const list = Array.isArray(prev.aiBlockedBots) ? prev.aiBlockedBots : [];
                                          return {
                                            aiBlockedBots: list.includes(bot) ? list.filter((b) => b !== bot) : [...list, bot],
                                          };
                                        })
                                      }
                                      sx={{ color: 'var(--text)', opacity: 0.6, '&.Mui-checked': { color: 'var(--primary)' }, py: 0.25 }}
                                    />
                                  }
                                  label={
                                    <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.8rem', color: 'var(--text-h)' }}>
                                      <span style={{ fontFamily: 'monospace' }}>{bot}</span>
                                      <span style={{ opacity: 0.6 }}> — {description}</span>
                                    </Typography>
                                  }
                                />
                              );
                            })}
                          </FormGroup>
                        </Box>
                      ))}
                    </Box>
                  </Grid>
                )}

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.enableAutoRedirects} 
                        onChange={(e) => updateSetting({ enableAutoRedirects: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          Auto-Redirects on Permalink Change
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Automatically create 301 redirects if a post's URL slug changes.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.enableBreadcrumbs} 
                        onChange={(e) => updateSetting({ enableBreadcrumbs: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          Breadcrumbs & Schema
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Enable [frank_seo_breadcrumbs] shortcode and JSON-LD markup.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>
              </Grid>
            </Box>

            {/* External Integrations Settings Card */}
            <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                <TuneIcon sx={{ color: '#10b981' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                  External Integrations
                </Typography>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    label="Google Analytics 4 Measurement ID"
                    variant="outlined"
                    fullWidth
                    value={settings.ga4Id || ''}
                    onChange={(e) => updateSetting({ ga4Id: e.target.value })}
                    placeholder="G-XXXXXXXXXX"
                    helperText="Paste your GA4 Measurement ID here. Frank SEO will automatically inject the gtag.js snippet into the header."
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 'var(--radius-inner)', fontFamily: 'var(--sans)', fontSize: '0.9rem', '& fieldset': { borderColor: 'var(--border)' }, '&:hover fieldset': { borderColor: 'var(--primary)' }, '&.Mui-focused fieldset': { borderColor: 'var(--primary)', borderWidth: '1px' } },
                      '& .MuiInputLabel-root': { fontFamily: 'var(--sans)', fontSize: '0.9rem' }
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="Search Console verification tag"
                    variant="outlined"
                    fullWidth
                    value={settings.gscVerification || ''}
                    onChange={(e) => updateSetting({ gscVerification: e.target.value })}
                    placeholder="Paste the HTML tag content here (e.g. xyz123...)"
                    helperText="Prints the google-site-verification meta tag only. This plugin does not read Search Console data."
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 'var(--radius-inner)', fontFamily: 'var(--sans)', fontSize: '0.9rem', '& fieldset': { borderColor: 'var(--border)' }, '&:hover fieldset': { borderColor: 'var(--primary)' }, '&.Mui-focused fieldset': { borderColor: 'var(--primary)', borderWidth: '1px' } },
                      '& .MuiInputLabel-root': { fontFamily: 'var(--sans)', fontSize: '0.9rem' }
                    }}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* AI Assistant Settings Card */}
            <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                <VpnKeyIcon sx={{ color: 'var(--primary)' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                  AI Assistant Settings
                </Typography>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.85rem', fontFamily: 'var(--sans)', mb: 2 }}>
                    Configure the Google Gemini AI API key to enable automated meta titles and descriptions generation inside the editor.
                  </Typography>
                  <TextField
                    label="Gemini API Key"
                    type={showApiKey ? 'text' : 'password'}
                    variant="outlined"
                    fullWidth
                    value={geminiKeyInput}
                    onChange={(e) => { setGeminiKeyInput(e.target.value); setClearGeminiKey(false); setDirty(true); }}
                    placeholder={settings.hasGeminiApiKey ? 'Stored on this site — type to replace' : 'AIzaSy...'}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowApiKey(!showApiKey)}
                            edge="end"
                            sx={{ color: 'var(--text)' }}
                          >
                            {showApiKey ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    helperText={
                      <span>
                        Need an API key? You can get a free key from the{' '}
                        <a 
                          href="https://aistudio.google.com/" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}
                        >
                          Google AI Studio
                        </a>.
                      </span>
                    }
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 'var(--radius-inner)',
                        fontFamily: 'var(--sans)',
                        fontSize: '0.9rem',
                        '& fieldset': { borderColor: 'var(--border)' },
                        '&:hover fieldset': { borderColor: 'var(--primary)' },
                        '&.Mui-focused fieldset': { borderColor: 'var(--primary)', borderWidth: '1px' }
                      },
                      '& .MuiInputLabel-root': { fontFamily: 'var(--sans)', fontSize: '0.9rem' },
                      '& .MuiFormHelperText-root': { fontFamily: 'var(--sans)', fontSize: '0.78rem' }
                    }}
                  />
                </Grid>

                {settings.hasGeminiApiKey && (
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                      <Chip
                        size="small"
                        label="Key stored"
                        sx={{ fontFamily: 'var(--sans)', bgcolor: 'color-mix(in oklab, var(--success) 12%, transparent)', color: 'var(--success)' }}
                      />
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => { setClearGeminiKey(true); setGeminiKeyInput(''); setDirty(true); }}
                        sx={{ fontFamily: 'var(--sans)', textTransform: 'none', borderRadius: 'var(--radius-inner)', px: 1.5 }}
                      >
                        Remove stored key
                      </Button>
                      {clearGeminiKey && (
                        <Chip
                          size="small"
                          label="Key will be removed when you save"
                          sx={{ fontFamily: 'var(--sans)', bgcolor: 'color-mix(in oklab, var(--error) 12%, transparent)', color: 'var(--error)' }}
                        />
                      )}
                    </Box>
                  </Grid>
                )}

                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    label="AI writing style"
                    variant="outlined"
                    fullWidth
                    value={settings.aiTone || 'Professional'}
                    onChange={(e) => updateSetting({ aiTone: e.target.value })}
                    helperText="The AI writes in the language of the page. This sets its tone."
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 'var(--radius-inner)', fontFamily: 'var(--sans)', fontSize: '0.9rem', '& fieldset': { borderColor: 'var(--border)' }, '&:hover fieldset': { borderColor: 'var(--primary)' }, '&.Mui-focused fieldset': { borderColor: 'var(--primary)', borderWidth: '1px' } },
                      '& .MuiInputLabel-root': { fontFamily: 'var(--sans)', fontSize: '0.9rem' },
                      '& .MuiFormHelperText-root': { fontFamily: 'var(--sans)', fontSize: '0.78rem' }
                    }}
                  >
                    <MenuItem value="Professional">Professional and factual</MenuItem>
                    <MenuItem value="Friendly">Friendly and conversational</MenuItem>
                    <MenuItem value="Persuasive">Persuasive and action oriented</MenuItem>
                    <MenuItem value="Neutral">Neutral and descriptive</MenuItem>
                  </TextField>
                </Grid>

                {(settings.hasGeminiApiKey || settings.hasAiProvider) && (
                  <Grid item xs={12} md={6}>
                    <Box sx={{ p: 1.75, borderRadius: 'var(--radius-inner)', border: '1px solid var(--border)', background: 'var(--paper-3)' }}>
                      <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text)', opacity: 0.75, mb: 0.75 }}>
                        AI status
                      </Typography>
                      {settings.activeAiSummary && settings.activeAiSummary.ready ? (
                        <>
                          <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-h)' }}>
                            Active Engine: {settings.activeAiSummary.label}
                          </Typography>
                          <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.82rem', color: 'var(--text-h)' }}>
                            Model: {settings.activeAiSummary.lastModel || settings.activeAiSummary.model}
                          </Typography>
                          <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.82rem', color: 'var(--text-h)' }}>
                            {settings.activeAiSummary.usageToday || 0} AI request{(settings.activeAiSummary.usageToday || 0) === 1 ? '' : 's'} sent today
                          </Typography>
                          {settings.activeAiSummary.lastError && (
                            <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.78rem', fontWeight: 600, color: 'var(--error)', mt: 0.5 }}>
                              Last error: {settings.activeAiSummary.lastError}
                            </Typography>
                          )}
                          {window.frankSeoData?.proAiUrl && (
                            <Box sx={{ mt: 1 }}>
                              <a href={window.frankSeoData.proAiUrl} className="fsp-free-pro-link">
                                Configure AI Engine &amp; Providers →
                              </a>
                            </Box>
                          )}
                        </>
                      ) : (
                        <>
                          <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.82rem', color: 'var(--text-h)' }}>
                            {settings.geminiUsage?.count || 0} request{(settings.geminiUsage?.count || 0) === 1 ? '' : 's'} sent today
                          </Typography>
                          <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.82rem', color: 'var(--text-h)' }}>
                            Model: {settings.geminiModel || settings.geminiStatus?.model || 'not chosen yet'}
                          </Typography>
                          {settings.geminiStatus?.last_success ? (
                            <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.78rem', color: 'var(--success)', mt: 0.5 }}>
                              Last success {new Date(settings.geminiStatus.last_success * 1000).toLocaleString()}
                            </Typography>
                          ) : null}
                          {settings.geminiStatus?.last_error && (
                            <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.78rem', color: 'var(--error)', mt: 0.5 }}>
                              Last error: {settings.geminiStatus.last_error}
                            </Typography>
                          )}
                          {settings.geminiBlockedModels > 0 && (
                            <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.78rem', color: 'var(--text)', opacity: 0.75, mt: 0.5 }}>
                              {settings.geminiBlockedModels} model{settings.geminiBlockedModels === 1 ? '' : 's'} temporarily skipped
                            </Typography>
                          )}
                        </>
                      )}
                    </Box>
                  </Grid>
                )}
              </Grid>
            </Box>

            {/* Verification Rules Card */}
            <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                <CodeIcon sx={{ color: 'var(--primary)' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                  Audit Standards
                </Typography>
              </Box>

              <Grid container spacing={3.5}>
                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.checkMetaData} 
                        onChange={(e) => updateSetting({ checkMetaData: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          Check Meta Tag Validation
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Check titles, descriptions, and tag lengths.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.checkAltTags} 
                        onChange={(e) => updateSetting({ checkAltTags: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          Check Image Alt Values
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Audit whether embedded images miss alternate text.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.checkBrokenLinks} 
                        onChange={(e) => updateSetting({ checkBrokenLinks: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          Full Broken Link Diagnostics (HTTP Verification)
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Sends background test calls to identify dead redirects or broken 404 links.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Local Business SEO Card */}
            <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                <StorefrontIcon sx={{ color: 'var(--primary)' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                  Local Business SEO
                </Typography>
              </Box>
              <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.85rem', fontFamily: 'var(--sans)', mb: 2.5 }}>
                Help Google Maps and Local Search understand your physical business by filling out these details. It automatically generates LocalBusiness schema on your homepage.
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    label="Business Name"
                    variant="outlined"
                    fullWidth
                    value={settings.localBusinessName || ''}
                    onChange={(e) => updateSetting({ localBusinessName: e.target.value })}
                    placeholder="Frank's Pizza"
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 'var(--radius-inner)', fontFamily: 'var(--sans)', fontSize: '0.9rem', '& fieldset': { borderColor: 'var(--border)' }, '&:hover fieldset': { borderColor: 'var(--primary)' }, '&.Mui-focused fieldset': { borderColor: 'var(--primary)', borderWidth: '1px' } },
                      '& .MuiInputLabel-root': { fontFamily: 'var(--sans)', fontSize: '0.9rem' }
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    select
                    label="Business Type"
                    variant="outlined"
                    value={settings.localBusinessType || 'LocalBusiness'}
                    onChange={(e) => updateSetting({ localBusinessType: e.target.value })}
                    fullWidth
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 'var(--radius-inner)', fontFamily: 'var(--sans)', fontSize: '0.9rem', '& fieldset': { borderColor: 'var(--border)' }, '&:hover fieldset': { borderColor: 'var(--primary)' }, '&.Mui-focused fieldset': { borderColor: 'var(--primary)', borderWidth: '1px' } },
                      '& .MuiInputLabel-root': { fontFamily: 'var(--sans)', fontSize: '0.9rem' }
                    }}
                  >
                    <MenuItem value="LocalBusiness">Local Business (Generic)</MenuItem>
                    <MenuItem value="Restaurant">Restaurant</MenuItem>
                    <MenuItem value="MedicalBusiness">Medical Clinic / Dentist</MenuItem>
                    <MenuItem value="Store">Retail Store</MenuItem>
                    <MenuItem value="HomeAndConstructionBusiness">Plumber / Construction</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Street Address"
                    variant="outlined"
                    fullWidth
                    value={settings.localBusinessAddress || ''}
                    onChange={(e) => updateSetting({ localBusinessAddress: e.target.value })}
                    placeholder="123 Main St"
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 'var(--radius-inner)', fontFamily: 'var(--sans)', fontSize: '0.9rem', '& fieldset': { borderColor: 'var(--border)' }, '&:hover fieldset': { borderColor: 'var(--primary)' }, '&.Mui-focused fieldset': { borderColor: 'var(--primary)', borderWidth: '1px' } },
                      '& .MuiInputLabel-root': { fontFamily: 'var(--sans)', fontSize: '0.9rem' }
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    label="City"
                    variant="outlined"
                    fullWidth
                    value={settings.localBusinessCity || ''}
                    onChange={(e) => updateSetting({ localBusinessCity: e.target.value })}
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 'var(--radius-inner)', fontFamily: 'var(--sans)', fontSize: '0.9rem', '& fieldset': { borderColor: 'var(--border)' }, '&:hover fieldset': { borderColor: 'var(--primary)' }, '&.Mui-focused fieldset': { borderColor: 'var(--primary)', borderWidth: '1px' } },
                      '& .MuiInputLabel-root': { fontFamily: 'var(--sans)', fontSize: '0.9rem' }
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    label="Zip / Postal Code"
                    variant="outlined"
                    fullWidth
                    value={settings.localBusinessZip || ''}
                    onChange={(e) => updateSetting({ localBusinessZip: e.target.value })}
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 'var(--radius-inner)', fontFamily: 'var(--sans)', fontSize: '0.9rem', '& fieldset': { borderColor: 'var(--border)' }, '&:hover fieldset': { borderColor: 'var(--primary)' }, '&.Mui-focused fieldset': { borderColor: 'var(--primary)', borderWidth: '1px' } },
                      '& .MuiInputLabel-root': { fontFamily: 'var(--sans)', fontSize: '0.9rem' }
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    label="Phone Number"
                    variant="outlined"
                    fullWidth
                    value={settings.localBusinessPhone || ''}
                    onChange={(e) => updateSetting({ localBusinessPhone: e.target.value })}
                    sx={{
                      '& .MuiOutlinedInput-root': { borderRadius: 'var(--radius-inner)', fontFamily: 'var(--sans)', fontSize: '0.9rem', '& fieldset': { borderColor: 'var(--border)' }, '&:hover fieldset': { borderColor: 'var(--primary)' }, '&.Mui-focused fieldset': { borderColor: 'var(--primary)', borderWidth: '1px' } },
                      '& .MuiInputLabel-root': { fontFamily: 'var(--sans)', fontSize: '0.9rem' }
                    }}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Link Analytics Card */}
            <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                <LinkIcon sx={{ color: 'var(--primary)' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                  Link Analytics
                </Typography>
              </Box>

              <Grid container spacing={3.5}>
                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.excludeMenus} 
                        onChange={(e) => updateSetting({ excludeMenus: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          Exclude Menus
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Skip links in header/navigation.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.excludeFooters} 
                        onChange={(e) => updateSetting({ excludeFooters: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          Exclude Footers
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Skip links in footer sections.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.excludeSidebars} 
                        onChange={(e) => updateSetting({ excludeSidebars: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.9rem', color: 'var(--text-h)' }}>
                          Exclude Sidebars
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)' }}>
                          Skip links in widget areas.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Email & Report Preferences Card */}
            <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                <MailOutlineIcon sx={{ color: 'var(--primary)' }} />
                <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                  Email & Report Preferences
                </Typography>
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.enableScanEmail || false} 
                        onChange={(e) => updateSetting({ enableScanEmail: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.95rem', color: 'var(--text-h)' }}>
                          Email Report on Scan Completion
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.82rem', fontFamily: 'var(--sans)' }}>
                          Automatically send an email to the admin with key stats when a scan completes.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch 
                        checked={settings.enableScheduledEmail || false} 
                        onChange={(e) => updateSetting({ enableScheduledEmail: e.target.checked })}
                        sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: 'var(--primary)', '& + .MuiSwitch-track': { backgroundColor: 'var(--primary)' } } }}
                      />
                    }
                    label={
                      <Box>
                        <Typography sx={{ fontWeight: 600, fontFamily: 'var(--sans)', fontSize: '0.95rem', color: 'var(--text-h)' }}>
                          Enable Scheduled Email Reports
                        </Typography>
                        <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.82rem', fontFamily: 'var(--sans)' }}>
                          Send automated background reports on your selected email frequency.
                        </Typography>
                      </Box>
                    }
                  />
                </Grid>

                <Grid item xs={12}>
                  <FormControl fullWidth size="small" disabled={!settings.enableScheduledEmail}>
                    <InputLabel sx={{ fontFamily: 'var(--sans)', fontSize: '0.9rem' }}>Email Report Frequency</InputLabel>
                    <Select
                      label="Email Report Frequency"
                      value={settings.emailFrequency || 'Weekly'}
                      onChange={(e) => updateSetting({ emailFrequency: e.target.value })}
                      sx={{
                        borderRadius: 'var(--radius-inner)',
                        fontFamily: 'var(--sans)',
                        fontSize: '0.9rem',
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--border)' },
                      }}
                    >
                      <MenuItem value="Daily" sx={{ fontFamily: 'var(--sans)', fontSize: '0.88rem' }}>Daily (Every 24 Hours)</MenuItem>
                      <MenuItem value="Weekly" sx={{ fontFamily: 'var(--sans)', fontSize: '0.88rem' }}>Weekly (Every 7 Days)</MenuItem>
                      <MenuItem value="Monthly" sx={{ fontFamily: 'var(--sans)', fontSize: '0.88rem' }}>Monthly (Every 30 Days)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="Email Recipients"
                    variant="outlined"
                    fullWidth
                    value={settings.emailRecipients || ''}
                    onChange={(e) => updateSetting({ emailRecipients: e.target.value })}
                    placeholder="admin@example.com, seo@example.com"
                    helperText="Comma-separated list of email addresses that will receive the reports."
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 'var(--radius-inner)',
                        fontFamily: 'var(--sans)',
                        fontSize: '0.9rem',
                        '& fieldset': { borderColor: 'var(--border)' },
                        '&:hover fieldset': { borderColor: 'var(--primary)' },
                        '&.Mui-focused fieldset': { borderColor: 'var(--primary)', borderWidth: '1px' }
                      },
                      '& .MuiInputLabel-root': { fontFamily: 'var(--sans)', fontSize: '0.9rem' },
                      '& .MuiFormHelperText-root': { fontFamily: 'var(--sans)', fontSize: '0.78rem' }
                    }}
                  />
                </Grid>
              </Grid>
            </Box>
          </Box>
        </Grid>

        {/* Right Columns - Schedules, Exclusions, Action Button */}
        <Grid item xs={12} lg={4}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, height: '100%' }}>
            {/* Schedule configuration */}
            <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                <AccessTimeIcon sx={{ color: 'var(--primary)' }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 700, fontFamily: 'var(--sans)', color: 'var(--text-h)' }}>
                  Audit Trigger Schedule
                </Typography>
              </Box>
              <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.82rem', fontFamily: 'var(--sans)', mb: 2 }}>
                Schedule cron tasks to audit your pages automatically in the background.
              </Typography>
              <Select
                value={settings.schedule}
                onChange={(e) => updateSetting({ schedule: e.target.value })}
                fullWidth
                sx={{
                  borderRadius: 'var(--radius-inner)',
                  fontFamily: 'var(--sans)',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  backgroundColor: 'color-mix(in oklab, var(--ink) 5%, transparent)',
                  border: '1px solid var(--border)',
                  '.MuiOutlinedInput-notchedOutline': { border: 'none' },
                  '&:hover': {
                    backgroundColor: 'color-mix(in oklab, var(--ink) 10%, transparent)',
                    border: '1px solid var(--primary)'
                  },
                  '&.Mui-focused': { border: '1px solid var(--primary)' }
                }}
              >
                <MenuItem value="Disabled" sx={{ fontFamily: 'var(--sans)', fontSize: '0.88rem' }}>Disabled (Manual Only)</MenuItem>
                <MenuItem value="Daily" sx={{ fontFamily: 'var(--sans)', fontSize: '0.88rem' }}>Every 24 Hours (Daily)</MenuItem>
                <MenuItem value="Weekly" sx={{ fontFamily: 'var(--sans)', fontSize: '0.88rem' }}>Every 7 Days (Weekly)</MenuItem>
                <MenuItem value="Monthly" sx={{ fontFamily: 'var(--sans)', fontSize: '0.88rem' }}>Every 30 Days (Monthly)</MenuItem>
              </Select>
            </Box>

            {/* Exclusion configuration */}
            <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
              <Typography sx={{ fontWeight: 700, fontFamily: 'var(--sans)', color: 'var(--text-h)', mb: 1 }}>
                Exclude URL Patterns
              </Typography>
              <Typography sx={{ color: 'var(--text)', opacity: 0.8, fontSize: '0.8rem', fontFamily: 'var(--sans)', mb: 2 }}>
                Write exact regex patterns or standard path filters (one per line) to block from indexing:
              </Typography>
              <TextField
                multiline
                rows={4}
                value={settings.excludePatterns}
                onChange={(e) => updateSetting({ excludePatterns: e.target.value })}
                fullWidth
                placeholder="*/sample-page/*"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    fontFamily: 'var(--mono)',
                    fontSize: '0.8rem',
                    borderRadius: 'var(--radius-inner)',
                    backgroundColor: 'color-mix(in oklab, var(--ink) 2%, transparent)',
                    '& fieldset': {
                      borderColor: 'var(--border)'
                    },
                    '&:hover fieldset': {
                      borderColor: 'var(--primary)'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: 'var(--primary)',
                      borderWidth: '1px'
                    }
                  }
                }}
              />
            </Box>

            {/* Reset card */}
            <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)', textAlign: 'center', borderColor: 'color-mix(in oklab, var(--danger) 20%, transparent)', borderWidth: '1px', borderStyle: 'solid' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'var(--sans)', color: '#ef4444', mb: 1 }}>
                Danger Zone
              </Typography>
              <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)', mb: 2.5 }}>
                Completely reset all plugin data, including audit history, settings, and scanned pages. This action cannot be undone.
              </Typography>
              <Button
                variant="contained"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => setOpenResetDialog(true)}
                sx={{
                  width: '100%',
                  py: 1.5,
                  fontSize: '0.95rem',
                  fontFamily: 'var(--sans)',
                  borderRadius: '10px',
                  bgcolor: 'var(--danger, #b32d2e) !important',
                  color: '#ffffff !important',
                  borderColor: 'var(--danger, #b32d2e) !important',
                  boxShadow: 'none !important',
                  '&:hover': {
                    bgcolor: '#991b1b !important',
                    boxShadow: 'none !important',
                  },
                }}
              >
                Reset Plugin Data
              </Button>
            </Box>

            {/* Action card */}
            <Box
              className="glass-panel"
              sx={{
                p: 2.5,
                borderRadius: 'var(--radius)',
                textAlign: 'center',
                position: { xs: 'static', lg: 'sticky' },
                top: { lg: 48 },
                zIndex: 10,
                boxShadow: { lg: '0 6px 20px oklch(10% 0.02 268 / 0.08) !important' },
              }}
            >
              <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)', mb: 2.5 }}>
                Double check your changes before applying. Saved settings will immediately control the next crawler sweep.
              </Typography>
              {dirty && (
                <Chip
                  size="small"
                  label="Unsaved changes"
                  sx={{ mb: 1.5, fontFamily: 'var(--sans)', bgcolor: 'color-mix(in oklab, var(--warning) 14%, transparent)', color: 'var(--warning)' }}
                />
              )}
              <Button
                variant="contained"
                className="btn-glow btn-pulse"
                startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
                onClick={handleSave}
                disabled={saving}
                sx={{
                  width: '100%',
                  py: 1.5,
                  fontSize: '0.95rem',
                  fontFamily: 'var(--sans)'
                }}
              >
                {saving ? 'Updating Options...' : 'Apply Configurations'}
              </Button>
              {lastSavedAt && (
                <Typography sx={{ mt: 1.5, fontSize: '0.8rem', color: 'var(--success)', fontFamily: 'var(--sans)' }}>
                  ✓ Settings saved at {lastSavedAt.toLocaleTimeString()}
                </Typography>
              )}
            </Box>
          </Box>
        </Grid>
      </Grid>

      {/* Modern success alert popup */}
      <Snackbar 
        open={openToast} 
        autoHideDuration={4000} 
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseToast} 
          severity="success" 
          sx={{ 
            borderRadius: 'var(--radius-inner)', 
            fontFamily: 'var(--sans)', 
            fontWeight: 600,
            boxShadow: 'none',
            border: '1px solid color-mix(in oklab, var(--success) 25%, transparent)'
          }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>

      <Snackbar 
        open={errorToast} 
        autoHideDuration={6000} 
        onClose={handleCloseErrorToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={handleCloseErrorToast} 
          severity="error" 
          sx={{ 
            borderRadius: 'var(--radius-inner)', 
            fontFamily: 'var(--sans)', 
            fontWeight: 600,
            boxShadow: 'none',
            border: '1px solid color-mix(in oklab, var(--danger) 25%, transparent)'
          }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>

      {/* Reset Confirmation Dialog */}
      <Dialog
        open={openResetDialog}
        onClose={() => !resetting && setOpenResetDialog(false)}
        container={() => document.getElementById('frank-seo-audit-root')}
        PaperProps={{
          sx: {
            borderRadius: 'var(--radius)',
            padding: '16px',
            backgroundColor: 'var(--bg)',
            backgroundImage: 'none',
            border: '1px solid var(--border)',
            boxShadow: 'none'
          }
        }}
        slotProps={{
          backdrop: {
            sx: {
              
              backgroundColor: 'rgba(15, 23, 42, 0.3)'
            }
          }
        }}
      >
        <DialogTitle sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: '#ef4444' }}>
          Reset Plugin?
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ fontFamily: 'var(--sans)', color: 'var(--text)' }}>
            Are you absolutely sure you want to reset the plugin? This will reset all your configurations to fresh defaults, purge XML sitemap caches, and delete page audit history, 404 logs, and redirects permanently.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ padding: '16px 24px' }}>
          <Button 
            onClick={() => setOpenResetDialog(false)} 
            disabled={resetting}
            sx={{ 
              color: 'var(--text-h)', 
              fontFamily: 'var(--sans)',
              fontWeight: 600
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleReset} 
            color="error" 
            variant="contained" 
            disabled={resetting}
            startIcon={resetting ? <CircularProgress size={16} color="inherit" /> : <DeleteIcon />}
            sx={{ 
              fontFamily: 'var(--sans)', 
              fontWeight: 600,
              borderRadius: '8px',
              padding: '8px 16px',
              boxShadow: 'none'
            }}
          >
            {resetting ? 'Resetting...' : 'Yes, Reset Plugin'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Settings;
