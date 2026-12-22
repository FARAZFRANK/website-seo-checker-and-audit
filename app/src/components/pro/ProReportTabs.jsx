import React, { useState } from 'react';
import { Alert, Box, Button, LinearProgress, Stack, Tooltip, Typography } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ProDataTable from './ProDataTable';
import { formatProDate, ProBadge, ProCsvButton, ProKpiGrid, ProPageCell } from './ProShared';
import { runProAiMagicFix } from '../../api';

export function OrphansTab({ data, exportUrl }) {
  const total = data?.total || 0;
  const orphans = data?.orphans || 0;
  const share = total > 0 ? ((orphans / total) * 100).toFixed(1) : '0';

  const columns = [
    {
      key: 'title',
      label: 'Page',
      sortValue: (r) => r.title || '',
      render: (r) => <ProPageCell pageId={r.page_id} title={r.title} showUrl={false} />,
    },
    {
      key: 'url',
      label: 'URL',
      sortValue: (r) => r.url || '',
      render: (r) => (
        <Tooltip title={r.url} placement="top-start">
          <Typography
            component="a"
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            variant="body2"
            sx={{
              color: 'var(--primary)',
              display: 'block',
              maxWidth: 300,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            {r.url}
          </Typography>
        </Tooltip>
      ),
    },
    {
      key: 'seo_score',
      label: 'Score',
      align: 'center',
      sortValue: (r) => Number(r.seo_score ?? 0),
      render: (r) => (
        <ProBadge
          solid
          label={`${r.seo_score ?? 0}%`}
          tone={r.seo_score >= 90 ? 'ok' : r.seo_score >= 70 ? 'warn' : 'danger'}
        />
      ),
    },
    {
      key: 'last_scanned_at',
      label: 'Date',
      align: 'center',
      sortValue: (r) => r.last_scanned_at || '',
      render: (r) => (
        <Typography variant="body2" sx={{ whiteSpace: 'nowrap', color: 'var(--text)' }}>
          {formatProDate(r.last_scanned_at)}
        </Typography>
      ),
    },
  ];

  return (
    <Box>
      <ProKpiGrid
        cards={[
          {
            label: 'Audited pages',
            value: total.toLocaleString(),
            hint: 'Total scanned & published pages',
          },
          {
            label: 'Orphan pages',
            value: orphans.toLocaleString(),
            tone: orphans > 0 ? 'warn' : 'ok',
            hint: orphans === 0
              ? 'No orphan pages found (healthy)'
              : '0 inbound links & not in menus',
          },
          {
            label: 'Orphan share',
            value: `${share}%`,
            hint: 'Share of pages without internal links',
          },
          {
            label: 'In a menu only',
            value: (data?.menu_pages || 0).toLocaleString(),
            hint: 'Linked via nav menu, not body copy',
          },
        ]}
      />
      <Typography variant="body2" sx={{ color: 'var(--ink-2)', mb: 2, maxWidth: 860 }}>
        An orphan page has no internal link from any other scanned page and is not in a navigation menu, so visitors can only reach it through the sitemap or an external link.
      </Typography>
      <ProDataTable
        rows={data?.pages || []}
        columns={columns}
        getRowId={(r) => r.page_id}
        searchPlaceholder="Search orphan pages..."
        getSearchText={(r) => `${r.title} ${r.url}`}
        filterLabel="Score"
        filterOptions={[
          { value: 'all', label: 'All scores' },
          { value: 'low', label: 'Needs work (< 50)' },
          { value: 'mid', label: 'Fair (50–79)' },
          { value: 'high', label: 'Good (80+)' },
        ]}
        filterFn={(r, val) => {
          const s = Number(r.seo_score ?? 0);
          if (val === 'low') return s < 50;
          if (val === 'mid') return s >= 50 && s < 80;
          if (val === 'high') return s >= 80;
          return true;
        }}
        toolbarExtra={<ProCsvButton downloadUrl={exportUrl} />}
        emptyMessage="No orphan pages found."
      />
    </Box>
  );
}

export function CoverageTab({ data, exportUrl }) {
  const rows = data?.rows || [];
  const broken = rows.reduce((acc, r) => acc + Number(r.broken || 0), 0);
  const unchecked = rows.reduce((acc, r) => acc + Number(r.unchecked || 0), 0);

  const columns = [
    {
      key: 'title',
      label: 'Page',
      sortValue: (r) => r.title || '',
      render: (r) => <ProPageCell pageId={r.page_id} title={r.title} url={r.url} />,
    },
    {
      key: 'inbound',
      label: 'Inbound links',
      align: 'right',
      sortValue: (r) => Number(r.inbound || 0),
      render: (r) =>
        Number(r.inbound) === 0 ? (
          <ProBadge label="0 (None)" tone="danger" />
        ) : (
          Number(r.inbound).toLocaleString()
        ),
    },
    {
      key: 'inbound_from',
      label: 'Inbound pages',
      align: 'right',
      sortValue: (r) => Number(r.inbound_from || 0),
    },
    {
      key: 'out_internal',
      label: 'Outbound internal',
      align: 'right',
      sortValue: (r) => Number(r.out_internal || 0),
    },
    {
      key: 'out_external',
      label: 'Outbound external',
      align: 'right',
      sortValue: (r) => Number(r.out_external || 0),
    },
    {
      key: 'broken',
      label: 'Broken',
      align: 'right',
      sortValue: (r) => Number(r.broken || 0),
      render: (r) =>
        Number(r.broken) > 0 ? <ProBadge label={String(r.broken)} tone="danger" /> : '0',
    },
    {
      key: 'unchecked',
      label: 'Not checked',
      align: 'right',
      sortValue: (r) => Number(r.unchecked || 0),
    },
  ];

  return (
    <Box>
      <ProKpiGrid
        cards={[
          {
            label: 'Audited pages',
            value: (data?.total || 0).toLocaleString(),
            hint: 'Total scanned & published pages',
          },
          {
            label: 'Content coverage',
            value: `${data?.coverage || 0}%`,
            hint: 'Linked from another page body',
          },
          {
            label: 'Reachable (content/menu)',
            value: `${data?.nav_coverage || 0}%`,
            tone: 'ok',
            hint: 'Includes homepage & nav menus',
          },
          {
            label: 'No outbound link',
            value: (data?.no_outbound || 0).toLocaleString(),
            tone: (data?.no_outbound || 0) > 0 ? 'warn' : 'ok',
            hint: (data?.no_outbound || 0) === 0
              ? 'All pages link out (healthy)'
              : 'Pages with 0 outbound internal links',
          },
          {
            label: 'Broken links',
            value: broken.toLocaleString(),
            tone: broken > 0 ? 'danger' : 'ok',
            hint: broken === 0
              ? 'No broken links detected (healthy)'
              : 'Links returning HTTP 400+',
          },
          {
            label: 'Links not checked',
            value: unchecked.toLocaleString(),
            hint: unchecked === 0
              ? 'All links verified'
              : 'Skipped or probe incomplete',
          },
        ]}
      />
      <Typography variant="body2" sx={{ color: 'var(--ink-2)', mb: 2, maxWidth: 880 }}>
        Content coverage is the share of audited pages receiving at least one internal link from another scanned page. &ldquo;Reachable&rdquo; also includes the front page and navigation menu items.
      </Typography>
      <ProDataTable
        rows={rows}
        columns={columns}
        getRowId={(r) => r.page_id}
        searchPlaceholder="Search coverage by page or URL..."
        getSearchText={(r) => `${r.title} ${r.url}`}
        filterLabel="Status"
        filterOptions={[
          { value: 'all', label: 'All pages' },
          { value: 'zero_inbound', label: 'Zero inbound (0)' },
          { value: 'zero_outbound', label: 'No outbound internal' },
          { value: 'has_broken', label: 'Has broken links' },
        ]}
        filterFn={(r, val) => {
          if (val === 'zero_inbound') return Number(r.inbound) === 0;
          if (val === 'zero_outbound') return Number(r.out_internal) === 0;
          if (val === 'has_broken') return Number(r.broken) > 0;
          return true;
        }}
        toolbarExtra={<ProCsvButton downloadUrl={exportUrl} />}
      />
    </Box>
  );
}

export function AnchorsTab({ data, exportUrl }) {
  const genericCols = [
    { key: 'anchor', label: 'Anchor text', render: (r) => <code>{r.anchor}</code> },
    { key: 'count', label: 'Links', align: 'right', sortValue: (r) => Number(r.count || 0) },
  ];
  const ambiguousCols = [
    { key: 'anchor', label: 'Anchor text', render: (r) => <code>{r.anchor}</code> },
    { key: 'targets', label: 'Destinations', align: 'right', sortValue: (r) => Number(r.targets || 0) },
    { key: 'count', label: 'Links', align: 'right', sortValue: (r) => Number(r.count || 0) },
  ];

  return (
    <Box>
      <ProKpiGrid
        cards={[
          {
            label: 'Internal links',
            value: (data?.total || 0).toLocaleString(),
            hint: 'Total internal links analyzed',
          },
          {
            label: 'Empty anchors',
            value: (data?.empty || 0).toLocaleString(),
            tone: (data?.empty || 0) > 0 ? 'warn' : 'ok',
            hint: (data?.empty || 0) === 0
              ? 'No empty anchors (healthy)'
              : 'Image-only or blank anchor links',
          },
          {
            label: 'Generic anchors',
            value: (data?.generic_total || 0).toLocaleString(),
            tone: (data?.generic_total || 0) > 0 ? 'warn' : 'ok',
            hint: (data?.generic_total || 0) === 0
              ? 'No generic anchors (healthy)'
              : 'Vague text like "click here"',
          },
          {
            label: 'Ambiguous anchors',
            value: (data?.ambiguous_total || 0).toLocaleString(),
            tone: (data?.ambiguous_total || 0) > 0 ? 'warn' : 'ok',
            hint: (data?.ambiguous_total || 0) === 0
              ? 'No ambiguous anchors (healthy)'
              : 'Same phrase pointing to multiple URLs',
          },
          {
            label: 'Over-long anchors',
            value: (data?.long_total || 0).toLocaleString(),
            tone: (data?.long_total || 0) > 0 ? 'warn' : 'ok',
            hint: (data?.long_total || 0) === 0
              ? 'No over-long anchors (healthy)'
              : 'Anchors longer than 60 chars',
          },
        ]}
      />
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5} sx={{ mb: 2 }}>
        <Typography variant="body2" sx={{ color: 'var(--ink-2)', maxWidth: 780 }}>
          Empty anchors usually come from image-only links; generic ones like &ldquo;click here&rdquo; say nothing; ambiguous anchors point to several different pages.
        </Typography>
        <ProCsvButton downloadUrl={exportUrl} />
      </Stack>

      {(data?.empty || 0) > 0 && (
        <Alert severity="warning" sx={{ mb: 2.5 }}>
          {data.empty} internal link(s) across {data.empty_targets || 0} destination page(s) have no anchor text. Give image-only links a descriptive alt attribute.
        </Alert>
      )}

      <Stack spacing={3}>
        <Box>
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
            Generic anchor text
          </Typography>
          <ProDataTable
            rows={data?.generic || []}
            columns={genericCols}
            getRowId={(r, i) => `gen-${i}-${r.anchor}`}
            searchPlaceholder="Search generic anchors..."
            emptyMessage="No generic anchors found."
            initialRowsPerPage={10}
          />
        </Box>

        <Box>
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
            Anchors used for more than one destination
          </Typography>
          <ProDataTable
            rows={data?.ambiguous || []}
            columns={ambiguousCols}
            getRowId={(r, i) => `amb-${i}-${r.anchor}`}
            searchPlaceholder="Search ambiguous anchors..."
            emptyMessage="No ambiguous anchors found."
            initialRowsPerPage={10}
          />
        </Box>

        <Box>
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
            Anchors longer than 60 characters
          </Typography>
          <ProDataTable
            rows={data?.long || []}
            columns={genericCols}
            getRowId={(r, i) => `lng-${i}-${r.anchor}`}
            searchPlaceholder="Search long anchors..."
            emptyMessage="No over-long anchors found."
            initialRowsPerPage={10}
          />
        </Box>
      </Stack>
    </Box>
  );
}

export function DensityTab({ data, exportUrl }) {
  const columns = [
    {
      key: 'title',
      label: 'Page',
      sortValue: (r) => r.title || '',
      render: (r) => <ProPageCell pageId={r.page_id} title={r.title} url={r.url} />,
    },
    { key: 'words', label: 'Words', align: 'right', sortValue: (r) => Number(r.words || 0) },
    { key: 'internal', label: 'Internal links', align: 'right', sortValue: (r) => Number(r.internal || 0) },
    { key: 'external', label: 'External links', align: 'right', sortValue: (r) => Number(r.external || 0) },
    {
      key: 'density',
      label: 'Density',
      align: 'right',
      sortValue: (r) => (r.density === null || r.density === undefined ? -1 : Number(r.density)),
      render: (r) => (r.density === null || r.density === undefined ? '—' : String(r.density)),
    },
    {
      key: 'flag',
      label: 'Status',
      sortValue: (r) => r.flag || '',
      render: (r) => {
        if (r.flag === 'none') return <ProBadge label="No internal links" tone="warn" />;
        if (r.flag === 'high') return <ProBadge label="High" tone="danger" />;
        if (r.flag === 'runtime_only') return <ProBadge label="Runtime links only" tone="muted" />;
        return '—';
      },
    },
  ];

  return (
    <Box>
      <ProKpiGrid
        cards={[
          {
            label: 'Average density',
            value: `${data?.average || 0} / 100 words`,
            hint: `Across ${(data?.measured || 0).toLocaleString()} measured pages`,
          },
          {
            label: 'High density pages',
            value: (data?.high || 0).toLocaleString(),
            tone: (data?.high || 0) > 0 ? 'danger' : 'ok',
            hint: (data?.high || 0) === 0
              ? 'All pages ≤ 3.0 / 100 words (healthy)'
              : 'Pages exceeding 3.0 links / 100 words',
          },
          {
            label: 'No internal links',
            value: (data?.no_links || 0).toLocaleString(),
            tone: (data?.no_links || 0) > 0 ? 'warn' : 'ok',
            hint: (data?.no_links || 0) === 0
              ? 'Every page has 1+ internal links'
              : 'Pages with 0 outbound internal links',
          },
          {
            label: 'Pages measured',
            value: (data?.measured || 0).toLocaleString(),
            hint: 'Total audited pages with prose',
          },
        ]}
      />
      <Typography variant="body2" sx={{ color: 'var(--ink-2)', mb: 2, maxWidth: 860 }}>
        Density measures internal links per 100 words of saved post content. Pages above 3 links per 100 words are flagged as High.
      </Typography>
      <ProDataTable
        rows={data?.rows || []}
        columns={columns}
        getRowId={(r) => r.page_id}
        searchPlaceholder="Search pages..."
        getSearchText={(r) => `${r.title} ${r.url}`}
        filterLabel="Status"
        filterOptions={[
          { value: 'all', label: 'All statuses' },
          { value: 'high', label: 'High density' },
          { value: 'none', label: 'No internal links' },
          { value: 'runtime_only', label: 'Runtime links only' },
        ]}
        filterFn={(r, val) => r.flag === val}
        toolbarExtra={<ProCsvButton downloadUrl={exportUrl} />}
      />
    </Box>
  );
}

export function DepthTab({ data, exportUrl }) {
  const dc = data?.depth_counts || { d0: 0, d1: 0, d2_3: 0, d4_plus: 0, unreachable: 0 };

  const clusterCols = [
    { key: 'name', label: 'Cluster / Section', render: (r) => <strong>{r.name}</strong> },
    { key: 'total', label: 'Pages', align: 'right', sortValue: (r) => Number(r.total || 0) },
    { key: 'shallow', label: 'Shallow (0–1)', align: 'right', sortValue: (r) => Number(r.shallow || 0) },
    { key: 'medium', label: 'Depth 2–3', align: 'right', sortValue: (r) => Number(r.medium || 0) },
    { key: 'deep', label: 'Deep (4+)', align: 'right', sortValue: (r) => Number(r.deep || 0) },
    { key: 'unreachable', label: 'Unreachable', align: 'right', sortValue: (r) => Number(r.unreachable || 0) },
    {
      key: 'avg_depth',
      label: 'Avg depth',
      align: 'right',
      sortValue: (r) => (r.avg_depth === null ? 999 : Number(r.avg_depth)),
      render: (r) => (r.avg_depth === null ? '—' : String(r.avg_depth)),
    },
    {
      key: 'reachable_pct',
      label: 'Reachable',
      sortValue: (r) => Number(r.reachable_pct || 0),
      render: (r) => (
        <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 110 }}>
          <LinearProgress
            variant="determinate"
            value={Number(r.reachable_pct || 0)}
            sx={{ flex: 1, height: 6, borderRadius: 3 }}
          />
          <Typography variant="caption" sx={{ fontWeight: 600 }}>
            {r.reachable_pct}%
          </Typography>
        </Stack>
      ),
    },
  ];

  const hubCols = [
    {
      key: 'title',
      label: 'Page',
      sortValue: (r) => r.title || '',
      render: (r) => <ProPageCell pageId={r.page_id} title={r.title} url={r.url} />,
    },
    {
      key: 'depth',
      label: 'Depth',
      align: 'right',
      sortValue: (r) => (r.depth === null ? 999 : Number(r.depth)),
      render: (r) => (r.depth === null ? 'Unreachable' : String(r.depth)),
    },
    { key: 'inbound_pages', label: 'Inbound pages', align: 'right', sortValue: (r) => Number(r.inbound_pages || 0) },
    { key: 'out_internal', label: 'Outbound internal', align: 'right', sortValue: (r) => Number(r.out_internal || 0) },
    { key: 'cluster', label: 'Cluster', sortValue: (r) => r.cluster || '' },
  ];

  const pageCols = [
    ...hubCols.slice(0, 1),
    {
      key: 'depth',
      label: 'Depth',
      align: 'right',
      sortValue: (r) => (r.depth === null ? 999 : Number(r.depth)),
      render: (r) => (r.depth === null ? '—' : String(r.depth)),
    },
    ...hubCols.slice(2),
    {
      key: 'bucket',
      label: 'Status',
      sortValue: (r) => r.bucket || '',
      render: (r) => (
        <Stack direction="row" spacing={0.5} flexWrap="wrap">
          {r.bucket === 'unreachable' ? (
            <ProBadge label="Unreachable" tone="danger" />
          ) : r.bucket === 'd4_plus' ? (
            <ProBadge label="Deep (4+)" tone="warn" />
          ) : (
            <ProBadge label="Reachable" tone="ok" />
          )}
          {r.is_dead_end && <ProBadge label="Dead end" tone="warn" />}
        </Stack>
      ),
    },
  ];

  return (
    <Box>
      <ProKpiGrid
        cards={[
          {
            label: 'Audited pages',
            value: (data?.total || 0).toLocaleString(),
            hint: 'Total pages in link graph',
          },
          {
            label: 'Shallow (Depth 0–1)',
            value: (dc.d0 + dc.d1).toLocaleString(),
            tone: 'ok',
            hint: 'Homepage & top-level menu pages',
          },
          {
            label: 'Healthy (Depth 2–3)',
            value: dc.d2_3.toLocaleString(),
            hint: 'Within ideal 3-click crawl depth',
          },
          {
            label: 'Deep (Depth 4+)',
            value: dc.d4_plus.toLocaleString(),
            tone: dc.d4_plus > 0 ? 'warn' : 'ok',
            hint: dc.d4_plus === 0
              ? 'No deep pages (healthy)'
              : '4+ clicks from homepage',
          },
          {
            label: 'Unreachable',
            value: dc.unreachable.toLocaleString(),
            tone: dc.unreachable > 0 ? 'danger' : 'ok',
            hint: dc.unreachable === 0
              ? 'All pages reachable (healthy)'
              : 'No path from homepage or menus',
          },
          {
            label: 'Dead ends (0 out)',
            value: (data?.dead_ends || 0).toLocaleString(),
            tone: (data?.dead_ends || 0) > 0 ? 'warn' : 'ok',
            hint: (data?.dead_ends || 0) === 0
              ? 'No dead-end pages (healthy)'
              : 'Pages with 0 outbound internal links',
          },
        ]}
      />
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5} sx={{ mb: 2 }}>
        <Typography variant="body2" sx={{ color: 'var(--ink-2)', maxWidth: 820 }}>
          Click depth measures the shortest internal link path from your homepage (Depth 0) or main menus (Depth 1).
        </Typography>
        <ProCsvButton downloadUrl={exportUrl} />
      </Stack>

      <Stack spacing={3}>
        {(data?.clusters || []).length > 0 && (
          <Box>
            <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
              Topic clusters &amp; site sections
            </Typography>
            <ProDataTable
              rows={data.clusters}
              columns={clusterCols}
              getRowId={(r, i) => `cl-${i}-${r.name}`}
              searchPlaceholder="Search clusters..."
              initialRowsPerPage={10}
            />
          </Box>
        )}

        {(data?.hubs || []).length > 0 && (
          <Box>
            <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
              Top internal link hubs
            </Typography>
            <ProDataTable
              rows={data.hubs}
              columns={hubCols}
              getRowId={(r) => `hub-${r.page_id}`}
              searchPlaceholder="Search hubs..."
              getSearchText={(r) => `${r.title} ${r.url} ${r.cluster}`}
              initialRowsPerPage={10}
            />
          </Box>
        )}

        <Box>
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
            All pages by click depth
          </Typography>
          <ProDataTable
            rows={data?.rows || []}
            columns={pageCols}
            getRowId={(r) => r.page_id}
            searchPlaceholder="Search all pages..."
            getSearchText={(r) => `${r.title} ${r.url} ${r.cluster}`}
            filterLabel="Depth status"
            filterOptions={[
              { value: 'all', label: 'All pages' },
              { value: 'unreachable', label: 'Unreachable' },
              { value: 'd4_plus', label: 'Deep (4+)' },
              { value: 'dead_end', label: 'Dead ends' },
            ]}
            filterFn={(r, val) => (val === 'dead_end' ? Boolean(r.is_dead_end) : r.bucket === val)}
          />
        </Box>
      </Stack>
    </Box>
  );
}

