import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import {
  getProAiSettings,
  getProAnchors,
  getProBrokenLinks,
  getProCoverage,
  getProDensity,
  getProDuplicates,
  getProExports,
  getProGraph,
  getProGrowthTools,
  getProOrphans,
  getProSuggestions,
} from '../api';
import {
  AnchorsTab,
  CoverageTab,
  DensityTab,
  DepthTab,
  DuplicatesTab,
  OrphansTab,
} from '../components/pro/ProReportTabs';
import ProRepairTab from '../components/pro/ProRepairTab';
import ProSuggestionsTab from '../components/pro/ProSuggestionsTab';
import ProExportsTab from '../components/pro/ProExportsTab';
import ProAiTab from '../components/pro/ProAiTab';
import ProToolsTab from '../components/pro/ProToolsTab';
import PageSkeleton from '../components/PageSkeleton';

const PRO_TABS = [
  { slug: 'orphans', label: 'Orphan Pages' },
  { slug: 'coverage', label: 'Link Coverage' },
  { slug: 'anchors', label: 'Anchor Text' },
  { slug: 'density', label: 'Link Density' },
  { slug: 'depth', label: 'Click Depth' },
  { slug: 'duplicates', label: 'Content & Duplicates' },
  { slug: 'suggestions', label: 'Link Suggestions' },
  { slug: 'repair', label: 'Link Repair' },
  { slug: 'exports', label: 'Exports & Report' },
  { slug: 'tools', label: 'Pro Tools' },
  { slug: 'ai', label: 'AI Engine' },
];

const VALID_SLUGS = new Set(PRO_TABS.map((t) => t.slug));

function getInitialTab(search) {
  const hashTab = new URLSearchParams(search).get('tab');
  const winTab = new URLSearchParams(window.location.search).get('tab');
  const candidate = hashTab || winTab || 'orphans';
  return VALID_SLUGS.has(candidate) ? candidate : 'orphans';
}

