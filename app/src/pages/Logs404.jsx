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
  CircularProgress,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import ShortcutIcon from '@mui/icons-material/Shortcut';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { Link } from 'react-router-dom';
import { get404Logs, delete404Log, clear404Logs, saveRedirect } from '../api';

function Logs404() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirming, setConfirming] = useState(false);
  
  // Redirect dialog state (when creating redirect from 404 logs)
  const [redirectOpen, setRedirectOpen] = useState(false);
  const [urlFrom, setUrlFrom] = useState('');
  const [urlTo, setUrlTo] = useState('');
  const [status, setStatus] = useState(301);
  const [submittingRedirect, setSubmittingRedirect] = useState(false);

  const fetchLogsData = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await get404Logs();
      setLogs(data.logs || []);
    } catch (err) {
      console.error('Failed to fetch 404 logs:', err);
      setError('Could not retrieve 404 logs.');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLogsData();
  }, []);

  const handleOpenRedirectDialog = (url) => {
    setUrlFrom(url);
    setUrlTo('');
    setStatus(301);
    setRedirectOpen(true);
  };

  const handleCloseRedirectDialog = () => {
    setRedirectOpen(false);
    setError('');
  };

  const handleCreateRedirect = async (e) => {
    e.preventDefault();
    setSubmittingRedirect(true);
    setError('');
    try {
      const response = await saveRedirect({
        id: 0,
        url_from: urlFrom,
        url_to: urlTo,
        status: status
      });
      if (response.success) {
        handleCloseRedirectDialog();
        // Option to delete the log now that it's redirected
        const logEntry = logs.find(log => log.url === urlFrom);
        if (logEntry) {
          await delete404Log(logEntry.id);
        }
        fetchLogsData();
      }
    } catch (err) {
      console.error('Failed to create redirect:', err);
      setError(err.response?.data?.message || 'Error occurred while creating redirect.');
    }
    setSubmittingRedirect(false);
  };

  const handleDelete = (id) => {
    setConfirmAction({ type: 'delete', id });
  };

  const handleClearAll = () => {
    setConfirmAction({ type: 'clear_all' });
  };

  const handleConfirmExecute = async () => {
    if (!confirmAction) return;
    setConfirming(true);
    try {
      const response =
        confirmAction.type === 'clear_all'
          ? await clear404Logs()
          : await delete404Log(confirmAction.id);
      if (response.success) {
        fetchLogsData();
      }
      setConfirmAction(null);
    } catch (err) {
      console.error('Failed to process 404 log action:', err);
      setError(
        confirmAction.type === 'clear_all'
          ? 'Could not clear 404 logs.'
          : 'Could not delete log entry.'
      );
      setConfirmAction(null);
    } finally {
      setConfirming(false);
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
              404 <span className="gradient-text">Error Monitor</span>
            </Typography>
            <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)' }}>
              Monitor broken links and missing assets. Instantly convert hits into redirects to restore traffic.
            </Typography>
        </Box>
        {logs.length > 0 && (
          <Button
            variant="outlined"
            color="error"
            startIcon={<ClearAllIcon />}
            onClick={handleClearAll}
            sx={{
              fontFamily: 'var(--sans)',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '10px',
              border: '1px solid color-mix(in oklab, var(--danger) 20%, transparent)',
              color: 'var(--error)',
              px: 2.5,
              py: 1.2,
              '&:hover': {
                bgcolor: 'color-mix(in oklab, var(--danger) 4%, transparent)',
                border: '1px solid var(--error)'
              }
            }}
          >
            Clear All Logs
          </Button>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: 'var(--radius-inner)', fontFamily: 'var(--sans)' }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box className="glass-panel" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4, borderRadius: 'var(--radius)' }}>
          <CircularProgress sx={{ color: 'var(--primary)' }} />
        </Box>
      ) : logs.length === 0 ? (
        <Box className="glass-panel" sx={{ p: 3, borderRadius: 'var(--radius)', textAlign: 'center' }}>
          <Typography variant="body1" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)', fontWeight: 500, mb: 1 }}>
            No 404 hits logged.
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--text)', opacity: 0.8, fontFamily: 'var(--sans)', maxWidth: '480px', mx: 'auto', mb: 2 }}>
            When visitors request invalid paths or broken links on your site, they will be captured and reported here.
          </Typography>
          <Button component={Link} to="/redirects" variant="outlined" size="small" startIcon={<ShortcutIcon />}>
            Manage Redirects
          </Button>
        </Box>
      ) : (
        <TableContainer className="glass-panel" sx={{ borderRadius: 'var(--radius)', overflowX: 'auto', mb: 3 }}>
          <Table>
            <TableHead sx={{ background: 'color-mix(in oklab, var(--danger) 2%, transparent)' }}>
              <TableRow>
                <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)' }}>Request Path (404)</TableCell>
                <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)' }}>Referer</TableCell>
                <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)', maxWidth: 200 }}>User Agent</TableCell>
                <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)' }}>Hits</TableCell>
                <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)' }}>Last Hit</TableCell>
                <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {logs.map((row) => (
                <TableRow key={row.id} className="smooth-table-row">
                  <TableCell sx={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--text-h)' }}>{row.url}</TableCell>
                  <TableCell sx={{ fontFamily: 'var(--sans)', color: 'var(--text)', fontSize: '0.85rem', wordBreak: 'break-all' }}>
                    {row.referer || <span style={{ opacity: 0.5 }}>Direct Traffic</span>}
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'var(--sans)', color: 'var(--text)', fontSize: '0.75rem', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={row.user_agent}>
                    {row.user_agent}
                  </TableCell>
                  <TableCell align="center" sx={{ fontFamily: 'var(--sans)', fontWeight: 700, color: 'var(--text-h)' }}>{row.hits}</TableCell>
                  <TableCell align="center" sx={{ fontFamily: 'var(--sans)', color: 'var(--text)', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                    {new Date(row.last_hit).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                  </TableCell>
                  <TableCell align="center">
                    <Button
                      variant="text"
                      size="small"
                      startIcon={<ShortcutIcon />}
                      onClick={() => handleOpenRedirectDialog(row.url)}
                      sx={{
                        fontFamily: 'var(--sans)',
                        textTransform: 'none',
                        fontWeight: 600,
                        color: 'var(--primary)',
                        mr: 1
                      }}
                    >
                      Redirect
                    </Button>
                    <IconButton onClick={() => handleDelete(row.id)} sx={{ color: 'var(--error)' }} title="Delete log">
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Redirect Dialog */}
      <Dialog 
        open={redirectOpen} 
        onClose={handleCloseRedirectDialog} 
        container={() => document.getElementById('frank-seo-audit-root')}
        PaperProps={{ 
          sx: { 
            borderRadius: 'var(--radius)', 
            p: 1,
            bgcolor: 'var(--bg)',
            backgroundImage: 'none',
            border: '1px solid var(--border)'
          } 
        }}
      >
        <form onSubmit={handleCreateRedirect}>
          <DialogTitle sx={{ fontFamily: 'var(--sans)', fontWeight: 800, color: 'var(--text-h)' }}>
            Create Redirection for Broken Link
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ color: 'var(--text)', mb: 2, fontFamily: 'var(--sans)' }}>
              Set up a redirect to intercept hits to <strong>{urlFrom}</strong> and send visitors to a working page instead.
            </Typography>
            <TextField
              margin="dense"
              label="Source Path (from)"
              fullWidth
              variant="outlined"
              value={urlFrom}
              disabled
              sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
            />
            <TextField
              margin="dense"
              label="Target Destination (to)"
              placeholder="/new-slug-here/ or https://example.com/page/"
              fullWidth
              variant="outlined"
              value={urlTo}
              onChange={(e) => setUrlTo(e.target.value)}
              required
              helperText="Relative path or absolute URL"
              autoFocus
              sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
            />
            <FormControl fullWidth variant="outlined" sx={{ mb: 1, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}>
              <InputLabel>Redirect Type</InputLabel>
              <Select
                value={status}
                onChange={(e) => setStatus(Number(e.target.value))}
                label="Redirect Type"
                MenuProps={{ container: () => document.getElementById('frank-seo-audit-root') }}
              >
                <MenuItem value={301}>301 Permanent Redirect</MenuItem>
                <MenuItem value={302}>302 Temporary Redirect</MenuItem>
                <MenuItem value={307}>307 Temporary Redirect</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ px: 2.5, pb: 2 }}>
            <Button onClick={handleCloseRedirectDialog} sx={{ fontFamily: 'var(--sans)', textTransform: 'none', color: 'var(--text)' }}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={submittingRedirect}
              sx={{
                background: 'var(--accent)',
                color: '#fff',
                fontFamily: 'var(--sans)',
                fontWeight: 600,
                textTransform: 'none',
                borderRadius: '8px',
                px: 2.5
              }}
            >
              {submittingRedirect ? 'Redirecting...' : 'Create Redirect'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Confirmation Dialog for Clear All / Delete Log */}
      <Dialog
        open={Boolean(confirmAction)}
        onClose={() => !confirming && setConfirmAction(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 'var(--radius)',
            p: 1,
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            color: 'var(--text-h)',
            pb: 1,
          }}
        >
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 34,
              height: 34,
              borderRadius: '8px',
              bgcolor: 'color-mix(in oklab, var(--danger, #b32d2e) 12%, transparent)',
              color: 'var(--danger, #b32d2e)',
              flexShrink: 0,
            }}
          >
            <WarningAmberRoundedIcon fontSize="small" />
          </Box>
          {confirmAction?.type === 'clear_all' ? 'Clear All 404 Logs?' : 'Delete 404 Log Entry?'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'var(--text)', fontFamily: 'var(--sans)', lineHeight: 1.55 }}>
            {confirmAction?.type === 'clear_all'
              ? 'Are you sure you want to clear all 404 logs? This action cannot be undone.'
              : 'Are you sure you want to delete this 404 log entry?'}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            onClick={() => setConfirmAction(null)}
            disabled={confirming}
            sx={{ fontFamily: 'var(--sans)', textTransform: 'none', color: 'var(--text)' }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmExecute}
            disabled={confirming}
            sx={{
              fontFamily: 'var(--sans)',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '8px',
              px: 2.25,
              bgcolor: 'var(--danger, #b32d2e) !important',
              color: '#ffffff !important',
              boxShadow: 'none !important',
              '&:hover': {
                bgcolor: '#991b1b !important',
                boxShadow: 'none !important',
              },
            }}
          >
            {confirming
              ? 'Deleting...'
              : confirmAction?.type === 'clear_all'
                ? 'Clear All Logs'
                : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Logs404;
