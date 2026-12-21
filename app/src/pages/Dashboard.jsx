import React, { useEffect, useState, useMemo, useRef } from 'react';
import { 
  Typography, 
  Paper, 
  Box, 
  Grid, 
  Button, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  CircularProgress,
  InputBase,
  ButtonGroup,
  Checkbox,
  IconButton,
  TablePagination,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  TableSortLabel,
  Select,
  FormControl,
  Tabs,
  Tab,
  TextField
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SearchIcon from '@mui/icons-material/Search';
import PageviewIcon from '@mui/icons-material/Pageview';
import BugReportIcon from '@mui/icons-material/BugReport';
import SpeedIcon from '@mui/icons-material/Speed';
import LaunchIcon from '@mui/icons-material/Launch';
import RefreshIcon from '@mui/icons-material/Refresh';
import FilterListIcon from '@mui/icons-material/FilterList';
import DeleteIcon from '@mui/icons-material/Delete';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';

import { getSummary, getPages, triggerScan, deletePage, bulkDeletePages, getPagesToScan, getSettings, triggerScanComplete, runCompetitorAudit, startBackgroundScan, getScanProgress, generateCompetitorStrategy, generateSeoMetaBulk } from '../api';
import { useNavigate } from 'react-router-dom';

// A generated strategy is worth keeping: re-running the audit used to throw it
// away, so the owner paid for the same steps twice. Stored per competitor URL.
const strategyStorageKey = (url) => `frank-seo-strategy:${String(url || '').trim().replace(/\/+$/, '')}`;

function Dashboard() {
  const [summary, setSummary] = useState({ total_pages: 0, total_issues: 0, average_score: 0 });
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scoreFilter, setScoreFilter] = useState('all'); // 'all', 'excellent', 'warning', 'critical'
  const [postTypeFilter, setPostTypeFilter] = useState('all');
  
  const [scanProgress, setScanProgress] = useState(0);
  const [scanTotal, setScanTotal] = useState(0);
  const [scanCurrent, setScanCurrent] = useState(0);
  const [scanStatusText, setScanStatusText] = useState('');
  const scanCancelledRef = React.useRef(false);

  const handleCancelScan = async () => {
    scanCancelledRef.current = true;
    if (pollRef.current) clearInterval(pollRef.current);
    setScanStatusText("Cancelling scan...");
    try {
      await getScanProgress(true); // cancel flag
      await fetchData();
    } catch (e) {
      console.error(e);
    } finally {
      setScanning(false);
    }
  };

  // Pagination & deletion states
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedPages, setSelectedPages] = useState([]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteType, setDeleteType] = useState('single'); // 'single' or 'bulk'
  const [targetId, setTargetId] = useState(null);

  // Sorting state
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('');

  // Column visibility state
  const [columnVisibility, setColumnVisibility] = useState({
    url: true,
    title: true,
    postType: true,
    score: true,
    errors: true,
    warnings: true,
    inboundLinks: false,
    outboundLinks: false,
    createdDate: true,
  });
  const [anchorElColumnMenu, setAnchorElColumnMenu] = useState(null);
  const openColumnMenu = Boolean(anchorElColumnMenu);

  const handleColumnMenuClick = (event) => {
    setAnchorElColumnMenu(event.currentTarget);
  };
  const handleColumnMenuClose = () => {
    setAnchorElColumnMenu(null);
  };

  const handleToggleColumn = (column) => {
    setColumnVisibility(prev => ({
      ...prev,
      [column]: !prev[column]
    }));
  };

  const navigate = useNavigate();

  // Dynamically extract unique post types from loaded data
  const uniquePostTypes = useMemo(() => {
    const types = new Set(pages.map(p => (p.post_type || 'post').toLowerCase()));
    return Array.from(types).sort();
  }, [pages]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const summaryData = await getSummary();
      const pagesData = await getPages();
      setSummary(summaryData);
      
      // Coerce page_id fields to standard JS Numbers to prevent type mismatches (string vs number)
      const normalizedPages = (pagesData.pages || []).map(p => ({
        ...p,
        page_id: Number(p.page_id)
      }));
      
      setPages(normalizedPages);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();

    // Check if background scan is already running when component mounts
    const checkActiveScan = async () => {
      try {
        const progress = await getScanProgress();
        if (progress.status === 'running') {
          setScanning(true);
          setScanTotal(progress.total);
          setScanCurrent(progress.completed);
          setScanProgress(Math.min(100, Math.round((progress.completed / progress.total) * 100)));
          setScanStatusText(`Resuming audit for ${progress.total} pages...`);
          startPolling();
        }
      } catch (e) {
        console.error(e);
      }
    };
    checkActiveScan();
    
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  // A ref (not a local) so the interval survives re-renders and can be cleared
  // on unmount. Previously the initial interval was never assigned/cleared and
  // every return to the dashboard started another one.
  const pollRef = useRef(null);

  const startPolling = () => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      if (scanCancelledRef.current) {
        clearInterval(pollRef.current);
        setScanning(false);
        return;
      }

      try {
        const progress = await getScanProgress();
        
        if (progress.status === 'idle' || progress.status === 'cancelled') {
          clearInterval(pollRef.current);
          if (!scanCancelledRef.current) {
            setScanStatusText(progress.status === 'cancelled' ? "Audit cancelled." : "Audit status idle.");
            setTimeout(() => setScanning(false), 2000);
          }
          return;
        }

        if (progress.status === 'completed') {
          clearInterval(pollRef.current);
          setScanCurrent(progress.total);
          setScanProgress(100);
          setScanStatusText("Audit complete! Updating dashboard...");
          await fetchData();
          setTimeout(() => setScanning(false), 2000);
          return;
        }

        // Still running
        setScanTotal(progress.total);
        setScanCurrent(progress.completed);
        const percent = Math.min(100, Math.round((progress.completed / progress.total) * 100));
        setScanProgress(percent);
        setScanStatusText(`Auditing page ${progress.completed} of ${progress.total}...`);

      } catch (e) {
        console.error("Polling error:", e);
        clearInterval(pollRef.current);
        setScanStatusText("Scan connection lost. Please refresh.");
        setTimeout(() => setScanning(false), 2000);
      }
    }, 2000); // Poll every 2 seconds
  };

  const handleScan = async () => {
    scanCancelledRef.current = false;
    setScanning(true);
    setScanProgress(0);
    setScanCurrent(0);
    setScanTotal(0);
    setScanStatusText("Initializing background audit...");

    try {
      const response = await startBackgroundScan();
      if (!response.success) {
        setScanStatusText(response.message || "Failed to start background scan.");
        setTimeout(() => setScanning(false), 2000);
        return;
      }

      setScanTotal(response.total);
      setScanStatusText(`Background audit queued for ${response.total} pages...`);
      
      // Start polling the backend for progress
      startPolling();

    } catch (error) {
      console.error("Scan failed:", error);
      setScanStatusText("Scan failed. Check console logs.");
      setTimeout(() => setScanning(false), 2000);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return '#10b981';
    if (score >= 70) return '#f59e0b';
    return '#ef4444';
  };

  const getScoreBgClass = (score) => {
    if (score >= 90) return 'metric-card-success';
    if (score >= 70) return 'metric-card-indigo';
    return 'metric-card-pink';
  };

  // Sorting logic
  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const descendingComparator = (a, b, orderBy) => {
    let aValue = a[orderBy];
    let bValue = b[orderBy];
    
    // Handle string comparisons case-insensitively if possible
    if (typeof aValue === 'string') aValue = aValue.toLowerCase();
    if (typeof bValue === 'string') bValue = bValue.toLowerCase();

    // Handle potential nulls or undefined
    if (aValue === null || aValue === undefined) aValue = '';
    if (bValue === null || bValue === undefined) bValue = '';

    if (bValue < aValue) {
      return -1;
    }
    if (bValue > aValue) {
      return 1;
    }
    return 0;
  };

  const getComparator = (order, orderBy) => {
    return order === 'desc'
      ? (a, b) => descendingComparator(a, b, orderBy)
      : (a, b) => -descendingComparator(a, b, orderBy);
  };

  const stableSort = (array, comparator) => {
    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
      const order = comparator(a[0], b[0]);
      if (order !== 0) {
        return order;
      }
      return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
  };

  // Perform dynamic interactive filtering
  let filteredPages = pages.filter(page => {
    const matchesSearch = page.url.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          page.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesScore = true;
    if (scoreFilter === 'excellent') {
      matchesScore = page.seo_score >= 90;
    } else if (scoreFilter === 'warning') {
      matchesScore = page.seo_score >= 70 && page.seo_score < 90;
    } else if (scoreFilter === 'critical') {
      matchesScore = page.seo_score < 70;
    }

    const matchesPostType = postTypeFilter === 'all' || 
      (page.post_type || 'post').toLowerCase() === postTypeFilter;
    
    return matchesSearch && matchesScore && matchesPostType;
  });

  if (orderBy) {
    filteredPages = stableSort(filteredPages, getComparator(order, orderBy));
  }

  const paginatedPages = filteredPages.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const isSelected = (id) => {
    return selectedPages.map(Number).includes(Number(id));
  };

  const handleSelectClick = (event, id) => {
    const normalizedId = Number(id);
    setSelectedPages((prev) => {
      const normalizedPrev = prev.map(Number);
      if (normalizedPrev.includes(normalizedId)) {
        return normalizedPrev.filter(item => item !== normalizedId);
      } else {
        return [...normalizedPrev, normalizedId];
      }
    });
  };

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const paginatedIds = paginatedPages.map(p => Number(p.page_id));
      setSelectedPages(prev => {
        const normalizedPrev = prev.map(Number);
        const newSelected = [...normalizedPrev];
        paginatedIds.forEach(id => {
          if (!newSelected.includes(id)) {
            newSelected.push(id);
          }
        });
        return newSelected;
      });
    } else {
      const paginatedIds = paginatedPages.map(p => Number(p.page_id));
      setSelectedPages(prev => {
        const normalizedPrev = prev.map(Number);
        return normalizedPrev.filter(id => !paginatedIds.includes(id));
      });
    }
  };

  const isAllSelectedOnPage = paginatedPages.length > 0 && paginatedPages.every(p => selectedPages.map(Number).includes(Number(p.page_id)));
  const isSomeSelectedOnPage = paginatedPages.length > 0 && paginatedPages.some(p => selectedPages.map(Number).includes(Number(p.page_id))) && !isAllSelectedOnPage;

  const handleRowClick = (event, id) => {
    const target = event.target;
    // Don't toggle selection if clicking on buttons, links, or inputs/checkbox wrappers
    if (
      target.closest('a') ||
      target.closest('button') ||
      target.closest('.MuiIconButton-root') ||
      target.closest('.MuiCheckbox-root')
    ) {
      return;
    }
    handleSelectClick(event, id);
  };

  const handleConfirmDelete = async () => {
    setDeleteConfirmOpen(false);
    setLoading(true);
    try {
      if (deleteType === 'single') {
        await deletePage(targetId);
        setSelectedPages(prev => prev.filter(id => id !== targetId));
      } else {
        await bulkDeletePages(selectedPages);
        setSelectedPages([]);
      }
      await fetchData();
    } catch (error) {
      console.error("Deletion failed:", error);
    }
    setLoading(false);
  };

  const [activeTab, setActiveTab] = useState('site-audit');
  
  // Competitor Audit States
  const [competitorUrl, setCompetitorUrl] = useState('');
  const [auditingCompetitor, setAuditingCompetitor] = useState(false);
  const [competitorResult, setCompetitorResult] = useState(null);
  const [competitorError, setCompetitorError] = useState('');

  // AI strategy is opt-in and only offered when the owner stored their own key.
  const [hasApiKey, setHasApiKey] = useState(false);
  const [strategy, setStrategy] = useState(null);
  const [strategyLoading, setStrategyLoading] = useState(false);
  const [strategyError, setStrategyError] = useState('');

  // Bulk AI generation for the selected pages
  const [bulkGenerating, setBulkGenerating] = useState(false);
  const [bulkMessage, setBulkMessage] = useState('');
  const [bulkAiConfirmOpen, setBulkAiConfirmOpen] = useState(false);

  useEffect(() => {
    getSettings()
      .then((response) => {
        const settings = response?.settings || response || {};
        // The key itself is never sent to the browser.
        setHasApiKey(Boolean(settings.hasGeminiApiKey || settings.hasAiProvider));
      })
      .catch(() => setHasApiKey(false));
  }, []);

  const handleBulkAi = async () => {
    if (!selectedPages.length) return;

    setBulkGenerating(true);
    setBulkMessage('');

    try {
      const response = await generateSeoMetaBulk(selectedPages);
      const results = response?.results || [];
      const done = results.filter((item) => item.success).length;
      const failed = results.filter((item) => !item.success);
      const skipped = selectedPages.length - results.length;

      if (failed.length) {
        setBulkMessage(`${done} updated, ${failed.length} failed: ${failed[0].message}`);
      } else {
        setBulkMessage(
          `${done} ${done === 1 ? 'page' : 'pages'} updated.` +
            (skipped > 0 ? ` ${skipped} left for the next run (limit ${response?.limit || 5} per run).` : '')
        );
      }
    } catch (err) {
      console.error('Bulk AI generation failed:', err);
      setBulkMessage(err.response?.data?.message || 'Bulk generation failed.');
    } finally {
      setBulkGenerating(false);
    }
  };

  const handleStrategy = async () => {
    if (!competitorResult) return;
    setStrategyLoading(true);
    setStrategyError('');
    setStrategy(null);
    try {
      const response = await generateCompetitorStrategy(
        competitorResult.url,
        competitorResult.issues,
        summary?.average_score
      );
      if (response && response.success) {
        const steps = response.steps || [];
        setStrategy(steps);

        try {
          window.localStorage.setItem(strategyStorageKey(competitorResult.url), JSON.stringify(steps));
        } catch (storageError) {
          // Storage can be full or disabled; the strategy is still on screen.
        }
      } else {
        setStrategyError(response?.message || 'Could not generate a strategy.');
      }
    } catch (err) {
      console.error('Competitor strategy error:', err);
      setStrategyError(err.response?.data?.message || err.message || 'Could not generate a strategy.');
    } finally {
      setStrategyLoading(false);
    }
  };

  const handleCompetitorAudit = async () => {
    if (!competitorUrl) return;
    
    // Simple URL validation
    try {
      new URL(competitorUrl);
    } catch (_) {
      setCompetitorError('Please enter a valid absolute URL (e.g., https://example.com)');
      return;
    }

    setAuditingCompetitor(true);
    setCompetitorError('');
    setCompetitorResult(null);
    setStrategy(null);
    setStrategyError('');

    try {
      const response = await runCompetitorAudit(competitorUrl);
      if (response && response.success) {
        setCompetitorResult(response);

        // Bring back the strategy generated for this URL earlier, if any.
        try {
          const saved = JSON.parse(window.localStorage.getItem(strategyStorageKey(response.url)) || 'null');
          if (Array.isArray(saved) && saved.length) {
            setStrategy(saved);
          }
        } catch (storageError) {
          // Malformed or unavailable storage: start without a strategy.
        }
      } else {
        setCompetitorError(response?.message || 'Competitor audit failed.');
      }
    } catch (err) {
      console.error("Competitor audit API error:", err);
      const message = err.response?.data?.message || err.message || 'An error occurred during competitor audit.';
      setCompetitorError(message);
    } finally {
      setAuditingCompetitor(false);
    }
  };

  return (
    <Box sx={{ fontFamily: 'var(--sans)' }}>
      {/* Dashboard Top Header Banner */}
      <Box
        className="page-head"
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          pb: 2,
          mb: 2.5,
          borderBottom: '1px solid var(--rule)',
          flexWrap: 'wrap',
          rowGap: 1.5
        }}
      >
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
            SEO Analysis <span className="gradient-text">Overview</span>
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            Real-time crawler data, performance diagnostic results, and critical optimization summaries.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            onClick={fetchData}
            disabled={loading || scanning}
            sx={{
              borderColor: 'var(--border)',
              color: 'var(--text-h)',
              borderRadius: 'var(--radius-inner)',
              px: 2,
              py: 1.2,
              fontFamily: 'var(--sans)',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': {
                borderColor: 'var(--primary)',
                backgroundColor: 'color-mix(in oklab, var(--accent) 4%, transparent)'
              }
            }}
            startIcon={<RefreshIcon />}
          >
            Refresh
          </Button>
          <Button 
            variant="contained" 
            className={`btn-glow ${scanning ? '' : 'btn-pulse'}`}
            startIcon={scanning ? <CircularProgress size={20} color="inherit" /> : <PlayArrowIcon />}
            onClick={handleScan}
            disabled={scanning}
            sx={{
              px: 3.5,
              py: 1.2,
              fontFamily: 'var(--sans)'
            }}
          >
            {scanning ? 'Scanning Workspace...' : 'Run Global Audit'}
          </Button>
        </Box>
      </Box>

      {/* Tabs Switcher */}
      <Box sx={{ borderBottom: '1px solid var(--border)', mb: 2.5 }}>
        <Tabs 
          value={activeTab} 
          onChange={(e, val) => {
            setActiveTab(val);
            setCompetitorError('');
          }}
          sx={{
            '& .MuiTabs-indicator': {
              backgroundColor: 'var(--primary)',
              height: '3px',
              borderRadius: '3px 3px 0 0'
            },
            '& .MuiTab-root': {
              fontFamily: 'var(--sans)',
              fontWeight: 700,
              fontSize: '0.95rem',
              color: 'var(--text)',
              textTransform: 'none',
              pb: 1.5,
              '&.Mui-selected': {
                color: 'var(--primary)'
              }
            }
          }}
        >
          <Tab label="Site Audit Overview" value="site-audit" />
          <Tab label="Competitor Analysis" value="competitor-analysis" />
        </Tabs>
      </Box>

      {activeTab === 'site-audit' && (
        <>
          {/* Progress Bar Panel when scanning */}
      {scanning && (
        <Box 
          className="glass-panel" 
          sx={{ 
            p: 2.5, 
            mb: 2.5, 
            borderRadius: 'var(--radius)',
            borderLeft: '4px solid var(--primary)',
            background: 'transparent',
            boxShadow: 'var(--glass-shadow)',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <CircularProgress size={20} sx={{ color: 'var(--primary)' }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'var(--text-h)', fontFamily: 'var(--sans)' }}>
                {scanStatusText}
              </Typography>
            </Box>
            {scanTotal > 0 && (
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--sans)' }}>
                {scanCurrent} of {scanTotal} Pages Audited ({scanProgress}%)
              </Typography>
            )}
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ flexGrow: 1, height: 8, bgcolor: 'color-mix(in oklab, var(--accent) 10%, transparent)', borderRadius: 4, overflow: 'hidden', position: 'relative' }}>
              <Box 
                sx={{ 
                  height: '100%', 
                  width: `${scanProgress}%`, 
                  bgcolor: 'var(--primary)', 
                  borderRadius: 4, 
                  transition: 'width 0.4s ease' 
                }} 
              />
            </Box>
            <Button
              variant="outlined"
              size="small"
              onClick={handleCancelScan}
              sx={{
                borderColor: 'var(--error)',
                color: 'var(--error)',
                borderRadius: '8px',
                textTransform: 'none',
                fontFamily: 'var(--sans)',
                fontWeight: 600,
                '&:hover': {
                  bgcolor: 'color-mix(in oklab, var(--danger) 5%, transparent)',
                  borderColor: 'var(--error)'
                }
              }}
            >
              Cancel Scan
            </Button>
          </Box>
        </Box>
      )}

      {loading ? (
        <Box className="glass-panel" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4, borderRadius: 'var(--radius)' }}>
          <CircularProgress sx={{ color: 'var(--primary)' }} />
        </Box>
      ) : (
        <>
          {/* Visual Glass Metrics Grid */}
          <Grid container spacing={3.5} sx={{ mb: 4.5 }}>
            <Grid item xs={12} md={4}>
              <Box className="glass-panel metric-card-indigo" sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 2.5 }}>
                <Box className="metric-icon-bg" sx={{ bgcolor: 'color-mix(in oklab, var(--accent) 8%, transparent)', color: 'var(--primary)' }}>
                  <PageviewIcon sx={{ fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ color: 'var(--text)', fontWeight: 500, mb: 0.5 }}>
                    Total Pages Scanned
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 800, color: 'var(--text-h)', letterSpacing: '-0.02em' }}>
                    {summary.total_pages}
                  </Typography>
                </Box>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Box className="glass-panel metric-card-pink" sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 2.5 }}>
                <Box className="metric-icon-bg" sx={{ bgcolor: 'color-mix(in oklab, var(--accent-2) 8%, transparent)', color: 'var(--secondary)' }}>
                  <BugReportIcon sx={{ fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ color: 'var(--text)', fontWeight: 500, mb: 0.5 }}>
                    Open SEO Issues
                  </Typography>
                  <Typography 
                    variant="h3" 
                    sx={{ 
                      fontWeight: 800, 
                      color: summary.total_issues > 0 ? "var(--error)" : "var(--text-h)",
                      letterSpacing: '-0.02em',
                      textShadow: summary.total_issues > 0 ? '0 0 12px color-mix(in oklab, var(--danger) 15%, transparent)' : 'none'
                    }}
                  >
                    {summary.total_issues}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box className="glass-panel metric-card-success" sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 2.5 }}>
                <Box className="metric-icon-bg" sx={{ bgcolor: 'color-mix(in oklab, var(--success) 8%, transparent)', color: 'var(--success)' }}>
                  <SpeedIcon sx={{ fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ color: 'var(--text)', fontWeight: 500, mb: 0.5 }}>
                    Average SEO Score
                  </Typography>
                  <Typography 
                    variant="h3" 
                    sx={{ 
                      fontWeight: 800, 
                      color: getScoreColor(summary.average_score), 
                      letterSpacing: '-0.02em',
                      textShadow: `0 0 12px ${getScoreColor(summary.average_score)}25`
                    }}
                  >
                    {summary.average_score}%
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>

          {/* Interactive Search & Category Filter Panel */}
          <Box 
            className="glass-panel"
            sx={{ 
              p: 2, 
              mb: 3.5, 
              display: 'flex', 
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2,
              borderRadius: 'var(--radius)'
            }}
          >
            {/* Search Input Box */}
            <Box 
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                bgcolor: 'color-mix(in oklab, var(--ink) 4%, transparent)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-inner)',
                px: 1.5,
                height: 38,
                flex: '1 1 220px',
                maxWidth: { md: 320 },
                boxShadow: 'none'
              }}
            >
              <SearchIcon sx={{ color: 'var(--text)', mr: 1, fontSize: 20 }} />
              <InputBase
                placeholder="Search audited pages..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(0);
                }}
                sx={{ 
                  flexGrow: 1,
                  fontFamily: 'var(--sans)',
                  fontSize: '0.9rem',
                  color: 'var(--text-h)',
                  width: '100%'
                }}
              />
            </Box>

            {/* Score Filters Pills */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              {/* Post Type Filter */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 1 }}>
                <FilterListIcon sx={{ fontSize: 18, color: 'var(--text)', opacity: 0.7 }} />
                <FormControl size="small" sx={{ minWidth: 130 }}>
                  <Select
                    value={postTypeFilter}
                    onChange={(e) => {
                      setPostTypeFilter(e.target.value);
                      setPage(0);
                    }}
                    displayEmpty
                    sx={{
                      fontFamily: 'var(--sans)',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: 'var(--text-h)',
                      borderRadius: 'var(--radius-inner)',
                      height: 38,
                      bgcolor: postTypeFilter !== 'all' ? 'color-mix(in oklab, var(--accent) 6%, transparent)' : 'transparent',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: postTypeFilter !== 'all' ? 'color-mix(in oklab, var(--accent) 30%, transparent)' : 'var(--border)',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'var(--primary)',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'var(--primary)',
                      },
                      '& .MuiSvgIcon-root': {
                        color: 'var(--text)',
                      }
                    }}
                    MenuProps={{
                      container: () => document.getElementById('frank-seo-audit-root'),
                      PaperProps: {
                        sx: {
                          mt: 0.5,
                          bgcolor: 'var(--paper-2)',
                          color: 'var(--ink)',
                          border: '1px solid var(--glass-border)',
                          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)',
                          borderRadius: 'var(--radius-inner)',
                          '& .MuiMenuItem-root': {
                            fontFamily: 'var(--sans)',
                            fontSize: '0.85rem',
                            color: 'var(--text-h)',
                            borderRadius: 'var(--radius-inner)',
                            mx: 0.5,
                            '&:hover': {
                              bgcolor: 'color-mix(in oklab, var(--accent) 6%, transparent)',
                            },
                            '&.Mui-selected': {
                              bgcolor: 'color-mix(in oklab, var(--accent) 10%, transparent)',
                              fontWeight: 700,
                              '&:hover': {
                                bgcolor: 'color-mix(in oklab, var(--accent) 14%, transparent)',
                              },
                            }
                          }
                        }
                      }
                    }}
                  >
                    <MenuItem value="all">All Types</MenuItem>
                    {uniquePostTypes.map((type) => (
                      <MenuItem key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box sx={{ width: '1px', height: 24, bgcolor: 'var(--border)', mx: 0.5 }} />

              <Typography variant="body2" sx={{ color: 'var(--text)', fontWeight: 600, mr: 1 }}>
                Score:
              </Typography>
              <ButtonGroup 
                variant="outlined" 
                sx={{ 
                  gap: 1,
                  '& .MuiButtonGroup-firstButton, & .MuiButtonGroup-middleButton, & .MuiButtonGroup-lastButton': {
                    border: '1px solid var(--border) !important',
                    borderRadius: 'var(--radius-inner) !important'
                  }
                }}
              >
                {[
                  { id: 'all', label: 'All Pages' },
                  { id: 'excellent', label: 'Good (90+)', color: 'var(--success)' },
                  { id: 'warning', label: 'Fair (70-89)', color: 'var(--warning)' },
                  { id: 'critical', label: 'Critical (<70)', color: 'var(--error)' }
                ].map((pill) => {
                  const isActive = scoreFilter === pill.id;
                  return (
                    <Button
                      key={pill.id}
                      onClick={() => {
                        setScoreFilter(pill.id);
                        setPage(0);
                      }}
                      sx={{
                        textTransform: 'none',
                        fontFamily: 'var(--sans)',
                        fontWeight: isActive ? 700 : 500,
                        fontSize: '0.85rem',
                        px: 2,
                        py: 0.7,
                        bgcolor: isActive ? 'color-mix(in oklab, var(--accent) 14%, transparent)' : 'transparent',
                        color: isActive ? 'var(--accent)' : 'var(--text)',
                        borderColor: 'var(--border)',
                        '&:hover': {
                          bgcolor: isActive ? 'color-mix(in oklab, var(--accent) 18%, transparent)' : 'color-mix(in oklab, var(--accent) 6%, transparent)',
                          borderColor: 'var(--border)'
                        }
                      }}
                    >
                      {pill.label}
                    </Button>
                  );
                })}
              </ButtonGroup>

              {/* Column Visibility Toggle */}
              <Tooltip title="Show/Hide Columns" arrow>
                <IconButton
                  onClick={handleColumnMenuClick}
                  sx={{
                    ml: 1,
                    width: 38,
                    height: 38,
                    color: openColumnMenu ? 'var(--primary)' : 'var(--text)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-inner)',
                    bgcolor: openColumnMenu ? 'color-mix(in oklab, var(--accent) 8%, transparent)' : 'transparent',
                    '&:hover': {
                      bgcolor: 'color-mix(in oklab, var(--accent) 4%, transparent)',
                      borderColor: 'var(--border)'
                    }
                  }}
                >
                  <ViewColumnIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Menu
                anchorEl={anchorElColumnMenu}
                open={openColumnMenu}
                onClose={handleColumnMenuClose}
                container={() => document.getElementById('frank-seo-audit-root')}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                PaperProps={{
                  sx: {
                    mt: 1,
                    minWidth: 210,
                    bgcolor: 'var(--paper-2)',
                    color: 'var(--ink)',
                    border: '1px solid var(--border)',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)',
                    borderRadius: 'var(--radius-inner)',
                    '& .MuiMenuItem-root': {
                      fontFamily: 'var(--sans)',
                      fontSize: '0.9rem',
                      color: 'var(--text-h)',
                    }
                  }
                }}
              >
                {[
                  { id: 'url', label: 'Page URL' },
                  { id: 'title', label: 'Page Title' },
                  { id: 'postType', label: 'Post Type' },
                  { id: 'score', label: 'Score' },
                  { id: 'errors', label: 'Errors' },
                  { id: 'warnings', label: 'Warnings' },
                  { id: 'inboundLinks', label: 'Inbound Links' },
                  { id: 'outboundLinks', label: 'Outbound Links' },
                  { id: 'createdDate', label: 'Date' }
                ].map((col) => (
                  <MenuItem key={col.id} onClick={() => handleToggleColumn(col.id)}>
                    <ListItemIcon>
                      <Checkbox
                        checked={columnVisibility[col.id]}
                        disableRipple
                        size="small"
                        sx={{
                          p: 0,
                          color: 'var(--border)',
                          '&.Mui-checked': { color: 'var(--primary)' }
                        }}
                      />
                    </ListItemIcon>
                    <ListItemText primary={col.label} />
                  </MenuItem>
                ))}
              </Menu>
            </Box>
          </Box>

          {/* Bulk Action Bar */}
          {selectedPages.length > 0 && (
            <Box 
              className="glass-panel" 
              sx={{ 
                p: 2, 
                mb: 2.5, 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                borderRadius: 'var(--radius)',
                bgcolor: 'color-mix(in oklab, var(--danger) 3%, transparent)',
                border: '1px solid color-mix(in oklab, var(--danger) 20%, transparent)',
                boxShadow: 'none',
                transition: 'all 0.3s ease'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography variant="subtitle2" sx={{ color: 'var(--error)', fontWeight: 700, fontFamily: 'var(--sans)' }}>
                  {selectedPages.length} {selectedPages.length === 1 ? 'page' : 'pages'} selected
                </Typography>
                <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
                  Choose an action.
                </Typography>
                {bulkMessage && (
                  <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)', fontSize: '0.8rem' }}>
                    {bulkMessage}
                  </Typography>
                )}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              {hasApiKey && (
                <Button
                  variant="outlined"
                  disabled={bulkGenerating}
                  onClick={() => setBulkAiConfirmOpen(true)}
                  sx={{
                    textTransform: 'none',
                    fontFamily: 'var(--sans)',
                    fontWeight: 600,
                    borderRadius: '10px',
                    borderColor: 'var(--border)',
                    color: 'var(--text-h)',
                    boxShadow: 'none',
                    '&:hover': { borderColor: 'var(--primary)', color: 'var(--primary)' },
                  }}
                >
                  {bulkGenerating
                    ? 'Generating…'
                    : `✨ Generate meta (${Math.min(selectedPages.length, 5)})`}
                </Button>
              )}
              <Button
                variant="contained"
                onClick={() => { setDeleteType('bulk'); setDeleteConfirmOpen(true); }}
                startIcon={<DeleteIcon />}
                sx={{
                  textTransform: 'none',
                  fontFamily: 'var(--sans)',
                  fontWeight: 600,
                  borderRadius: '10px',
                  bgcolor: 'var(--error)',
                  color: '#ffffff',
                  boxShadow: 'none',
                  '&:hover': {
                    bgcolor: '#dc2626',
                    boxShadow: 'none'
                  }
                }}
              >
                Delete Selected
              </Button>
              </Box>
            </Box>
          )}

          {/* Interactive Audited Pages Table */}
          <TableContainer 
            className="glass-panel custom-scrollbar" 
            sx={{ 
              width: '100%',
              maxWidth: '100%',
              borderRadius: 'var(--radius)', 
              overflowX: 'auto',
              boxShadow: 'var(--glass-shadow)',
              border: '1px solid var(--glass-border)'
            }}
          >
            <Table sx={{ width: '100%', tableLayout: 'auto' }}>
              <TableHead>
                <TableRow sx={{ bgcolor: 'color-mix(in oklab, var(--ink) 2%, transparent)', borderBottom: '1px solid var(--border)' }}>
                  <TableCell padding="checkbox" sx={{ py: 2, pl: 2 }}>
                    <Checkbox
                      color="primary"
                      indeterminate={isSomeSelectedOnPage}
                      checked={isAllSelectedOnPage}
                      onChange={handleSelectAllClick}
                      inputProps={{ 'aria-label': 'select all pages' }}
                      sx={{
                        color: 'var(--border)',
                        '&.Mui-checked': {
                          color: 'var(--primary)',
                        },
                        '&.MuiCheckbox-indeterminate': {
                          color: 'var(--primary)',
                        }
                      }}
                    />
                  </TableCell>
                  {columnVisibility.url && (
                    <TableCell className="dcol-url" sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)', py: 2 }}>
                      <TableSortLabel
                        active={orderBy === 'url'}
                        direction={orderBy === 'url' ? order : 'asc'}
                        onClick={() => handleRequestSort('url')}
                      >
                        Page URL
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.title && (
                    <TableCell className="dcol-title" sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)', py: 2 }}>
                      <TableSortLabel
                        active={orderBy === 'title'}
                        direction={orderBy === 'title' ? order : 'asc'}
                        onClick={() => handleRequestSort('title')}
                      >
                        Page Title
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.postType && (
                    <TableCell className="dcol-postType" sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)', py: 2 }}>
                      <TableSortLabel
                        active={orderBy === 'post_type'}
                        direction={orderBy === 'post_type' ? order : 'asc'}
                        onClick={() => handleRequestSort('post_type')}
                      >
                        Post Type
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.score && (
                    <TableCell className="dcol-score" align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)', py: 2 }}>
                      <TableSortLabel
                        active={orderBy === 'seo_score'}
                        direction={orderBy === 'seo_score' ? order : 'asc'}
                        onClick={() => handleRequestSort('seo_score')}
                      >
                        Score
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.errors && (
                    <TableCell className="dcol-errors" align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)', py: 2 }}>
                      <TableSortLabel
                        active={orderBy === 'errors_count'}
                        direction={orderBy === 'errors_count' ? order : 'asc'}
                        onClick={() => handleRequestSort('errors_count')}
                      >
                        Errors
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.warnings && (
                    <TableCell className="dcol-warnings" align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)', py: 2 }}>
                      <TableSortLabel
                        active={orderBy === 'warnings_count'}
                        direction={orderBy === 'warnings_count' ? order : 'asc'}
                        onClick={() => handleRequestSort('warnings_count')}
                      >
                        Warnings
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.inboundLinks && (
                    <TableCell className="dcol-inboundLinks" align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)', py: 2 }}>
                      <TableSortLabel
                        active={orderBy === 'internal_links'}
                        direction={orderBy === 'internal_links' ? order : 'asc'}
                        onClick={() => handleRequestSort('internal_links')}
                      >
                        Inbound Links
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.outboundLinks && (
                    <TableCell className="dcol-outboundLinks" align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)', py: 2 }}>
                      <TableSortLabel
                        active={orderBy === 'external_links'}
                        direction={orderBy === 'external_links' ? order : 'asc'}
                        onClick={() => handleRequestSort('external_links')}
                      >
                        Outbound Links
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.createdDate && (
                    <TableCell className="dcol-createdDate" align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)', py: 2 }}>
                      <TableSortLabel
                        active={orderBy === 'post_date'}
                        direction={orderBy === 'post_date' ? order : 'asc'}
                        onClick={() => handleRequestSort('post_date')}
                      >
                        Date
                      </TableSortLabel>
                    </TableCell>
                  )}
                  <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)', py: 2 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedPages.length > 0 ? (
                  paginatedPages.map((row) => {
                    const isItemSelected = isSelected(row.page_id);
                    return (
                      <TableRow 
                        key={row.page_id} 
                        className="smooth-table-row"
                        hover
                        role="checkbox"
                        aria-checked={isItemSelected}
                        selected={isItemSelected}
                        onClick={(event) => handleRowClick(event, row.page_id)}
                        sx={{ 
                          borderBottom: '1px solid var(--border)', 
                          '&:last-child': { borderBottom: 0 },
                          '&.Mui-selected': {
                            bgcolor: 'color-mix(in oklab, var(--accent) 4%, transparent) !important',
                            '&:hover': {
                              bgcolor: 'color-mix(in oklab, var(--accent) 8%, transparent) !important',
                            }
                          }
                        }}
                      >
                        <TableCell padding="checkbox" sx={{ py: 2, pl: 2 }}>
                          <Checkbox
                            color="primary"
                            checked={isItemSelected}
                            onChange={(event) => handleSelectClick(event, row.page_id)}
                            onClick={(event) => event.stopPropagation()}
                            inputProps={{ 'aria-labelledby': `enhanced-table-checkbox-${row.page_id}` }}
                            sx={{
                              color: 'var(--border)',
                              '&.Mui-checked': {
                                color: 'var(--primary)',
                              }
                            }}
                          />
                        </TableCell>
                        {columnVisibility.url && (
                          <TableCell className="dcol-url" sx={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', py: 2 }}>
                            <a 
                              href={row.url} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}
                              title={row.url}
                            >
                              {row.url} <LaunchIcon sx={{ fontSize: 13, ml: 0.3, verticalAlign: 'middle', opacity: 0.7 }} />
                            </a>
                          </TableCell>
                        )}
                        {columnVisibility.title && (
                          <TableCell className="dcol-title" sx={{ fontFamily: 'var(--sans)', fontWeight: 500, color: 'var(--text-h)', py: 2 }}>{row.title || <span style={{ opacity: 0.5 }}>Untitled Page</span>}</TableCell>
                        )}
                        {columnVisibility.postType && (
                          <TableCell className="dcol-postType" sx={{ py: 2 }}>
                            <span 
                              style={{
                                background: row.post_type === 'page' 
                                  ? 'color-mix(in oklab, var(--accent) 10%, transparent)' 
                                  : row.post_type === 'post'
                                  ? 'color-mix(in oklab, var(--success) 10%, transparent)'
                                  : 'color-mix(in oklab, var(--accent-2) 10%, transparent)',
                                color: row.post_type === 'page' 
                                  ? 'var(--primary)' 
                                  : row.post_type === 'post'
                                  ? 'var(--success)'
                                  : 'var(--secondary)',
                                fontWeight: 600,
                                padding: '4px 10px',
                                borderRadius: '8px',
                                fontSize: '0.72rem',
                                textTransform: 'none',
                                letterSpacing: '0.5px',
                                display: 'inline-block',
                                border: `1px solid ${
                                  row.post_type === 'page' 
                                    ? 'color-mix(in oklab, var(--accent) 20%, transparent)' 
                                    : row.post_type === 'post'
                                    ? 'color-mix(in oklab, var(--success) 20%, transparent)'
                                    : 'color-mix(in oklab, var(--accent-2) 20%, transparent)'
                                }`
                              }}
                            >
                              {row.post_type || 'post'}
                            </span>
                          </TableCell>
                        )}
                        {columnVisibility.score && (
                          <TableCell className="dcol-score" align="center" sx={{ py: 2 }}>
                            <span 
                              style={{
                                background: `${getScoreColor(row.seo_score)}`,
                                color: '#ffffff',
                                fontWeight: 700,
                                padding: '4px 12px',
                                borderRadius: 'var(--radius)',
                                fontSize: '0.85rem',
                                display: 'inline-block',
                                boxShadow: `0 3px 10px 0 ${getScoreColor(row.seo_score)}30`,
                                textShadow: '0 1px 2px rgba(0,0,0,0.1)'
                              }}
                            >
                              {row.seo_score}%
                            </span>
                          </TableCell>
                        )}
                        {columnVisibility.errors && (
                          <TableCell className="dcol-errors" align="center" sx={{ fontFamily: 'var(--mono)', fontWeight: 600, color: row.errors_count > 0 ? 'var(--error)' : 'var(--text)', py: 2 }}>
                            {row.errors_count}
                          </TableCell>
                        )}
                        {columnVisibility.warnings && (
                          <TableCell className="dcol-warnings" align="center" sx={{ fontFamily: 'var(--mono)', fontWeight: 600, color: row.warnings_count > 0 ? 'var(--warning)' : 'var(--text)', py: 2 }}>
                            {row.warnings_count}
                          </TableCell>
                        )}
                        {columnVisibility.inboundLinks && (
                          <TableCell className="dcol-inboundLinks" align="center" sx={{ fontFamily: 'var(--mono)', fontWeight: 600, color: 'var(--text)', py: 2 }}>
                            {row.internal_links || 0}
                          </TableCell>
                        )}
                        {columnVisibility.outboundLinks && (
                          <TableCell className="dcol-outboundLinks" align="center" sx={{ fontFamily: 'var(--mono)', fontWeight: 600, color: 'var(--text)', py: 2 }}>
                            {row.external_links || 0}
                          </TableCell>
                        )}
                        {columnVisibility.createdDate && (
                          <TableCell className="dcol-createdDate" align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 500, color: 'var(--text)', py: 2, whiteSpace: 'nowrap' }}>
                            {row.post_date ? new Date(row.post_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                          </TableCell>
                        )}
                        <TableCell align="center" sx={{ py: 2 }}>
                          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', alignItems: 'center' }}>
                            <Button 
                              size="small" 
                              variant="outlined" 
                              onClick={() => navigate(`/page/${row.page_id}`)}
                              sx={{
                                borderRadius: 'var(--radius-inner)',
                                textTransform: 'none',
                                fontFamily: 'var(--sans)',
                                fontWeight: 600,
                                whiteSpace: 'nowrap',
                                px: 1.25,
                                borderColor: 'var(--border)',
                                color: 'var(--text)',
                                '&:hover': {
                                  borderColor: 'var(--primary)',
                                  color: 'var(--primary)',
                                  backgroundColor: 'color-mix(in oklab, var(--accent) 4%, transparent)',
                                  boxShadow: '0 0 10px color-mix(in oklab, var(--accent) 10%, transparent)'
                                }
                              }}
                            >
                              View Details
                            </Button>
                            <Tooltip title="Delete Page & Audit Logs" arrow>
                              <IconButton
                                size="small"
                                onClick={() => { setTargetId(row.page_id); setDeleteType('single'); setDeleteConfirmOpen(true); }}
                                sx={{
                                  color: 'var(--text)',
                                  borderRadius: 'var(--radius-inner)',
                                  border: '1px solid var(--border)',
                                  '&:hover': {
                                    color: 'var(--error)',
                                    borderColor: 'color-mix(in oklab, var(--danger) 20%, transparent)',
                                    backgroundColor: 'color-mix(in oklab, var(--danger) 4%, transparent)'
                                  }
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                      <Typography color="var(--text)" sx={{ fontFamily: 'var(--sans)' }}>
                        {pages.length === 0 
                          ? "No pages audited yet. Click 'Run Global Audit' to kick off your first analysis!"
                          : "No matching pages found for your filters. Try adjusting your search query."}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredPages.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            sx={{
              color: 'var(--text-h)',
              fontFamily: 'var(--sans)',
              borderBottom: 'none',
              mt: 1.5,
              '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                fontFamily: 'var(--sans)',
                fontWeight: 500,
                color: 'var(--text)'
              },
              '& .MuiTablePagination-select': {
                fontFamily: 'var(--sans)',
                fontWeight: 600
              },
              '& .MuiIconButton-root': {
                color: 'var(--text-h)',
                '&.Mui-disabled': {
                  color: 'var(--text)',
                  opacity: 0.3
                }
              }
            }}
          />
        </>
      )}
      </>
      )}

      {/* Competitor Analysis Tab View */}
      {activeTab === 'competitor-analysis' && (
        <Box>
          <Grid container spacing={3}>
            {/* Input Card */}
            <Grid item xs={12}>
              <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
                <Typography variant="h6" sx={{ fontWeight: 700, color: 'var(--text-h)', mb: 1.5, fontFamily: 'var(--sans)' }}>
                  Analyze Competitor Page
                </Typography>
                <Typography variant="body2" sx={{ color: 'var(--text)', opacity: 0.8, mb: 2.5, fontFamily: 'var(--sans)' }}>
                  Enter the full URL of a competitor's page to run a live SEO check and compare it side-by-side with your own site's performance.
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                  <TextField
                    placeholder="https://competitor.com/blog-post"
                    fullWidth
                    value={competitorUrl}
                    onChange={(e) => setCompetitorUrl(e.target.value)}
                    error={!!competitorError}
                    helperText={competitorError}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 'var(--radius-inner)',
                        fontFamily: 'var(--sans)',
                        fontSize: '0.95rem',
                        backgroundColor: 'color-mix(in oklab, var(--ink) 2%, transparent)',
                        '& fieldset': { borderColor: 'var(--border)' },
                        '&:hover fieldset': { borderColor: 'var(--primary)' },
                        '&.Mui-focused fieldset': { borderColor: 'var(--primary)', borderWidth: '1px' }
                      },
                      '& .MuiFormHelperText-root': { fontFamily: 'var(--sans)', fontSize: '0.78rem' }
                    }}
                  />
                  <Button
                    variant="contained"
                    className={`btn-glow ${auditingCompetitor ? '' : 'btn-pulse'}`}
                    onClick={handleCompetitorAudit}
                    disabled={auditingCompetitor || !competitorUrl}
                    startIcon={auditingCompetitor ? <CircularProgress size={18} color="inherit" /> : <PlayArrowIcon />}
                    sx={{
                      px: 3,
                      py: 1.5,
                      flexShrink: 0,
                      fontFamily: 'var(--sans)',
                      borderRadius: 'var(--radius-inner)',
                      textTransform: 'none',
                      fontWeight: 600,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {auditingCompetitor ? 'Analyzing URL...' : 'Start Comparison'}
                  </Button>
                </Box>
                <Typography variant="body2" sx={{ mt: 1.5, fontSize: '0.85rem', color: 'var(--text)', opacity: 0.8 }}>
                  <SearchIcon sx={{ fontSize: '1rem', verticalAlign: 'middle', mr: 0.5, color: '#3b82f6' }} />
                  Not sure? <a href="https://www.google.com/" target="_blank" rel="noreferrer" style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>Search your keyword on Google</a>, copy the link of the #1 ranking result, and paste it here!
                </Typography>
              </Box>
            </Grid>

            {/* Audit Results Comparison */}
            {competitorResult && (
              <>
                {/* Score Cards Side-by-Side */}
                <Grid item xs={12} md={6}>
                  <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)', height: '100%' }}>
                    <Typography variant="subtitle2" sx={{ color: 'var(--primary)', fontWeight: 700, mb: 1, fontFamily: 'var(--sans)', textTransform: 'none' }}>
                      Your Site Average
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: 'var(--text-h)', mb: 2.5, fontFamily: 'var(--sans)' }}>
                      Performance Scorecard
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, mb: 2.5 }}>
                      <Box 
                        sx={{ 
                          width: 90, 
                          height: 90, 
                          flexShrink: 0,
                          borderRadius: '50%', 
                          border: `6px solid ${getScoreColor(summary.average_score)}`, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          fontSize: '24px', 
                          fontWeight: 800, 
                          color: 'var(--text-h)',
                          boxShadow: `0 0 20px ${getScoreColor(summary.average_score)}20`
                        }}
                      >
                        {summary.average_score}%
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ color: 'var(--text)', opacity: 0.8, fontFamily: 'var(--sans)' }}>
                          Average of all {summary.total_pages} audited pages across your site.
                        </Typography>
                      </Box>
                    </Box>

                    {/* Issue Breakdown */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', pb: 1 }}>
                        <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>Average Errors</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: 'var(--error)', fontFamily: 'var(--sans)' }}>
                          {pages.length ? (pages.reduce((acc, p) => acc + Number(p.errors_count || 0), 0) / pages.length).toFixed(1) : 0}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', pb: 1 }}>
                        <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>Average Warnings</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: 'var(--warning)', fontFamily: 'var(--sans)' }}>
                          {pages.length ? (pages.reduce((acc, p) => acc + Number(p.warnings_count || 0), 0) / pages.length).toFixed(1) : 0}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 1 }}>
                        <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>Average Notices</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: 'var(--text-h)', fontFamily: 'var(--sans)' }}>
                          {pages.length ? (pages.reduce((acc, p) => acc + Number(p.notices_count || 0), 0) / pages.length).toFixed(1) : 0}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)', height: '100%' }}>
                    <Typography variant="subtitle2" sx={{ color: 'var(--secondary)', fontWeight: 700, mb: 1, fontFamily: 'var(--sans)', textTransform: 'none' }}>
                      Competitor Page
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: 'var(--text-h)', mb: 2.5, fontFamily: 'var(--sans)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={competitorResult.url}>
                      {competitorResult.url}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, mb: 2.5 }}>
                      <Box 
                        sx={{ 
                          width: 90, 
                          height: 90, 
                          flexShrink: 0,
                          borderRadius: '50%', 
                          border: `6px solid ${getScoreColor(competitorResult.seo_score)}`, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          fontSize: '24px', 
                          fontWeight: 800, 
                          color: 'var(--text-h)',
                          boxShadow: `0 0 20px ${getScoreColor(competitorResult.seo_score)}20`
                        }}
                      >
                        {competitorResult.seo_score}%
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ color: 'var(--text)', opacity: 0.8, fontFamily: 'var(--sans)' }}>
                          {competitorResult.seo_score > summary.average_score 
                            ? 'This page currently outscores your website average. Review their setup below to improve.' 
                            : 'You are currently outperforming this competitor page on average! Keep it up.'}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Issue Breakdown */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', pb: 1 }}>
                        <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>Errors</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: 'var(--error)', fontFamily: 'var(--sans)' }}>
                          {competitorResult.errors_count}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', pb: 1 }}>
                        <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>Warnings</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: 'var(--warning)', fontFamily: 'var(--sans)' }}>
                          {competitorResult.warnings_count}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 1 }}>
                        <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>Notices</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: 'var(--text-h)', fontFamily: 'var(--sans)' }}>
                          {competitorResult.notices_count}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Grid>

                {/* Competitor Page Issues Details */}
                <Grid item xs={12}>
                  <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 2.5 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: 'var(--text-h)', fontFamily: 'var(--sans)', m: 0 }}>
                        Competitor SEO Audit Log & Beat-Them Strategy
                      </Typography>
                      {hasApiKey && (
                        <Button
                          size="small"
                          variant="outlined"
                          disabled={strategyLoading}
                          onClick={handleStrategy}
                          sx={{
                            ml: { md: 'auto' },
                            borderRadius: 'var(--radius-inner)',
                            textTransform: 'none',
                            fontFamily: 'var(--sans)',
                            borderColor: 'var(--border)',
                            color: 'var(--text-h)',
                            '&:hover': { borderColor: 'var(--primary)', color: 'var(--primary)' },
                          }}
                        >
                          {strategyLoading ? 'Thinking…' : '✨ Generate AI strategy'}
                        </Button>
                      )}
                    </Box>

                    {strategyError && (
                      <Typography sx={{ fontFamily: 'var(--sans)', fontSize: '0.85rem', color: 'var(--error)', mb: 2 }}>
                        {strategyError}
                      </Typography>
                    )}

                    {strategy && (
                      <Box sx={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-inner)', p: 2, mb: 2.5 }}>
                        {strategy.map((step, i) => (
                          <Box
                            key={i}
                            sx={{
                              display: 'flex',
                              gap: 1.5,
                              py: 1,
                              borderBottom: i < strategy.length - 1 ? '1px solid var(--border)' : 'none',
                            }}
                          >
                            <Typography sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--primary)', fontSize: '0.8rem', minWidth: 18 }}>
                              {i + 1}
                            </Typography>
                            <Box>
                              <Typography sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', fontSize: '0.9rem' }}>
                                {step.title}
                                <span style={{ opacity: 0.55, fontWeight: 500 }}> — {step.impact} impact</span>
                              </Typography>
                              <Typography sx={{ fontFamily: 'var(--sans)', color: 'var(--text)', fontSize: '0.85rem', lineHeight: 1.5, mt: 0.25 }}>
                                {step.action}
                              </Typography>
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    )}

                    {competitorResult.issues && competitorResult.issues.length > 0 ? (
                      <TableContainer>
                        <Table sx={{ minWidth: 600 }}>
                          <TableHead>
                            <TableRow sx={{ borderBottom: '1px solid var(--border)' }}>
                              <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)' }}>Issue Type</TableCell>
                              <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)' }}>Severity</TableCell>
                              <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)' }}>Details</TableCell>
                              <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)' }}>Strategy to Outrank</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {competitorResult.issues.map((issue, index) => {
                              // Beat them strategy mapper
                              let strategy = "Ensure your page is correctly optimized for this aspect.";
                              if (issue.type === 'missing_title') {
                                strategy = "Make sure all your pages have clean, keyword-rich titles between 40-60 characters.";
                              } else if (issue.type === 'short_title' || issue.type === 'long_title') {
                                strategy = "Write an optimal length title (40-60 characters) with your main keyword at the beginning.";
                              } else if (issue.type === 'missing_meta_desc') {
                                strategy = "Write a compelling meta description between 120-160 characters containing your focus keyword.";
                              } else if (issue.type === 'short_meta_desc' || issue.type === 'long_meta_desc') {
                                strategy = "Write an optimized description (120-160 characters) with a clear call-to-action.";
                              } else if (issue.type === 'missing_h1' || issue.type === 'multiple_h1') {
                                strategy = "Ensure your target page contains exactly one clear <h1> header defining the main topic.";
                              } else if (issue.type === 'missing_img_alt') {
                                strategy = "Use descriptive keywords in your image 'alt' tags; this competitor misses them, giving you an edge in Image Search.";
                              } else if (issue.type === 'broken_link') {
                                strategy = "Perform periodic link sweeps to keep internal/external links healthy. Broken links ruin competitor authority.";
                              } else if (issue.type === 'no_internal_links') {
                                strategy = "Link to other relevant pages on your site to pass Link Juice. Competitor lacks internal linkage structure.";
                              } else if (issue.type === 'low_word_count') {
                                strategy = "Write deep, helpful content (aim for 1000+ words). Competitor page content is thin.";
                              } else if (issue.type === 'missing_schema') {
                                strategy = "Deploy Schema.org JSON-LD (handled automatically by our hooks engine) to secure Rich Snippets.";
                              } else if (issue.type === 'missing_canonical') {
                                strategy = "Verify your canonical tags are outputting correctly (default in our plugin) to prevent duplicate content hits.";
                              }

                              return (
                                <TableRow key={index} sx={{ borderBottom: '1px solid var(--border)', '&:last-child': { borderBottom: 0 } }}>
                                  <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)' }}>
                                    {issue.type ? issue.type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : 'General Audit Check'}
                                  </TableCell>
                                  <TableCell>
                                    <span 
                                      style={{
                                        color: issue.severity === 'Error' ? 'var(--error)' : issue.severity === 'Warning' ? 'var(--warning)' : 'var(--text)',
                                        fontWeight: 700,
                                        fontSize: '0.8rem',
                                        textTransform: 'none'
                                      }}
                                    >
                                      {issue.severity || 'Notice'}
                                    </span>
                                  </TableCell>
                                  <TableCell sx={{ fontFamily: 'var(--sans)', color: 'var(--text)' }}>
                                    {String(issue.details || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&')}
                                  </TableCell>
                                  <TableCell sx={{ fontFamily: 'var(--sans)', color: 'var(--primary)', fontWeight: 500, fontStyle: 'italic' }}>
                                    💡 {strategy}
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Box sx={{ py: 2, textAlign: 'center' }}>
                        <Typography sx={{ color: 'var(--success)', fontWeight: 600, fontFamily: 'var(--sans)' }}>
                          🎉 Excellent! This competitor page has 0 open SEO issues. To beat them, focus on deep backlinking and content quality.
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Grid>
              </>
            )}
          </Grid>
        </Box>
      )}

      {/* Premium Glass Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        container={() => document.getElementById('frank-seo-audit-root')}
        PaperProps={{
          sx: {
            bgcolor: 'var(--bg)',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--glass-shadow)',
            maxWidth: '440px',
            p: 1.5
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
        <DialogTitle 
          sx={{ 
            fontFamily: 'var(--sans)', 
            fontWeight: 800, 
            color: 'var(--text-h)',
            fontSize: '1.25rem',
            pb: 1
          }}
        >
          Confirm Permanent Deletion
        </DialogTitle>
        <DialogContent>
          <DialogContentText 
            sx={{ 
              fontFamily: 'var(--sans)', 
              color: 'var(--text)',
              fontSize: '0.95rem',
              lineHeight: 1.6
            }}
          >
            {deleteType === 'single' 
              ? 'Are you sure you want to permanently delete this audited page? This will also purge all associated SEO crawl issues and change histories.'
              : `Are you sure you want to permanently delete the ${selectedPages.length} selected audited pages? This will also purge all their associated SEO crawl issues and change histories.`
            }
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2, gap: 1.5 }}>
          <Button 
            onClick={() => setDeleteConfirmOpen(false)}
            sx={{
              textTransform: 'none',
              fontFamily: 'var(--sans)',
              fontWeight: 600,
              color: 'var(--text)',
              borderRadius: '8px',
              px: 2,
              '&:hover': {
                bgcolor: 'color-mix(in oklab, var(--ink) 6%, transparent)'
              }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            autoFocus
            sx={{
              textTransform: 'none',
              fontFamily: 'var(--sans)',
              fontWeight: 600,
              bgcolor: 'var(--error)',
              color: '#ffffff',
              borderRadius: '8px',
              px: 2,
              '&:hover': {
                bgcolor: '#dc2626'
              }
            }}
          >
            Confirm Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bulk AI Meta Generation Confirmation Dialog */}
      <Dialog
        open={bulkAiConfirmOpen}
        onClose={() => setBulkAiConfirmOpen(false)}
        container={() => document.getElementById('frank-seo-audit-root')}
        PaperProps={{
          sx: {
            bgcolor: 'var(--paper-2)',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--glass-shadow)',
            maxWidth: '440px',
            p: 1.5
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
        <DialogTitle
          sx={{
            fontFamily: 'var(--sans)',
            fontWeight: 800,
            color: 'var(--text-h)',
            fontSize: '1.2rem',
            pb: 1
          }}
        >
          Generate AI Meta Tags
        </DialogTitle>
        <DialogContent>
          <DialogContentText
            sx={{
              fontFamily: 'var(--sans)',
              color: 'var(--text)',
              fontSize: '0.92rem',
              lineHeight: 1.6
            }}
          >
            {`Generate and save SEO titles and meta descriptions for up to ${Math.min(selectedPages.length, 5)} selected ${Math.min(selectedPages.length, 5) === 1 ? 'page' : 'pages'}? This sends one request per page (max 5 per run) to your configured AI provider.`}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2, gap: 1.5 }}>
          <Button
            onClick={() => setBulkAiConfirmOpen(false)}
            sx={{ textTransform: 'none', fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text)' }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              setBulkAiConfirmOpen(false);
              handleBulkAi();
            }}
            variant="contained"
            autoFocus
            sx={{ textTransform: 'none', fontFamily: 'var(--sans)', fontWeight: 600 }}
          >
            Generate Meta
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Dashboard;