export default function ProReports() {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(() => getInitialTab(location.search));
  const [loading, setLoading] = useState(true);
  const [tabData, setTabData] = useState({});
  const [exportUrls, setExportUrls] = useState({});
  const [notice, setNotice] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const hashTab = new URLSearchParams(location.search).get('tab');
    if (hashTab && VALID_SLUGS.has(hashTab) && hashTab !== activeTab) {
      setActiveTab(hashTab);
    }
  }, [location.search, activeTab]);

  const notify = useCallback((severity, text) => {
    setNotice({ severity, text });
  }, []);

  const fetchTab = useCallback(async (slug) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const exportsPromise = Object.keys(exportUrls).length === 0 ? getProExports() : null;

      let res;
      switch (slug) {
        case 'coverage':
          res = await getProCoverage();
          break;
        case 'anchors':
          res = await getProAnchors();
          break;
        case 'density':
          res = await getProDensity();
          break;
        case 'depth':
          res = await getProGraph();
          break;
        case 'duplicates':
          res = await getProDuplicates();
          break;
        case 'repair':
          res = await getProBrokenLinks();
          break;
        case 'suggestions':
          res = await getProSuggestions();
          break;
        case 'exports':
          res = await getProExports();
          break;
        case 'tools':
          res = await getProGrowthTools();
          break;
        case 'ai':
          res = await getProAiSettings();
          break;
        default:
          res = await getProOrphans();
          break;
      }

      if (exportsPromise) {
        try {
          const exp = await exportsPromise;
          const map = {};
          (exp?.datasets || []).forEach((d) => {
            map[d.slug] = d.download_url;
          });
          setExportUrls(map);
        } catch {
          // Non-fatal if exports URL map fails.
        }
      } else if (slug === 'exports' && res?.datasets) {
        const map = {};
        res.datasets.forEach((d) => {
          map[d.slug] = d.download_url;
        });
        setExportUrls(map);
      }

      setTabData((prev) => ({ ...prev, [slug]: res }));
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Could not load Pro report data.');
    }
    setLoading(false);
  }, [exportUrls]);

  useEffect(() => {
    fetchTab(activeTab);
  }, [activeTab]);

  const handleTabChange = (_, nextSlug) => {
    setNotice(null);
    setActiveTab(nextSlug);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', nextSlug);
    window.history.replaceState(null, '', url.toString());
    navigate(`/pro-reports?tab=${nextSlug}`, { replace: true });
  };

  const currentData = tabData[activeTab];
  const isEmptyAudit =
    activeTab !== 'ai' &&
    activeTab !== 'tools' &&
    !loading &&
    !errorMsg &&
    currentData &&
    ((activeTab === 'suggestions' && (currentData.pages || []).length === 0) ||
      (activeTab === 'exports' && (currentData.executive_summary?.total_pages || 0) === 0) ||
      (activeTab !== 'suggestions' &&
        activeTab !== 'exports' &&
        activeTab !== 'repair' &&
        Number(currentData.total || 0) === 0));

  return (
    <Box>
      {/* Header matching Dashboard.jsx */}
      <Box
        className="fsp-no-print"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontFamily: 'var(--display, var(--font-display))',
              fontWeight: 700,
              color: 'var(--text-h)',
              letterSpacing: '-0.02em',
              mb: 0.5,
            }}
          >
            SEO Reports &amp; AI
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--muted)', maxWidth: 760 }}>
            Pro reports are built from the pages and links saved by your last site audit. Rescan your site from the Dashboard to refresh them.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          size="small"
          startIcon={<RefreshIcon />}
          disabled={loading}
          onClick={() => fetchTab(activeTab)}
          sx={{
            borderRadius: 'var(--radius-inner)',
            borderColor: 'var(--border)',
            color: 'var(--text-h)',
            fontWeight: 600,
            height: 38,
          }}
        >
          Refresh
        </Button>
      </Box>

      {/* Underlined Tabs matching Dashboard.jsx */}
      <Box className="fsp-no-print" sx={{ borderBottom: '1px solid var(--border)', mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="SEO Reports sections"
          sx={{
            minHeight: 44,
            '& .MuiTabs-indicator': {
              bgcolor: 'var(--primary)',
              height: '3px',
              borderRadius: '3px 3px 0 0',
            },
            '& .MuiTab-root': {
              fontFamily: 'var(--sans)',
              fontWeight: 700,
              fontSize: '0.92rem',
              color: 'var(--text)',
              textTransform: 'none',
              pb: 1.5,
              '&.Mui-selected': {
                color: 'var(--primary)',
              },
            },
          }}
        >
          {PRO_TABS.map((t) => (
            <Tab key={t.slug} value={t.slug} label={t.label} />
          ))}
        </Tabs>
      </Box>

      {notice && (
        <Alert
          severity={notice.severity}
          onClose={() => setNotice(null)}
          sx={{ mb: 2 }}
        >
          {notice.text}
        </Alert>
      )}

      {errorMsg && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMsg}
        </Alert>
      )}

      {loading && !currentData ? (
        <PageSkeleton
          variant={activeTab === 'ai' || activeTab === 'exports' || activeTab === 'tools' ? 'cards' : 'dashboard'}
          cards={4}
          rows={6}
        />
      ) : isEmptyAudit ? (
        <Paper
          variant="outlined"
          sx={{ p: 3, bgcolor: 'var(--paper-2)', borderColor: 'var(--rule)', borderRadius: 1.5 }}
        >
          <Alert severity="info" sx={{ mb: 2 }}>
            No audit data yet. Run a site scan from the Dashboard to populate all link, depth, duplicate, and export reports.
          </Alert>
          <Button variant="contained" onClick={() => navigate('/')}>
            Go to Dashboard &amp; Run Site Scan
          </Button>
        </Paper>
      ) : (
        <>
          {activeTab === 'orphans' && <OrphansTab data={currentData} exportUrl={exportUrls.orphans} />}
          {activeTab === 'coverage' && <CoverageTab data={currentData} exportUrl={exportUrls.coverage} />}
          {activeTab === 'anchors' && <AnchorsTab data={currentData} exportUrl={exportUrls.anchors} />}
          {activeTab === 'density' && <DensityTab data={currentData} exportUrl={exportUrls.density} />}
          {activeTab === 'depth' && <DepthTab data={currentData} exportUrl={exportUrls.depth} />}
          {activeTab === 'duplicates' && (
            <DuplicatesTab
              data={currentData}
              exportUrl={exportUrls.duplicates}
              onNotify={notify}
            />
          )}
          {activeTab === 'repair' && (
            <ProRepairTab
              data={currentData}
              exportUrl={exportUrls.broken}
              onRefresh={() => fetchTab('repair')}
              onNotify={notify}
            />
          )}
          {activeTab === 'suggestions' && (
            <ProSuggestionsTab
              data={currentData}
              onRefresh={() => fetchTab('suggestions')}
              onNotify={notify}
            />
          )}
          {activeTab === 'exports' && (
            <ProExportsTab
              data={currentData}
              onRefresh={() => fetchTab('exports')}
              onNotify={notify}
            />
          )}
          {activeTab === 'tools' && (
            <ProToolsTab
              data={currentData}
              onRefresh={() => fetchTab('tools')}
              onNotify={notify}
            />
          )}
          {activeTab === 'ai' && (
            <ProAiTab
              data={currentData}
              onRefresh={() => fetchTab('ai')}
              onNotify={notify}
            />
          )}
        </>
      )}
    </Box>
  );
}
