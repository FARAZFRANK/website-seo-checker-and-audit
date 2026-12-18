import React, { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import AddLinkIcon from '@mui/icons-material/AddLink';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import ProDataTable from './ProDataTable';
import { ProBadge, ProKpiGrid, ProPageCell, ProUndoPanel } from './ProShared';
import {
  applyProSuggestions,
  clearProIgnoredSuggestions,
  dismissProUndo,
  draftProAiSentence,
  ignoreProSuggestions,
  saveProKeywords,
  saveProRules,
  undoProLinks,
} from '../../api';

export default function ProSuggestionsTab({ data, onRefresh, onNotify }) {
  const report = data?.report || { total: 0, orphans: 0, pages: 0, skipped_dense: 0, rows: [] };
  const pages = data?.pages || [];
  const rules = data?.rules || { ignored_anchors: [], excluded_post_ids: [], excluded_post_types: [] };

  const [selectedIds, setSelectedIds] = useState([]);
  const [anchors, setAnchors] = useState({});
  const [busy, setBusy] = useState(false);

  // Target keywords form state.
  const [kwPostId, setKwPostId] = useState(pages[0]?.id || '');
  const [kwList, setKwList] = useState(pages[0]?.pro_keywords || '');

  // Ignore rules form state.
  const [ignoredAnchors, setIgnoredAnchors] = useState((rules.ignored_anchors || []).join(', '));
  const [excludedIds, setExcludedIds] = useState((rules.excluded_post_ids || []).join(', '));
  const [excludedTypes, setExcludedTypes] = useState((rules.excluded_post_types || []).join(', '));

  // AI sentence draft per row.
  const [aiDrafts, setAiDrafts] = useState({});
  const [copiedRow, setCopiedRow] = useState('');

  useEffect(() => {
    const initialAnchors = {};
    (report.rows || []).forEach((r) => {
      initialAnchors[r.id] = r.anchor;
    });
    setAnchors(initialAnchors);
  }, [data]);

  useEffect(() => {
    if (pages.length > 0 && !kwPostId) {
      setKwPostId(pages[0].id);
      setKwList(pages[0].pro_keywords || '');
    }
  }, [pages, kwPostId]);

  const handlePageSelect = (pid) => {
    setKwPostId(pid);
    const found = pages.find((p) => p.id === pid);
    setKwList(found?.pro_keywords || '');
  };

  const handleSaveKeywords = async () => {
    if (!kwPostId) return;
    setBusy(true);
    try {
      await saveProKeywords(kwPostId, kwList);
      onNotify('success', 'Target keywords updated for the selected page.');
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Could not save keywords.');
    }
    setBusy(false);
  };

  const handleSaveRules = async () => {
    setBusy(true);
    try {
      await saveProRules({
        ignored_anchors: ignoredAnchors,
        excluded_post_ids: excludedIds,
        excluded_post_types: excludedTypes,
      });
      onNotify('success', 'Suggestion ignore rules and exclusions updated.');
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Could not save ignore rules.');
    }
    setBusy(false);
  };

  const handleClearIgnored = async () => {
    setBusy(true);
    try {
      await clearProIgnoredSuggestions();
      onNotify('success', 'All previously ignored suggestions have been restored.');
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Could not restore suggestions.');
    }
    setBusy(false);
  };

  const handleApplySelected = async () => {
    if (selectedIds.length === 0) return;
    setBusy(true);
    try {
      const res = await applyProSuggestions(selectedIds, anchors);
      setSelectedIds([]);
      onNotify(
        res.inserted > 0 ? 'success' : 'warning',
        res.inserted > 0
          ? `${res.inserted} internal link(s) inserted.${res.skipped > 0 ? ` ${res.skipped} skipped.` : ''} Rescan your site to refresh link data.`
          : 'Nothing was inserted: select at least one suggestion that still applies.'
      );
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Failed to insert links.');
    }
    setBusy(false);
  };

  const handleIgnore = async (ids) => {
    setBusy(true);
    try {
      await ignoreProSuggestions(Array.isArray(ids) ? { ids } : { id: ids });
      if (Array.isArray(ids)) {
        setSelectedIds([]);
      } else {
        setSelectedIds((prev) => prev.filter((item) => item !== ids));
      }
      onNotify('info', 'Suggestion(s) hidden. You can restore ignored suggestions at any time.');
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Failed to ignore suggestion.');
    }
    setBusy(false);
  };

  const handleDraftSentence = async (row) => {
    const rowId = row.id;
    setAiDrafts((prev) => ({ ...prev, [rowId]: { loading: true } }));
    try {
      const res = await draftProAiSentence(row.source_id, row.dest_id, anchors[rowId] || row.anchor);
      setAiDrafts((prev) => ({ ...prev, [rowId]: { loading: false, text: res.sentence || res.text || '' } }));
    } catch (err) {
      setAiDrafts((prev) => ({
        ...prev,
        [rowId]: { loading: false, error: err?.response?.data?.message || 'Could not generate sentence.' },
      }));
    }
  };

  const handleUndo = async () => {
    setBusy(true);
    try {
      const res = await undoProLinks();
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
      await dismissProUndo();
      onNotify('info', 'Pending undo batch discarded.');
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Dismiss failed.');
    }
    setBusy(false);
  };

  const columns = [
    {
      key: 'source_title',
      label: 'Source page',
      sortValue: (r) => r.source_title || '',
      render: (r) => <ProPageCell pageId={r.source_id} title={r.source_title} url={r.source_url} />,
    },
    {
      key: 'anchor',
      label: 'Anchor & destination',
      sortValue: (r) => anchors[r.id] || r.anchor || '',
      render: (r) => (
        <Box sx={{ minWidth: 230 }}>
          <TextField
            size="small"
            fullWidth
            value={anchors[r.id] ?? r.anchor}
            onChange={(e) => setAnchors((prev) => ({ ...prev, [r.id]: e.target.value }))}
            sx={{ mb: 0.75 }}
          />
          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap">
            <Typography variant="caption" sx={{ color: 'var(--muted)' }}>
              &rarr;
            </Typography>
            <Typography
              component="a"
              href={r.dest_url}
              target="_blank"
              rel="noopener noreferrer"
              variant="caption"
              sx={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
            >
              {r.dest_title}
            </Typography>
            {r.match_source === 'keyword' ? (
              <ProBadge label="Target keyword" tone="ok" />
            ) : (
              <ProBadge label="Title / slug" tone="muted" />
            )}
          </Stack>
        </Box>
      ),
    },
    {
      key: 'why',
      label: 'Why this page',
      sortValue: (r) => r.why || '',
      render: (r) => (
        <Typography variant="caption" sx={{ color: 'var(--ink-2)' }}>
          {r.why}
        </Typography>
      ),
    },
    {
      key: 'context',
      label: 'Context & actions',
      sortable: false,
      render: (r) => {
        const draft = aiDrafts[r.id];
        return (
          <Box sx={{ minWidth: 250 }}>
            <Typography variant="caption" sx={{ color: 'var(--ink-2)', display: 'block', mb: 1 }}>
              {r.context}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {data?.ai_ready && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AutoAwesomeIcon />}
                  disabled={draft?.loading}
                  onClick={() => handleDraftSentence(r)}
                >
                  {draft?.loading ? 'Drafting…' : 'Draft sentence (AI)'}
                </Button>
              )}
              <Button
                size="small"
                color="error"
                variant="text"
                disabled={busy}
                onClick={() => handleIgnore(r.id)}
              >
                Ignore
              </Button>
            </Stack>
            {draft?.error && (
              <Alert severity="error" sx={{ mt: 1, py: 0 }}>
                {draft.error}
              </Alert>
            )}
            {draft?.text && (
              <Alert
                severity="info"
                sx={{ mt: 1 }}
                action={
                  <Button
                    size="small"
                    startIcon={<ContentCopyIcon />}
                    onClick={() => {
                      navigator.clipboard?.writeText(draft.text);
                      setCopiedRow(r.id);
                      setTimeout(() => setCopiedRow(''), 2000);
                    }}
                  >
                    {copiedRow === r.id ? 'Copied' : 'Copy'}
                  </Button>
                }
              >
                {draft.text}
              </Alert>
            )}
          </Box>
        );
      },
    },
  ];

  return (
    <Box>
      <ProKpiGrid
        cards={[
          {
            label: 'Suggestions',
            value: (report.total || 0).toLocaleString(),
            hint: 'Available internal link opportunities',
          },
          {
            label: 'Orphan pages covered',
            value: (report.orphans || 0).toLocaleString(),
            tone: 'ok',
            hint: 'Orphan pages receiving link suggestions',
          },
          {
            label: 'Pages that would change',
            value: (report.pages || 0).toLocaleString(),
            hint: 'Source pages where links can be added',
          },
          {
            label: 'Skipped: density high',
            value: (report.skipped_dense || 0).toLocaleString(),
            hint: 'Pages already > 3.0 links / 100 words',
          },
        ]}
      />

      <Typography variant="body2" sx={{ color: 'var(--ink-2)', mb: 2, maxWidth: 880 }}>
        Suggestions prioritize target/focus keywords first, then destination titles and slugs that already appear as plain text on another scanned page.
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 2, mb: 2.5, alignItems: 'start' }}>
        <Accordion variant="outlined" sx={{ bgcolor: 'var(--paper-2)', borderColor: 'var(--rule)' }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Target keywords for destination pages
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={1.5}>
              <FormControl size="small" fullWidth>
                <InputLabel>Destination page</InputLabel>
                <Select
                  label="Destination page"
                  value={kwPostId}
                  onChange={(e) => handlePageSelect(e.target.value)}
                >
                  {pages.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.title} {p.pro_keywords ? `(${p.pro_keywords})` : ''}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                size="small"
                label="Custom target keywords (comma-separated)"
                placeholder="e.g. technical seo audit, internal link strategy"
                value={kwList}
                onChange={(e) => setKwList(e.target.value)}
                fullWidth
              />
              <Box>
                <Button variant="outlined" size="small" disabled={busy} onClick={handleSaveKeywords}>
                  Save target keywords
                </Button>
              </Box>
            </Stack>
          </AccordionDetails>
        </Accordion>

        <Accordion variant="outlined" sx={{ bgcolor: 'var(--paper-2)', borderColor: 'var(--rule)' }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Ignore rules &amp; excluded pages
              {(data?.ignored_count || 0) > 0 ? ` (${data.ignored_count} hidden)` : ''}
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={1.5}>
              <TextField
                size="small"
                label="Ignored anchor phrases (comma-separated)"
                placeholder="e.g. contact us, privacy policy, terms"
                value={ignoredAnchors}
                onChange={(e) => setIgnoredAnchors(e.target.value)}
                fullWidth
              />
              <TextField
                size="small"
                label="Excluded post IDs (comma-separated)"
                placeholder="e.g. 12, 45, 99"
                value={excludedIds}
                onChange={(e) => setExcludedIds(e.target.value)}
                fullWidth
              />
              <TextField
                size="small"
                label="Excluded post type slugs (comma-separated)"
                placeholder="e.g. attachment, product"
                value={excludedTypes}
                onChange={(e) => setExcludedTypes(e.target.value)}
                fullWidth
              />
              <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
                <Button variant="outlined" size="small" disabled={busy} onClick={handleSaveRules}>
                  Save ignore rules
                </Button>
                {(data?.ignored_count || 0) > 0 && (
                  <Button size="small" color="secondary" disabled={busy} onClick={handleClearIgnored}>
                    Restore all ({data.ignored_count})
                  </Button>
                )}
              </Stack>
            </Stack>
          </AccordionDetails>
        </Accordion>
      </Box>

      <ProDataTable
        rows={report.rows || []}
        columns={columns}
        getRowId={(r) => r.id}
        searchPlaceholder="Search suggestions..."
        getSearchText={(r) => `${r.source_title} ${r.dest_title} ${r.anchor} ${r.why}`}
        filterLabel="Match type"
        filterOptions={[
          { value: 'all', label: 'All suggestions' },
          { value: 'keyword', label: 'Target keyword' },
          { value: 'title', label: 'Title / slug' },
        ]}
        filterFn={(r, val) => r.match_source === val}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        bulkActions={
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="contained"
              startIcon={<AddLinkIcon />}
              disabled={busy}
              onClick={handleApplySelected}
            >
              Insert Selected ({selectedIds.length})
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<VisibilityOffOutlinedIcon />}
              disabled={busy}
              onClick={() => handleIgnore(selectedIds)}
            >
              Ignore Selected
            </Button>
          </Stack>
        }
        emptyMessage="No suggestions right now. Add custom Target Keywords above or rescan to refresh."
      />

      <ProUndoPanel
        lastBatch={data?.last_batch}
        onUndo={handleUndo}
        onDismiss={handleDismissUndo}
        busy={busy}
      />
    </Box>
  );
}
