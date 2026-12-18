import React, { useState } from 'react';
import {
  Box,
  Button,
  Divider,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import UndoIcon from '@mui/icons-material/Undo';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';

export function ProKpiGrid({ cards }) {
  if (!cards || cards.length === 0) return null;
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
        gap: 2.5,
        mb: 3,
      }}
    >
      {cards.map((card, idx) => (
        <Box
          key={idx}
          className="glass-panel"
          sx={{
            p: 2.25,
            borderRadius: 'var(--radius)',
          }}
        >
          <Typography
            variant="body2"
            sx={{
              color: 'var(--text)',
              fontWeight: 500,
              mb: 0.5,
            }}
          >
            {card.label}
          </Typography>
          <Typography
            variant="h4"
            sx={{
              color:
                card.tone === 'danger'
                  ? 'var(--error, #b32d2e)'
                  : card.tone === 'warn'
                  ? 'var(--secondary, #b45309)'
                  : card.tone === 'ok'
                  ? 'var(--success, #10b981)'
                  : 'var(--text-h)',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              fontSize: '1.65rem',
            }}
          >
            {card.value}
          </Typography>
          {card.hint && (
            <Typography
              variant="caption"
              sx={{
                color: 'var(--muted)',
                display: 'block',
                mt: 0.5,
                lineHeight: 1.35,
              }}
            >
              {card.hint}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}

export function ProPageCell({ pageId, title, url, showUrl = true }) {
  const adminUrl = window.frankSeoData?.admin_url || `${window.location.origin}/wp-admin/`;
  const editHref = pageId ? `${adminUrl}post.php?post=${pageId}&action=edit` : '';

  return (
    <Box sx={{ minWidth: 0, maxWidth: 340 }}>
      <Stack direction="row" alignItems="center" spacing={0.5} flexWrap="nowrap">
        <Tooltip title={title || '(No title)'} placement="top-start">
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: 'var(--text-h)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {title || '(No title)'}
          </Typography>
        </Tooltip>
        {editHref && (
          <Tooltip title="Edit in WordPress">
            <Box
              component="a"
              href={editHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Edit ${title || 'page'}`}
              sx={{
                color: 'var(--muted)',
                display: 'inline-flex',
                alignItems: 'center',
                flexShrink: 0,
                p: 0.25,
                borderRadius: 1,
                '&:hover': { color: 'var(--primary)' },
              }}
            >
              <EditOutlinedIcon sx={{ fontSize: '0.95rem' }} />
            </Box>
          </Tooltip>
        )}
      </Stack>
      {showUrl && url && (
        <Tooltip title={url} placement="bottom-start">
          <Typography
            component="a"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            variant="caption"
            sx={{
              color: 'var(--primary)',
              textDecoration: 'none',
              display: 'block',
              maxWidth: 300,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            {url}
          </Typography>
        </Tooltip>
      )}
    </Box>
  );
}

export function ProBadge({ label, tone = 'muted', solid = false, title }) {
  const solidMap = {
    danger: { bg: '#ef4444', fg: '#ffffff', border: '#ef4444' },
    warn: { bg: '#f59e0b', fg: '#ffffff', border: '#f59e0b' },
    ok: { bg: '#10b981', fg: '#ffffff', border: '#10b981' },
    accent: { bg: '#2271b1', fg: '#ffffff', border: '#2271b1' },
    muted: { bg: 'var(--well)', fg: 'var(--ink-2)', border: 'var(--rule)' },
  };
  const softMap = {
    danger: { bg: 'rgba(239, 68, 68, 0.12)', fg: '#dc2626', border: 'rgba(239, 68, 68, 0.25)' },
    warn: { bg: 'rgba(245, 158, 11, 0.14)', fg: '#b45309', border: 'rgba(245, 158, 11, 0.3)' },
    ok: { bg: 'rgba(16, 185, 129, 0.12)', fg: '#059669', border: 'rgba(16, 185, 129, 0.28)' },
    accent: { bg: 'rgba(34, 113, 177, 0.12)', fg: '#2271b1', border: 'rgba(34, 113, 177, 0.28)' },
    muted: { bg: 'var(--well)', fg: 'var(--ink-2)', border: 'var(--rule)' },
  };
  const c = (solid ? solidMap : softMap)[tone] || softMap.muted;

  return (
    <Box
      component="span"
      title={title}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 1.15,
        py: 0.35,
        borderRadius: '6px',
        bgcolor: c.bg,
        color: c.fg,
        border: `1px solid ${c.border}`,
        fontWeight: 700,
        fontSize: '0.75rem',
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Box>
  );
}

export function formatProDate(dateStr) {
  if (!dateStr) return '—';
  const parsed = new Date(String(dateStr).replace(' ', 'T'));
  if (Number.isNaN(parsed.getTime())) return String(dateStr);
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function ProCsvButton({ downloadUrl, label = 'Export CSV' }) {
  if (!downloadUrl) return null;
  return (
    <Button
      component="a"
      href={downloadUrl}
      variant="outlined"
      size="small"
      startIcon={<DownloadIcon />}
      sx={{
        borderRadius: 'var(--radius-inner)',
        borderColor: 'var(--border)',
        color: 'var(--text-h)',
        fontWeight: 600,
        height: 36,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Button>
  );
}

export function ProUndoPanel({ lastBatch, onUndo, onDismiss, busy }) {
  const [confirming, setConfirming] = useState(null);

  if (!lastBatch || !lastBatch.entries || lastBatch.entries.length === 0) {
    return null;
  }

  return (
    <Paper
      variant="outlined"
      className="glass-panel"
      sx={{
        mt: 3,
        p: 2.5,
        borderColor: 'var(--rule)',
        borderRadius: 'var(--radius)',
      }}
    >
      <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-h)', mb: 0.5 }}>
        Undo Last Link Batch
      </Typography>
      <Typography variant="body2" sx={{ color: 'var(--muted)', mb: 2 }}>
        The last batch has {lastBatch.entries.length} link edit(s) from {lastBatch.time}.
      </Typography>
      <Divider sx={{ mb: 2, borderColor: 'var(--rule)' }} />
      <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
        {confirming === 'undo' ? (
          <>
            <Typography variant="body2" sx={{ color: 'var(--text-h)' }}>
              Revert the edits from the last batch?
            </Typography>
            <Button
              variant="contained"
              color="primary"
              size="small"
              disabled={busy}
              onClick={() => {
                setConfirming(null);
                onUndo();
              }}
            >
              Confirm Undo
            </Button>
            <Button size="small" onClick={() => setConfirming(null)}>
              Cancel
            </Button>
          </>
        ) : confirming === 'dismiss' ? (
          <>
            <Typography variant="body2" sx={{ color: 'var(--danger)' }}>
              Discard top undo batch without reverting posts?
            </Typography>
            <Button
              variant="contained"
              color="error"
              size="small"
              disabled={busy}
              onClick={() => {
                setConfirming(null);
                onDismiss();
              }}
            >
              Confirm Discard
            </Button>
            <Button size="small" onClick={() => setConfirming(null)}>
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outlined"
              size="small"
              startIcon={<UndoIcon />}
              disabled={busy}
              onClick={() => setConfirming('undo')}
            >
              Undo last batch
            </Button>
            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<DeleteSweepIcon />}
              disabled={busy}
              onClick={() => setConfirming('dismiss')}
            >
              Discard batch
            </Button>
          </>
        )}
      </Stack>
    </Paper>
  );
}
