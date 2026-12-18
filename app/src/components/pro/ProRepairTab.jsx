import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import FindReplaceIcon from '@mui/icons-material/FindReplace';
import ProDataTable from './ProDataTable';
import { ProBadge, ProCsvButton, ProKpiGrid, ProPageCell, ProUndoPanel } from './ProShared';
import {
  dismissProUndo,
  fixProBrokenLink,
  previewProReplaceUrl,
  replaceProUrl,
  undoProLinks,
} from '../../api';

export default function ProRepairTab({ data, exportUrl, onRefresh, onNotify }) {
  const [findUrl, setFindUrl] = useState('');
  const [replaceUrl, setReplaceUrl] = useState('');
  const [matchMode, setMatchMode] = useState('normalized');
  const [previewInfo, setPreviewInfo] = useState(null);
  const [previewedKey, setPreviewedKey] = useState('');
  const [busy, setBusy] = useState(false);

  const [rowUrls, setRowUrls] = useState({});
  const [selectedIds, setSelectedIds] = useState([]);
  const [lastBatch, setLastBatch] = useState(data?.last_batch || null);

  const currentKey = `${findUrl.trim()}|${matchMode}`;
  const isPreviewFresh = previewInfo && previewInfo.occurrences > 0 && previewedKey === currentKey;

  const handlePreview = async () => {
    if (!findUrl.trim()) return;
    setBusy(true);
    try {
      const res = await previewProReplaceUrl(findUrl.trim(), matchMode);
      setPreviewInfo(res);
      setPreviewedKey(currentKey);
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Preview failed.');
    }
    setBusy(false);
  };

  const handleBulkReplace = async () => {
    if (!isPreviewFresh || !replaceUrl.trim()) return;
    setBusy(true);
    try {
      const res = await replaceProUrl(findUrl.trim(), replaceUrl.trim(), matchMode);
      setLastBatch(res.last_batch);
      setPreviewInfo(null);
      setPreviewedKey('');
      onNotify(
        res.replaced > 0 ? 'success' : 'warning',
        res.replaced > 0
          ? `${res.replaced} link(s) replaced cleanly (undo batch saved). Rescan your site to refresh stored links.`
          : 'No matching links found on editable published pages.'
      );
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'URL replacement failed.');
    }
    setBusy(false);
  };

  const handleRowFix = async (row, mode) => {
    const newUrl = (rowUrls[rowKey(row)] || '').trim();
    if (mode === 'replace' && !newUrl) {
      onNotify('warning', 'Enter a replacement URL before clicking Replace.');
      return;
    }
    setBusy(true);
    try {
      const res = await fixProBrokenLink({
        mode,
        broken_url: row.broken_url,
        new_url: newUrl,
        post_id: row.page_id,
      });
      setLastBatch(res.last_batch);
      onNotify(
        res.replaced > 0 ? 'success' : 'warning',
        res.replaced > 0
          ? `${res.replaced} broken link(s) updated cleanly.`
          : 'No matching links were found on editable published pages.'
      );
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Repair action failed.');
    }
    setBusy(false);
  };

  const handleBulkUnlink = async () => {
    const rows = data?.rows || [];
    const items = selectedIds
      .map((id) => rows.find((r) => rowKey(r) === id))
      .filter(Boolean)
      .map((r) => ({ mode: 'unlink', broken_url: r.broken_url, post_id: r.page_id }));

    if (items.length === 0) return;
    setBusy(true);
    try {
      const res = await fixProBrokenLink({ items });
      setLastBatch(res.last_batch);
      setSelectedIds([]);
      onNotify('success', `${res.replaced} broken link(s) unlinked cleanly.`);
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Bulk unlink failed.');
    }
    setBusy(false);
  };

  const handleUndo = async () => {
    setBusy(true);
    try {
      const res = await undoProLinks();
      setLastBatch(res.last_batch);
      onNotify('success', `${res.reverted} link(s) reverted.`);
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Undo failed.');
    }
    setBusy(false);
  };

  const handleDismissUndo = async () => {
    setBusy(true);
    try {
      const res = await dismissProUndo();
      setLastBatch(res.last_batch);
      onNotify('info', 'Pending undo batch discarded.');
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Dismiss failed.');
    }
    setBusy(false);
  };

  const rowKey = (r) => `${r.page_id}-${r.broken_url}`;

  const columns = [
    {
      key: 'page_title',
      label: 'Source page',
      sortValue: (r) => r.page_title || '',
      render: (r) => <ProPageCell pageId={r.page_id} title={r.page_title} url={r.page_url} />,
    },
    {
      key: 'broken_url',
      label: 'Broken target URL',
      sortValue: (r) => r.broken_url || '',
      render: (r) => (
        <Box>
          <code style={{ wordBreak: 'break-all' }}>{r.broken_url}</code>
          {r.anchor_text && (
            <Typography variant="caption" sx={{ display: 'block', color: 'var(--muted)', mt: 0.25 }}>
              Anchor: {r.anchor_text}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      key: 'status_code',
      label: 'HTTP',
      align: 'right',
      sortValue: (r) => Number(r.status_code || 0),
      render: (r) => <ProBadge label={String(r.status_code)} tone="danger" />,
    },
    {
      key: 'actions',
      label: 'Repair action',
      sortable: false,
      render: (r) => {
        const k = rowKey(r);
        return (
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <TextField
              size="small"
              type="url"
              placeholder="https://replacement-url..."
              value={rowUrls[k] || ''}
              onChange={(e) => setRowUrls((prev) => ({ ...prev, [k]: e.target.value }))}
              sx={{ minWidth: 200 }}
            />
            <Button
              size="small"
              variant="contained"
              disabled={busy}
              onClick={() => handleRowFix(r, 'replace')}
            >
              Replace
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              disabled={busy}
              onClick={() => handleRowFix(r, 'unlink')}
            >
              Unlink
            </Button>
          </Stack>
        );
      },
    },
  ];

  return (
    <Box>
      <ProKpiGrid
        cards={[
          {
            label: 'Broken link occurrences',
            value: (data?.total || 0).toLocaleString(),
            tone: (data?.total || 0) > 0 ? 'danger' : 'ok',
            hint: (data?.total || 0) === 0
              ? 'No broken links found (healthy)'
              : 'Total broken link instances across pages',
          },
          {
            label: 'Unique broken URLs',
            value: (data?.unique_urls || 0).toLocaleString(),
            hint: 'Distinct URLs returning HTTP 400+',
          },
          {
            label: 'Affected pages',
            value: (data?.affected_posts || 0).toLocaleString(),
            hint: 'Pages containing broken links',
          },
        ]}
      />

      <Paper
        variant="outlined"
        sx={{ p: 2.5, mb: 3, bgcolor: 'var(--paper-2)', borderColor: 'var(--rule)', borderRadius: 1.5 }}
      >
        <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, color: 'var(--ink)', mb: 0.5 }}>
          Bulk URL Link Replacer
        </Typography>
        <Typography variant="body2" sx={{ color: 'var(--muted)', mb: 2 }}>
          Safely replace an outdated URL inside &lt;a href=&quot;...&quot;&gt; tags across all published audited posts. Preview matches first to unlock replacement.
        </Typography>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 2, mb: 2 }}>
          <TextField
            size="small"
            label="Find URL (or path)"
            placeholder="https://example.com/old-page"
            value={findUrl}
            onChange={(e) => setFindUrl(e.target.value)}
            fullWidth
          />
          <TextField
            size="small"
            type="url"
            label="Replace with URL"
            placeholder="https://example.com/new-page"
            value={replaceUrl}
            onChange={(e) => setReplaceUrl(e.target.value)}
            fullWidth
          />
          <FormControl size="small" fullWidth>
            <InputLabel>Matching mode</InputLabel>
            <Select
              label="Matching mode"
              value={matchMode}
              onChange={(e) => setMatchMode(e.target.value)}
            >
              <MenuItem value="normalized">Normalized URL (canonical host &amp; path)</MenuItem>
              <MenuItem value="exact">Exact literal href string</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
          <Button
            variant="outlined"
            size="small"
            disabled={busy || !findUrl.trim()}
            onClick={handlePreview}
          >
            Preview Matches
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<FindReplaceIcon />}
            disabled={busy || !isPreviewFresh || !replaceUrl.trim()}
            onClick={handleBulkReplace}
          >
            Replace URLs Across Posts
          </Button>
        </Stack>

        {previewInfo && (
          <Alert severity={previewInfo.occurrences > 0 ? 'info' : 'warning'} sx={{ mt: 2 }}>
            {previewInfo.occurrences > 0
              ? `Found ${previewInfo.occurrences} matching link(s) across ${previewInfo.posts} published post(s).`
              : 'No matching <a href> links found across published audited pages.'}
          </Alert>
        )}
      </Paper>

      <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
        Broken links from last audit (HTTP 400+)
      </Typography>

      <ProDataTable
        rows={data?.rows || []}
        columns={columns}
        getRowId={rowKey}
        searchPlaceholder="Search broken links or source pages..."
        getSearchText={(r) => `${r.page_title} ${r.broken_url} ${r.anchor_text} ${r.status_code}`}
        filterLabel="HTTP Status"
        filterOptions={[
          { value: 'all', label: 'All statuses' },
          { value: '404', label: '404 Not Found' },
          { value: '4xx', label: 'All 4xx' },
          { value: '5xx', label: 'All 5xx' },
        ]}
        filterFn={(r, val) => {
          const code = Number(r.status_code || 0);
          if (val === '404') return code === 404;
          if (val === '4xx') return code >= 400 && code < 500;
          if (val === '5xx') return code >= 500;
          return true;
        }}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        bulkActions={
          <Button
            size="small"
            variant="contained"
            color="error"
            startIcon={<LinkOffIcon />}
            disabled={busy}
            onClick={handleBulkUnlink}
          >
            Bulk Unlink ({selectedIds.length})
          </Button>
        }
        toolbarExtra={<ProCsvButton downloadUrl={exportUrl} label="Export Broken Links CSV" />}
        emptyMessage="No broken links detected in the last audit."
      />

      <ProUndoPanel
        lastBatch={lastBatch}
        onUndo={handleUndo}
        onDismiss={handleDismissUndo}
        busy={busy}
      />
    </Box>
  );
}