export function DuplicatesTab({ data, exportUrl, onNotify }) {
  const [fixingKey, setFixingKey] = useState('');

  const handleMagicFix = async (pageId, field, key) => {
    setFixingKey(key);
    try {
      const res = await runProAiMagicFix(pageId, field);
      const updated = [];
      if (res?.saved?.title) updated.push(`Title: "${res.saved.title}"`);
      if (res?.saved?.description) updated.push(`Description updated`);
      if (onNotify) {
        onNotify('success', `AI Magic Fix saved for post #${pageId}. ${updated.join(' | ')} Rescan to refresh duplicate report.`);
      }
    } catch (err) {
      if (onNotify) {
        onNotify('error', err?.response?.data?.message || 'AI Magic Fix failed. Check your AI Engine settings.');
      }
    }
    setFixingKey('');
  };

  const makeGroupCols = (valueLabel, fixField = 'both') => [
    {
      key: 'value',
      label: valueLabel,
      sortValue: (r) => r.value || '',
      render: (r) => <code style={{ wordBreak: 'break-word' }}>{r.value}</code>,
    },
    { key: 'count', label: 'Count', align: 'right', sortValue: (r) => Number(r.count || 0) },
    {
      key: 'pages',
      label: 'Competing pages',
      sortable: false,
      render: (r) => (
        <Stack spacing={0.75}>
          {(r.pages || []).map((p) => {
            const btnKey = `${fixField}-${p.page_id}`;
            return (
              <Stack key={p.page_id} direction="row" spacing={1} alignItems="center" justifyContent="space-between" flexWrap="wrap">
                <ProPageCell pageId={p.page_id} title={p.title} url={p.url} />
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AutoAwesomeIcon sx={{ fontSize: '0.85rem !important' }} />}
                  disabled={fixingKey === btnKey}
                  onClick={() => handleMagicFix(p.page_id, fixField, btnKey)}
                  sx={{ minHeight: 28, fontSize: '0.75rem', whiteSpace: 'nowrap' }}
                >
                  {fixingKey === btnKey ? 'Fixing…' : 'AI Fix'}
                </Button>
              </Stack>
            );
          })}
        </Stack>
      ),
    },
  ];

  const thinCols = [
    {
      key: 'title',
      label: 'Page',
      sortValue: (r) => r.title || '',
      render: (r) => <ProPageCell pageId={r.page_id} title={r.title} url={r.url} />,
    },
    { key: 'post_type', label: 'Post type', sortValue: (r) => r.post_type || '' },
    { key: 'words', label: 'Words', align: 'right', sortValue: (r) => Number(r.words || 0) },
    { key: 'status', label: 'Status', sortable: false, render: () => <ProBadge label="Thin content" tone="warn" /> },
  ];

  return (
    <Box>
      <ProKpiGrid
        cards={[
          {
            label: 'Audited pages',
            value: (data?.total || 0).toLocaleString(),
            hint: 'Total scanned & published pages',
          },
          {
            label: 'Duplicate title groups',
            value: (data?.duplicate_title || 0).toLocaleString(),
            tone: (data?.duplicate_title || 0) > 0 ? 'warn' : 'ok',
            hint: (data?.duplicate_title || 0) === 0
              ? 'All titles unique (healthy)'
              : 'Groups sharing identical titles',
          },
          {
            label: 'Duplicate desc groups',
            value: (data?.duplicate_desc || 0).toLocaleString(),
            tone: (data?.duplicate_desc || 0) > 0 ? 'warn' : 'ok',
            hint: (data?.duplicate_desc || 0) === 0
              ? 'All descriptions unique (healthy)'
              : 'Groups sharing meta descriptions',
          },
          {
            label: 'Competing keywords',
            value: (data?.cannibalized_kw || 0).toLocaleString(),
            tone: (data?.cannibalized_kw || 0) > 0 ? 'danger' : 'ok',
            hint: (data?.cannibalized_kw || 0) === 0
              ? 'No cannibalization (healthy)'
              : 'Keywords targeted by multiple pages',
          },
          {
            label: 'Thin pages (<300 words)',
            value: (data?.thin_count || 0).toLocaleString(),
            tone: (data?.thin_count || 0) > 0 ? 'warn' : 'ok',
            hint: (data?.thin_count || 0) === 0
              ? 'No thin pages (healthy)'
              : 'Pages below 300 words',
          },
        ]}
      />
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5} sx={{ mb: 2 }}>
        <Typography variant="body2" sx={{ color: 'var(--ink-2)', maxWidth: 820 }}>
          Identical titles, meta descriptions, and shared focus keywords split rankings across your own pages (cannibalization).
        </Typography>
        <ProCsvButton downloadUrl={exportUrl} />
      </Stack>

      <Stack spacing={3}>
        <Box>
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
            Duplicate SEO / post titles
          </Typography>
          <ProDataTable
            rows={data?.title_groups || []}
            columns={makeGroupCols('Shared title', 'title')}
            getRowId={(r, i) => `dt-${i}`}
            searchPlaceholder="Search duplicate titles..."
            getSearchText={(r) => `${r.value} ${(r.pages || []).map((p) => p.title).join(' ')}`}
            emptyMessage="No duplicate titles found across audited pages."
            initialRowsPerPage={10}
          />
        </Box>

        <Box>
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
            Duplicate meta descriptions
          </Typography>
          <ProDataTable
            rows={data?.desc_groups || []}
            columns={makeGroupCols('Shared meta description', 'description')}
            getRowId={(r, i) => `dd-${i}`}
            searchPlaceholder="Search duplicate descriptions..."
            getSearchText={(r) => `${r.value} ${(r.pages || []).map((p) => p.title).join(' ')}`}
            emptyMessage="No duplicate meta descriptions found across audited pages."
            initialRowsPerPage={10}
          />
        </Box>

        <Box>
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
            Keyword cannibalization
          </Typography>
          <ProDataTable
            rows={data?.keyword_groups || []}
            columns={makeGroupCols('Target / focus keyword', 'both')}
            getRowId={(r, i) => `kw-${i}`}
            searchPlaceholder="Search competing keywords..."
            getSearchText={(r) => `${r.value} ${(r.pages || []).map((p) => p.title).join(' ')}`}
            emptyMessage="No keyword cannibalization detected across audited pages."
            initialRowsPerPage={10}
          />
        </Box>

        <Box>
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
            Thin content pages (&lt; 300 words)
          </Typography>
          <ProDataTable
            rows={data?.thin_pages || []}
            columns={thinCols}
            getRowId={(r) => r.page_id}
            searchPlaceholder="Search thin pages..."
            getSearchText={(r) => `${r.title} ${r.url} ${r.post_type}`}
            emptyMessage="No thin content pages found."
          />
        </Box>
      </Stack>
    </Box>
  );
}
