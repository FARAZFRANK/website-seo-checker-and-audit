import React, { useEffect, useState } from 'react';
import { 
  Typography, 
  Box, 
  Button,
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  CircularProgress,
  MenuItem,
  Select,
  FormControl,
  Grid,
  Tabs,
  Tab,
  Snackbar,
  Alert
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LaunchIcon from '@mui/icons-material/Launch';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import EditNoteIcon from '@mui/icons-material/EditNote';
import { useParams, useNavigate } from 'react-router-dom';
import { getPageDetails, updateIssueStatus, triggerScan } from '../api';

function PageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState({ page: null, issues: [], links: [] });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [rescanning, setRescanning] = useState(false);
  const [rescanToast, setRescanToast] = useState({ open: false, severity: 'success', message: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const details = await getPageDetails(id);
      setData(details);
    } catch (error) {
      console.error("Failed to fetch page details:", error);
    }
    setLoading(false);
  };

  const handleRescan = async () => {
    setRescanning(true);
    try {
      await triggerScan([parseInt(id)]);
      // Re-fetch fresh data after scan completes
      const details = await getPageDetails(id);
      setData(details);
      setRescanToast({ open: true, severity: 'success', message: 'Page rescanned successfully! Data has been refreshed.' });
    } catch (error) {
      console.error('Rescan failed:', error);
      setRescanToast({ open: true, severity: 'error', message: 'Rescan failed. Please try again.' });
    }
    setRescanning(false);
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleStatusChange = async (issueId, newStatus) => {
    setUpdating(issueId);
    try {
      await updateIssueStatus(issueId, newStatus);
      // Update local state
      setData(prev => ({
        ...prev,
        issues: prev.issues.map(issue => 
          issue.issue_id === issueId ? { ...issue, status: newStatus } : issue
        )
      }));
    } catch (error) {
      console.error("Failed to update status:", error);
    }
    setUpdating(null);
  };

  const formatIssueType = (type) => (
    type ? String(type).split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : 'General Audit Check'
  );

  const getScoreColor = (score) => {
    if (score >= 90) return 'var(--success)';
    if (score >= 70) return 'var(--warning)';
    return 'var(--error)';
  };

  const getStatusBadge = (code) => {
    // Unknown is neutral: the probe could not run, the link is not necessarily bad.
    const unknown = code === null || code === undefined || code === 0 || code === '';
    let bgColor = unknown ? 'rgba(100, 116, 139, 0.10)' : 'color-mix(in oklab, var(--danger) 12%, transparent)';
    let color = unknown ? 'var(--muted)' : 'var(--error)';
    let border = unknown ? 'rgba(100, 116, 139, 0.20)' : 'color-mix(in oklab, var(--danger) 20%, transparent)';
    let text = unknown ? 'Not checked' : code;

    if (code >= 200 && code < 300) {
      bgColor = 'color-mix(in oklab, var(--success) 12%, transparent)';
      color = 'var(--success)';
      border = 'color-mix(in oklab, var(--success) 20%, transparent)';
    } else if (code >= 300 && code < 400) {
      bgColor = 'rgba(245, 158, 11, 0.12)';
      color = 'var(--warning)';
      border = 'rgba(245, 158, 11, 0.2)';
    }

    return (
      <span 
        style={{
          backgroundColor: bgColor,
          color: color,
          border: `1px solid ${border}`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: '8px',
          fontSize: '0.78rem',
          fontWeight: 600,
          fontFamily: 'var(--sans)'
        }}
      >
        {text}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === '0000-00-00 00:00:00') return '-';
    return new Date(dateString).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4, minHeight: '50vh' }}>
        <CircularProgress sx={{ color: 'var(--primary)' }} />
      </Box>
    );
  }

  if (!data.page) {
    return (
      <Box sx={{ p: 2 }}>
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate('/')} 
          sx={{ 
            mb: 2.5, 
            color: 'var(--text-h)', 
            borderColor: 'var(--border)',
            borderRadius: 'var(--radius-inner)',
            textTransform: 'none',
            fontFamily: 'var(--sans)',
            fontWeight: 600,
            '&:hover': {
              borderColor: 'var(--primary)',
              backgroundColor: 'color-mix(in oklab, var(--accent) 4%, transparent)'
            }
          }}
          variant="outlined"
        >
          Back to Dashboard
        </Button>
        <Box className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)', textAlign: 'center' }}>
          <Typography variant="h5" sx={{ color: 'var(--error)', fontWeight: 700, fontFamily: 'var(--sans)' }}>
            Page details could not be found.
          </Typography>
        </Box>
      </Box>
    );
  }

  const links = data.links || [];
  const totalLinks = links.length;
  const internalLinks = links.filter(l => l.link_type === 'internal').length;
  const externalLinks = links.filter(l => l.link_type === 'external').length;
  // Only a real error status is a broken link. Links whose probe could not run
  // (null) are unknown, not broken, so they never inflate this number.
  const brokenLinks = links.filter(l => l.status_code !== null && Number(l.status_code) >= 400).length;

  return (
    <Box sx={{ fontFamily: 'var(--sans)' }}>
      {/* Navigation Top Row */}
      <Button 
        startIcon={<ArrowBackIcon />} 
        onClick={() => navigate('/')} 
        sx={{ 
          mb: 2.5, 
          color: 'var(--text-h)', 
          borderColor: 'var(--border)',
          borderRadius: 'var(--radius-inner)',
          textTransform: 'none',
          fontFamily: 'var(--sans)',
          fontWeight: 600,
          '&:hover': {
            borderColor: 'var(--primary)',
            backgroundColor: 'color-mix(in oklab, var(--accent) 4%, transparent)'
          }
        }}
        variant="outlined"
      >
        Back to Dashboard
      </Button>

      {/* Main Glass Detail Hero Card */}
      <Box 
        className="glass-panel" 
        sx={{ 
          p: { xs: 2, md: 2.5 }, 
          mb: 2.5, 
          borderRadius: 'var(--radius)'
        }}
      >
        <Grid container spacing={4} alignItems="center">
          {/* Left Block - Title & Path */}
          <Grid item xs={12} lg={7}>
            <Typography 
              variant="h4" 
              sx={{ 
                fontFamily: 'var(--sans)', 
                fontWeight: 800, 
                color: 'var(--text-h)',
                letterSpacing: '-0.02em',
                mb: 1
              }}
            >
              {data.page.title}
            </Typography>
            <Box 
              sx={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: 1, 
                bgcolor: 'color-mix(in oklab, var(--ink) 10%, transparent)', 
                
                px: 2, 
                py: 0.8, 
                borderRadius: '8px',
                border: '1px solid var(--border)',
                wordBreak: 'break-all',
                maxWidth: '100%',
                minWidth: 0
              }}
            >
              <a 
                href={data.page.url} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ 
                  color: 'var(--primary)', 
                  textDecoration: 'none', 
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {data.page.url}
                <LaunchIcon sx={{ fontSize: 14 }} />
              </a>
            </Box>

            {/* Rescan + edit shortcuts */}
            <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
              <Button
                variant="contained"
                className="btn-glow"
                startIcon={rescanning ? <CircularProgress size={16} color="inherit" /> : <RefreshIcon />}
                onClick={handleRescan}
                disabled={rescanning}
                sx={{
                  textTransform: 'none',
                  fontFamily: 'var(--sans)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  borderRadius: 'var(--radius-inner)',
                  px: 2.5,
                  py: 1,
                  background: rescanning ? 'color-mix(in oklab, var(--accent) 50%, transparent)' : 'var(--accent)',
                  boxShadow: 'none',
                  '&:hover': {
                    boxShadow: 'none',
                    transform: 'translateY(-1px)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                {rescanning ? 'Rescanning...' : 'Rescan This Page'}
              </Button>

              {data.page.edit_url && (
                <Button
                  variant="outlined"
                  startIcon={<EditNoteIcon />}
                  href={data.page.edit_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open this page in the WordPress editor"
                  sx={{
                    textTransform: 'none',
                    fontFamily: 'var(--sans)',
                    fontWeight: 600,
                    fontSize: '0.88rem',
                    borderRadius: 'var(--radius-inner)',
                    px: 2.5,
                    py: 1,
                    borderColor: 'var(--border)',
                    color: 'var(--text-h)',
                    '&:hover': {
                      borderColor: 'var(--primary)',
                      backgroundColor: 'color-mix(in oklab, var(--accent) 4%, transparent)',
                    },
                  }}
                >
                  Edit This Page
                </Button>
              )}
            </Box>
          </Grid>

          {/* Right Block - Radial SEO Gauge & Micro Stats */}
          <Grid item xs={12} lg={5}>
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: { xs: 'flex-start', lg: 'flex-end' }, gap: 2, rowGap: 1.5, mt: { xs: 2, lg: 0 } }}>
              {/* Radial Progress Score Container */}
              <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                <CircularProgress 
                  variant="determinate" 
                  value={data.page.seo_score} 
                  size={100}
                  thickness={6}
                  sx={{ 
                    color: getScoreColor(data.page.seo_score),
                    filter: `drop-shadow(0 0 10px ${getScoreColor(data.page.seo_score)}40)`
                  }}
                />
                <Box
                  sx={{
                    top: 0,
                    left: 0,
                    bottom: 0,
                    right: 0,
                    position: 'absolute',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Typography 
                    variant="h5" 
                    component="div" 
                    sx={{ 
                      fontWeight: 800, 
                      color: 'var(--text-h)', 
                      fontFamily: 'var(--sans)',
                      letterSpacing: '-0.03em'
                    }}
                  >
                    {data.page.seo_score}
                  </Typography>
                </Box>
              </Box>

              {/* Counters Column */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant="body2" sx={{ color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--error)' }}></span>
                  <strong>Errors:</strong> {data.page.errors_count}
                </Typography>
                <Typography variant="body2" sx={{ color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--warning)' }}></span>
                  <strong>Warnings:</strong> {data.page.warnings_count}
                </Typography>
                <Typography variant="body2" sx={{ color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--primary)' }}></span>
                  <strong>Notices:</strong> {data.page.notices_count}
                </Typography>
              </Box>
              
              {/* Links Column */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant="body2" sx={{ color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--primary)' }}></span>
                  <strong>Outbound (Internal):</strong> {internalLinks}
                </Typography>
                <Typography variant="body2" sx={{ color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--secondary)' }}></span>
                  <strong>Outbound (External):</strong> {externalLinks}
                </Typography>
                <Typography variant="body2" sx={{ color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--info)' }}></span>
                  <strong>Linked From:</strong> {Number(data.page.linking_from_count || 0)} {Number(data.page.linking_from_count || 0) === 1 ? 'page' : 'pages'}
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* Tabs System */}
      <Box sx={{ borderBottom: 1, borderColor: 'var(--border)', mb: 3.5 }}>
        <Tabs 
          value={activeTab} 
          onChange={(e, val) => setActiveTab(val)}
          sx={{
            '& .MuiTabs-indicator': {
              backgroundColor: 'var(--primary)',
              height: '3px',
              borderRadius: '3px'
            },
            '& .MuiTab-root': {
              fontFamily: 'var(--sans)',
              fontWeight: 700,
              textTransform: 'none',
              fontSize: '1.05rem',
              color: 'var(--text)',
              pb: 1.5,
              '&.Mui-selected': {
                color: 'var(--primary)',
              }
            }
          }}
        >
          <Tab label={`SEO Issues (${data.issues.length})`} />
          <Tab label={`Link Analysis (${links.length})`} />
        </Tabs>
      </Box>

      {/* Tab Panels */}
      {activeTab === 0 && (
        <Box>
          <TableContainer className="glass-panel" sx={{ borderRadius: 'var(--radius)', overflowX: 'auto', mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ background: 'color-mix(in oklab, var(--accent) 3%, transparent)' }}>
                  <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Type</TableCell>
                  <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Severity</TableCell>
                  <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Details</TableCell>
                  <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Status</TableCell>
                  <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Detected On</TableCell>
                  <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Last Updated</TableCell>
                  <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Update Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.issues.length > 0 ? (
                  data.issues.map((issue) => (
                    <TableRow key={issue.issue_id} className="smooth-table-row">
                      {/* Type */}
                      <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 500, color: 'var(--text-h)' }}>
                        {formatIssueType(issue.issue_type)}
                      </TableCell>
                      
                      {/* Severity Badge */}
                      <TableCell>
                        <span 
                          style={{
                            backgroundColor: issue.severity === 'Error' ? 'color-mix(in oklab, var(--danger) 12%, transparent)' : issue.severity === 'Warning' ? 'rgba(245, 158, 11, 0.12)' : 'rgba(59, 130, 246, 0.12)',
                            color: issue.severity === 'Error' ? 'var(--error)' : issue.severity === 'Warning' ? 'var(--warning)' : 'var(--primary)',
                            border: `1px solid ${issue.severity === 'Error' ? 'color-mix(in oklab, var(--danger) 20%, transparent)' : issue.severity === 'Warning' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)'}`,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            borderRadius: '8px',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            fontFamily: 'var(--sans)'
                          }}
                        >
                          {issue.severity === 'Error' ? <ErrorOutlineIcon sx={{ fontSize: 14 }} /> : issue.severity === 'Warning' ? <WarningAmberIcon sx={{ fontSize: 14 }} /> : <InfoOutlinedIcon sx={{ fontSize: 14 }} />}
                          {issue.severity}
                        </span>
                      </TableCell>
                      
                      {/* Details */}
                      <TableCell sx={{ fontFamily: 'var(--sans)', color: 'var(--text)', minWidth: 160 }}>
                        {issue.details}
                      </TableCell>
                      
                      {/* Status Capsule */}
                      <TableCell align="center">
                        <span 
                          style={{
                            backgroundColor: issue.status === 'Fixed' ? 'color-mix(in oklab, var(--success) 12%, transparent)' : issue.status === 'Ignored' ? 'color-mix(in oklab, var(--muted) 12%, transparent)' : 'color-mix(in oklab, var(--danger) 12%, transparent)',
                            color: issue.status === 'Fixed' ? 'var(--success)' : issue.status === 'Ignored' ? 'var(--text)' : 'var(--error)',
                            border: `1px solid ${issue.status === 'Fixed' ? 'color-mix(in oklab, var(--success) 20%, transparent)' : issue.status === 'Ignored' ? 'color-mix(in oklab, var(--muted) 20%, transparent)' : 'color-mix(in oklab, var(--danger) 20%, transparent)'}`,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            borderRadius: '8px',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            fontFamily: 'var(--sans)'
                          }}
                        >
                          {issue.status === 'Fixed' && <CheckCircleOutlineIcon sx={{ fontSize: 14 }} />}
                          {issue.status}
                        </span>
                      </TableCell>
                      
                      {/* Dates */}
                      <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontSize: '0.82rem', color: 'var(--text)', minWidth: 96 }}>
                        {formatDate(issue.first_detected_at)}
                      </TableCell>
                      <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontSize: '0.82rem', color: 'var(--text)', minWidth: 96 }}>
                        {formatDate(issue.status_updated_at)}
                      </TableCell>
                      
                      {/* Action Dropdown Trigger */}
                      <TableCell align="center">
                        <FormControl size="small" disabled={updating === issue.issue_id}>
                          <Select
                            value={issue.status}
                            onChange={(e) => handleStatusChange(issue.issue_id, e.target.value)}
                            sx={{ 
                              minWidth: 105,
                              borderRadius: '10px',
                              fontFamily: 'var(--sans)',
                              fontSize: '0.85rem',
                              fontWeight: 500,
                              backgroundColor: 'color-mix(in oklab, var(--ink) 5%, transparent)',
                              border: '1px solid var(--border)',
                              '.MuiOutlinedInput-notchedOutline': {
                                border: 'none'
                              },
                              '&:hover': {
                                backgroundColor: 'color-mix(in oklab, var(--ink) 10%, transparent)',
                                border: '1px solid var(--primary)'
                              },
                              '&.Mui-focused': {
                                border: '1px solid var(--primary)'
                              }
                            }}
                          >
                            <MenuItem value="Open" sx={{ fontFamily: 'var(--sans)', fontSize: '0.85rem' }}>Open</MenuItem>
                            <MenuItem value="Fixed" sx={{ fontFamily: 'var(--sans)', fontSize: '0.85rem' }}>Fixed</MenuItem>
                            <MenuItem value="Ignored" sx={{ fontFamily: 'var(--sans)', fontSize: '0.85rem' }}>Ignored</MenuItem>
                          </Select>
                        </FormControl>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      <Typography variant="body1" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)', fontWeight: 500 }}>
                        ✨ No SEO issues found on this page. Exceptional work!
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {activeTab === 1 && (
        <Box>
          {/* Link Statistics Dashboard */}
          <Grid container spacing={3} sx={{ mb: 2.5 }}>
            {/* Total Links Card */}
            <Grid item xs={6} md={3}>
              <Box className="glass-panel" sx={{ p: 2, borderRadius: 'var(--radius)', display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Typography variant="caption" sx={{ color: 'var(--text)', fontWeight: 600, textTransform: 'none', letterSpacing: '0' }}>
                  Total Links
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: 'var(--text-h)' }}>
                  {totalLinks}
                </Typography>
              </Box>
            </Grid>

            {/* Internal Links Card */}
            <Grid item xs={6} md={3}>
              <Box className="glass-panel" sx={{ p: 2, borderRadius: 'var(--radius)', display: 'flex', flexDirection: 'column', gap: 0.5, borderLeft: '4px solid var(--primary)' }}>
                <Typography variant="caption" sx={{ color: 'var(--text)', fontWeight: 600, textTransform: 'none', letterSpacing: '0' }}>
                  Internal Links
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: 'var(--text-h)' }}>
                  {internalLinks}
                </Typography>
              </Box>
            </Grid>

            {/* External Links Card */}
            <Grid item xs={6} md={3}>
              <Box className="glass-panel" sx={{ p: 2, borderRadius: 'var(--radius)', display: 'flex', flexDirection: 'column', gap: 0.5, borderLeft: '4px solid var(--secondary)' }}>
                <Typography variant="caption" sx={{ color: 'var(--text)', fontWeight: 600, textTransform: 'none', letterSpacing: '0' }}>
                  External Links
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: 'var(--text-h)' }}>
                  {externalLinks}
                </Typography>
              </Box>
            </Grid>

            {/* Broken Links Card */}
            <Grid item xs={6} md={3}>
              <Box 
                className="glass-panel" 
                sx={{ 
                  p: 2, 
                  borderRadius: 'var(--radius)', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: 0.5, 
                  borderLeft: brokenLinks > 0 ? '4px solid var(--error)' : '4px solid var(--success)',
                  backgroundColor: brokenLinks > 0 ? 'color-mix(in oklab, var(--danger) 2%, transparent)' : 'transparent'
                }}
              >
                <Typography variant="caption" sx={{ color: brokenLinks > 0 ? 'var(--error)' : 'var(--text)', fontWeight: 600, textTransform: 'none', letterSpacing: '0' }}>
                  Broken Links
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: brokenLinks > 0 ? 'var(--error)' : 'var(--text-h)' }}>
                  {brokenLinks}
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {/* Links Details Table */}
          <TableContainer className="glass-panel" sx={{ borderRadius: 'var(--radius)', overflowX: 'auto', mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ background: 'color-mix(in oklab, var(--accent) 3%, transparent)' }}>
                  <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>URL</TableCell>
                  <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Anchor Text</TableCell>
                  <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Type</TableCell>
                  <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {links.length > 0 ? (
                  links.map((link) => (
                    <TableRow key={link.link_id} className="smooth-table-row">
                      {/* URL */}
                      <TableCell sx={{ fontFamily: 'var(--sans)', maxWidth: 320, overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
                        <a 
                          href={link.url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          style={{ 
                            color: 'var(--primary)', 
                            textDecoration: 'none', 
                            fontWeight: 500,
                            display: 'inline',
                            overflowWrap: 'anywhere',
                            wordBreak: 'break-word'
                          }}
                        >
                          {link.url}
                          <LaunchIcon sx={{ fontSize: 13, ml: 0.5, verticalAlign: 'middle' }} />
                        </a>
                      </TableCell>

                      {/* Anchor Text */}
                      <TableCell sx={{ fontFamily: 'var(--sans)', color: 'var(--text-h)', fontWeight: 500 }}>
                        {link.anchor_text ? (
                          link.anchor_text
                        ) : (
                          <em style={{ color: 'var(--text)', opacity: 0.6 }}>[No text]</em>
                        )}
                      </TableCell>

                      {/* Type Badge */}
                      <TableCell>
                        <span 
                          style={{
                            backgroundColor: link.link_type === 'internal' ? 'color-mix(in oklab, var(--accent) 12%, transparent)' : 'rgba(168, 85, 247, 0.12)',
                            color: link.link_type === 'internal' ? 'var(--primary)' : 'var(--secondary)',
                            border: `1px solid ${link.link_type === 'internal' ? 'color-mix(in oklab, var(--accent) 20%, transparent)' : 'rgba(168, 85, 247, 0.2)'}`,
                            display: 'inline-flex',
                            padding: '4px 10px',
                            borderRadius: '8px',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            fontFamily: 'var(--sans)',
                            textTransform: 'capitalize'
                          }}
                        >
                          {link.link_type}
                        </span>
                      </TableCell>

                      {/* HTTP Status Badge */}
                      <TableCell align="center">
                        {getStatusBadge(link.status_code)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                      <Typography variant="body1" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)', fontWeight: 500 }}>
                        No links were discovered or audited on this page.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Rescan Toast Notification */}
      <Snackbar
        open={rescanToast.open}
        autoHideDuration={4000}
        onClose={() => setRescanToast(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setRescanToast(prev => ({ ...prev, open: false }))}
          severity={rescanToast.severity}
          sx={{
            borderRadius: 'var(--radius-inner)',
            fontFamily: 'var(--sans)',
            fontWeight: 600,
            boxShadow: rescanToast.severity === 'success'
              ? '0 8px 32px 0 color-mix(in oklab, var(--success) 15%, transparent)'
              : '0 8px 32px 0 color-mix(in oklab, var(--danger) 15%, transparent)',
            border: rescanToast.severity === 'success'
              ? '1px solid color-mix(in oklab, var(--success) 25%, transparent)'
              : '1px solid color-mix(in oklab, var(--danger) 25%, transparent)',
          }}
        >
          {rescanToast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default PageDetail;
