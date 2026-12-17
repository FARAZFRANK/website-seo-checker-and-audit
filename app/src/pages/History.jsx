import React, { useEffect, useState } from 'react';
import { 
  Typography, 
  Box, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow,
  TablePagination,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  InputAdornment,
  CircularProgress
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import TrendingFlatIcon from '@mui/icons-material/TrendingFlat';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import EventNoteIcon from '@mui/icons-material/EventNote';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { getHistory } from '../api';

function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchHistoryData = async () => {
    setLoading(true);
    try {
      const data = await getHistory();
      setHistory(data.history || []);
    } catch (error) {
      console.error("Failed to fetch history data:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchHistoryData();
  }, []);

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'Error': return 'var(--error)';
      case 'Warning': return 'var(--warning)';
      case 'Notice': return 'var(--primary)';
      default: return 'var(--text)';
    }
  };

  const getSeverityBg = (severity) => {
    switch (severity) {
      case 'Error': return 'color-mix(in oklab, var(--danger) 12%, transparent)';
      case 'Warning': return 'rgba(245, 158, 11, 0.12)';
      case 'Notice': return 'rgba(59, 130, 246, 0.12)';
      default: return 'color-mix(in oklab, var(--muted) 12%, transparent)';
    }
  };

  const getSeverityBorder = (severity) => {
    switch (severity) {
      case 'Error': return 'color-mix(in oklab, var(--danger) 20%, transparent)';
      case 'Warning': return 'rgba(245, 158, 11, 0.2)';
      case 'Notice': return 'rgba(59, 130, 246, 0.2)';
      default: return 'color-mix(in oklab, var(--muted) 20%, transparent)';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Fixed': return 'var(--success)';
      case 'Ignored': return 'var(--warning)';
      case 'Open': return 'var(--primary)';
      default: return 'var(--text)';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'Fixed': return 'color-mix(in oklab, var(--success) 12%, transparent)';
      case 'Ignored': return 'rgba(245, 158, 11, 0.12)';
      case 'Open': return 'color-mix(in oklab, var(--accent) 12%, transparent)';
      default: return 'color-mix(in oklab, var(--muted) 12%, transparent)';
    }
  };

  const getStatusBorder = (status) => {
    switch (status) {
      case 'Fixed': return 'color-mix(in oklab, var(--success) 20%, transparent)';
      case 'Ignored': return 'rgba(245, 158, 11, 0.2)';
      case 'Open': return 'color-mix(in oklab, var(--accent) 20%, transparent)';
      default: return 'color-mix(in oklab, var(--muted) 20%, transparent)';
    }
  };

  return (
    <Box sx={{ fontFamily: 'var(--sans)' }}>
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
            Audit <span className="gradient-text">Actions History</span>
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
            Track logs of issue corrections, exceptions ignored, and state updates across all audited pages.
          </Typography>
        </Box>
      </Box>

      {loading ? (
        <Box className="glass-panel" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4, borderRadius: 'var(--radius)' }}>
          <CircularProgress sx={{ color: 'var(--primary)' }} />
        </Box>
      ) : history.length === 0 ? (
        <Box className="glass-panel" sx={{ p: 3, borderRadius: 'var(--radius)', textAlign: 'center' }}>
          <Typography variant="body1" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)', fontWeight: 500, mb: 1 }}>
            No audit log entries recorded yet.
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--text)', opacity: 0.8, fontFamily: 'var(--sans)', maxWidth: '480px', mx: 'auto' }}>
            Once you change the resolution status of any crawlers' discovered issue (e.g. marking an Error as Ignored or Fixed), the change log will be captured here.
          </Typography>
        </Box>
      ) : (
        /* History Glass Panel Container */
        (() => {
          const normalizedQuery = searchQuery.trim().toLowerCase();
          const filteredHistory = history.filter((row) => {
            const matchesStatus = statusFilter === 'all' || String(row.new_value || '').toLowerCase() === statusFilter;
            const issueText = String(row.issue_type || '').replace(/_/g, ' ').toLowerCase();
            const matchesSearch = !normalizedQuery
              || String(row.page_title || '').toLowerCase().includes(normalizedQuery)
              || issueText.includes(normalizedQuery)
              || String(row.action || '').toLowerCase().includes(normalizedQuery)
              || String(row.user_name || '').toLowerCase().includes(normalizedQuery);
            return matchesStatus && matchesSearch;
          });
          const paginatedHistory = filteredHistory.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

          return (
            <>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 2, alignItems: 'center' }}>
                <TextField
                  size="small"
                  placeholder="Search page, issue, action, or user..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(0); }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: 18, color: 'var(--muted)' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ flex: '1 1 260px', maxWidth: { md: 360 } }}
                />
                <FormControl size="small" sx={{ minWidth: 165 }}>
                  <InputLabel id="history-status-filter-label">New Status</InputLabel>
                  <Select
                    labelId="history-status-filter-label"
                    label="New Status"
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
                    MenuProps={{
                      container: () => document.getElementById('frank-seo-audit-root'),
                      PaperProps: {
                        sx: {
                          bgcolor: 'var(--paper-2)',
                          color: 'var(--ink)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-inner)',
                        },
                      },
                    }}
                  >
                    <MenuItem value="all">All Statuses</MenuItem>
                    <MenuItem value="fixed">Fixed</MenuItem>
                    <MenuItem value="ignored">Ignored</MenuItem>
                    <MenuItem value="open">Open</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              {filteredHistory.length === 0 ? (
                <Box className="glass-panel" sx={{ p: 3, borderRadius: 'var(--radius)', textAlign: 'center' }}>
                  <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
                    No matching audit log entries found for the current filters.
                  </Typography>
                </Box>
              ) : (
        <TableContainer className="glass-panel" sx={{ borderRadius: 'var(--radius)', overflowX: 'auto', mb: 3 }}>
          <Table aria-label="audit actions history table">
            <TableHead sx={{ background: 'color-mix(in oklab, var(--accent) 3%, transparent)' }}>
              <TableRow>
                <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}><Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><EventNoteIcon sx={{ fontSize: 16 }} /> Date & Time</Box></TableCell>
                <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Page</TableCell>
                <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Issue Details</TableCell>
                <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Action</TableCell>
                <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}>Status Transition</TableCell>
                <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', py: 2 }}><Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><PersonOutlineIcon sx={{ fontSize: 16 }} /> Changed By</Box></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedHistory.map((row) => (
                <TableRow key={row.history_id} className="smooth-table-row">
                  {/* Timestamp */}
                  <TableCell sx={{ fontFamily: 'var(--sans)', color: 'var(--text-h)', fontSize: '0.85rem' }}>
                    {new Date(row.created_at).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short'
                    })}
                  </TableCell>
                  
                  {/* Page Title */}
                  <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', minWidth: 140, maxWidth: 240, overflowWrap: 'break-word', wordBreak: 'normal' }}>
                    {row.edit_url ? (
                      <Box
                        component="a"
                        href={row.edit_url}
                        title="Edit this page"
                        sx={{
                          color: 'var(--text-h)',
                          textDecoration: 'none',
                          borderBottom: '1px solid color-mix(in oklab, var(--accent) 35%, transparent)',
                          '&:hover': { color: 'var(--accent)', borderBottomColor: 'var(--accent)' },
                          '&:focus-visible': { outline: '2px solid var(--accent)', outlineOffset: '2px' }
                        }}
                      >
                        {row.page_title || `Page ID: ${row.page_id}`}
                      </Box>
                    ) : (
                      row.page_title || `Page ID: ${row.page_id}`
                    )}
                  </TableCell>
                  
                  {/* Issue Type & Severity */}
                  <TableCell>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                      <span 
                        style={{
                          backgroundColor: getSeverityBg(row.severity),
                          color: getSeverityColor(row.severity),
                          border: `1px solid ${getSeverityBorder(row.severity)}`,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          fontFamily: 'var(--sans)',
                          alignSelf: 'flex-start'
                        }}
                      >
                        {row.severity === 'Error' ? <ErrorOutlineIcon sx={{ fontSize: 12 }} /> : row.severity === 'Warning' ? <WarningAmberIcon sx={{ fontSize: 12 }} /> : <InfoOutlinedIcon sx={{ fontSize: 12 }} />}
                        {row.severity}
                      </span>
                      <Typography variant="body2" sx={{ fontFamily: 'var(--sans)', fontWeight: 500, color: 'var(--text)' }}>
                        {row.issue_type ? String(row.issue_type).split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : 'General Check'}
                      </Typography>
                    </Box>
                  </TableCell>
                  
                  {/* Action */}
                  <TableCell sx={{ fontFamily: 'var(--sans)', color: 'var(--text)', fontSize: '0.85rem', fontWeight: 500 }}>
                    {row.action}
                  </TableCell>
                  
                  {/* Transition flow */}
                  <TableCell align="center">
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                      {/* Old Value */}
                      <span 
                        style={{
                          backgroundColor: getStatusBg(row.old_value),
                          color: getStatusColor(row.old_value),
                          border: `1px solid ${getStatusBorder(row.old_value)}`,
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          fontFamily: 'var(--sans)'
                        }}
                      >
                        {row.old_value}
                      </span>
                      
                      <TrendingFlatIcon sx={{ color: 'var(--text)', opacity: 0.6, fontSize: 16 }} />
                      
                      {/* New Value */}
                      <span 
                        style={{
                          backgroundColor: getStatusBg(row.new_value),
                          color: getStatusColor(row.new_value),
                          border: `1px solid ${getStatusBorder(row.new_value)}`,
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          fontFamily: 'var(--sans)'
                        }}
                      >
                        {row.new_value}
                      </span>
                    </Box>
                  </TableCell>
                  
                  {/* Changed By User */}
                  <TableCell sx={{ fontFamily: 'var(--sans)', color: 'var(--text-h)', fontWeight: 500 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box 
                        sx={{ 
                          width: 24, 
                          height: 24, 
                          borderRadius: '50%', 
                          bgcolor: 'color-mix(in oklab, var(--accent) 10%, transparent)', 
                          color: 'var(--primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.75rem',
                          fontWeight: 700
                        }}
                      >
                        {row.user_name.charAt(0).toUpperCase()}
                      </Box>
                      {row.user_name}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={filteredHistory.length}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            rowsPerPageOptions={[10, 25, 50]}
          />
        </TableContainer>
              )}
            </>
          );
        })()
      )}
    </Box>
  );
}

export default History;
