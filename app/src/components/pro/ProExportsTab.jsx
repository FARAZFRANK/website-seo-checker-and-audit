import React, { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import PrintIcon from '@mui/icons-material/Print';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { ProBadge, ProKpiGrid } from './ProShared';
import { saveProBrand } from '../../api';

export default function ProExportsTab({ data, onRefresh, onNotify }) {
  const datasets = data?.datasets || [];
  const summary = data?.executive_summary || {};
  const brand = summary?.brand || {};

  const [agencyName, setAgencyName] = useState(brand.agency_name || '');
  const [clientName, setClientName] = useState(brand.client_name || '');
  const [preparedFor, setPreparedFor] = useState(brand.prepared_for || '');
  const [summaryNote, setSummaryNote] = useState(brand.summary_note || '');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setAgencyName(brand.agency_name || '');
    setClientName(brand.client_name || '');
    setPreparedFor(brand.prepared_for || '');
    setSummaryNote(brand.summary_note || '');
  }, [brand.agency_name, brand.client_name, brand.prepared_for, brand.summary_note]);

  const handleSaveBrand = async () => {
    setBusy(true);
    try {
      await saveProBrand({
        agency_name: agencyName,
        client_name: clientName,
        prepared_for: preparedFor,
        summary_note: summaryNote,
      });
      onNotify('success', 'Executive report branding saved.');
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Could not save branding.');
    }
    setBusy(false);
  };

  return (
    <Box>
      <Paper
        variant="outlined"
        className="fsp-no-print"
        sx={{ p: 2.5, mb: 3, bgcolor: 'var(--paper-2)', borderColor: 'var(--rule)', borderRadius: 1.5 }}
      >
        <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, color: 'var(--ink)', mb: 0.5 }}>
          CSV Report Exports
        </Typography>
        <Typography variant="body2" sx={{ color: 'var(--muted)', mb: 2 }}>
          Download spreadsheets (UTF-8 BOM with spreadsheet formula neutralization) for every Pro &amp; Free audit dataset.
        </Typography>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
          {datasets.map((ds) => (
            <Button
              key={ds.slug}
              component="a"
              href={ds.download_url}
              variant="outlined"
              size="small"
              startIcon={<DownloadIcon />}
            >
              {ds.label} (.csv)
            </Button>
          ))}
        </Box>

        <Accordion variant="outlined" sx={{ bgcolor: 'var(--paper-3)', borderColor: 'var(--rule)', mb: 2 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Customize White-Label Executive Report Branding
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 2, mb: 2 }}>
              <TextField
                size="small"
                label="Agency / Prepared by"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                fullWidth
              />
              <TextField
                size="small"
                label="Client / Website label"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                fullWidth
              />
              <TextField
                size="small"
                label="Prepared for (optional)"
                value={preparedFor}
                onChange={(e) => setPreparedFor(e.target.value)}
                fullWidth
              />
            </Box>
            <TextField
              size="small"
              label="Executive summary note"
              multiline
              rows={3}
              value={summaryNote}
              onChange={(e) => setSummaryNote(e.target.value)}
              fullWidth
              sx={{ mb: 2 }}
            />
            <Button variant="outlined" size="small" disabled={busy} onClick={handleSaveBrand}>
              Save Branding
            </Button>
          </AccordionDetails>
        </Accordion>

        <Button
          variant="contained"
          size="small"
          startIcon={<PrintIcon />}
          onClick={() => window.print()}
        >
          Print / Save Executive Report as PDF
        </Button>
      </Paper>

      <Paper
        variant="outlined"
        sx={{ p: 3, bgcolor: 'var(--paper-2)', borderColor: 'var(--rule)', borderRadius: 1.5 }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2} sx={{ mb: 2 }}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 600, color: 'var(--ink)' }}>
              {brand.agency_name || 'SEO Audit Executive Report'}
            </Typography>
            <Typography variant="body2" sx={{ color: 'var(--muted)' }}>
              Site Health &amp; Internal Linking Audit — {brand.client_name || window.location.host}
            </Typography>
          </Box>
          <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
            {brand.prepared_for && (
              <Typography variant="body2" sx={{ color: 'var(--ink-2)' }}>
                <strong>Prepared for:</strong> {brand.prepared_for}
              </Typography>
            )}
            <Typography variant="body2" sx={{ color: 'var(--ink-2)' }}>
              <strong>Generated:</strong> {summary.generated_at ? new Date(summary.generated_at).toLocaleDateString() : '—'}
            </Typography>
          </Box>
        </Stack>

        {brand.summary_note && (
          <Typography variant="body2" sx={{ color: 'var(--ink-2)', mb: 2.5, p: 1.5, bgcolor: 'var(--paper-3)', borderRadius: 1 }}>
            {brand.summary_note}
          </Typography>
        )}

        <Divider sx={{ mb: 2.5, borderColor: 'var(--rule)' }} />

        <ProKpiGrid
          cards={[
            {
              label: 'Average SEO score',
              value: `${summary.avg_score || 0}%`,
              hint: 'Across all audited pages',
            },
            {
              label: 'Audited pages',
              value: (summary.total_pages || 0).toLocaleString(),
              hint: 'Total scanned & published pages',
            },
            {
              label: 'Critical / Error issues',
              value: (summary.open_critical || 0).toLocaleString(),
              tone: (summary.open_critical || 0) > 0 ? 'danger' : 'ok',
              hint: (summary.open_critical || 0) === 0
                ? 'No critical errors (healthy)'
                : 'High-priority open errors',
            },
            {
              label: 'Warning issues',
              value: (summary.open_warning || 0).toLocaleString(),
              tone: (summary.open_warning || 0) > 0 ? 'warn' : 'ok',
              hint: (summary.open_warning || 0) === 0
                ? 'No open warnings (healthy)'
                : 'Medium-priority open warnings',
            },
            {
              label: 'Orphan pages',
              value: (summary.orphans || 0).toLocaleString(),
              tone: (summary.orphans || 0) > 0 ? 'warn' : 'ok',
              hint: (summary.orphans || 0) === 0
                ? 'No orphan pages (healthy)'
                : 'Pages with 0 inbound links',
            },
            {
              label: 'Reachable coverage',
              value: `${summary.coverage_pct || 0}%`,
              hint: 'Via content or navigation menus',
            },
            {
              label: 'Deep (4+) / Unreachable',
              value: ((summary.deep_pages || 0) + (summary.unreachable || 0)).toLocaleString(),
              tone: ((summary.deep_pages || 0) + (summary.unreachable || 0)) > 0 ? 'warn' : 'ok',
              hint: ((summary.deep_pages || 0) + (summary.unreachable || 0)) === 0
                ? 'All pages ≤ 3 clicks (healthy)'
                : 'Pages needing shallower links',
            },
            {
              label: 'Duplicate / Thin / Broken',
              value: ((summary.dup_groups || 0) + (summary.thin_pages || 0) + (summary.broken_links || 0)).toLocaleString(),
              tone: ((summary.dup_groups || 0) + (summary.thin_pages || 0) + (summary.broken_links || 0)) > 0 ? 'warn' : 'ok',
              hint: ((summary.dup_groups || 0) + (summary.thin_pages || 0) + (summary.broken_links || 0)) === 0
                ? 'No content/link issues (healthy)'
                : 'Combined duplicate, thin & broken items',
            },
          ]}
        />

        <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
          Priority Open Audit Issues (Top 15)
        </Typography>
        {(summary.top_issues || []).length === 0 ? (
          <Typography variant="body2" sx={{ color: 'var(--muted)', mb: 3 }}>
            No open audit issues found.
          </Typography>
        ) : (
          <TableContainer sx={{ mb: 3, border: '1px solid var(--rule)', borderRadius: 1 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'var(--paper-3)' }}>
                  <TableCell sx={{ fontWeight: 600 }}>Page</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Severity</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Issue type</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Details</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {summary.top_issues.map((iss, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{iss.title}</Typography>
                      <Typography variant="caption" sx={{ color: 'var(--muted)', wordBreak: 'break-all' }}>{iss.url}</Typography>
                    </TableCell>
                    <TableCell>
                      <ProBadge
                        label={iss.severity}
                        tone={iss.severity === 'Error' ? 'danger' : iss.severity === 'Warning' ? 'warn' : 'muted'}
                      />
                    </TableCell>
                    <TableCell>{iss.type}</TableCell>
                    <TableCell>{iss.details}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {(summary.orphan_list || []).length > 0 && (
          <>
            <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1, color: 'var(--ink)' }}>
              Top Orphan Pages Needing Internal Links
            </Typography>
            <TableContainer sx={{ border: '1px solid var(--rule)', borderRadius: 1 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'var(--paper-3)' }}>
                    <TableCell sx={{ fontWeight: 600 }}>Page</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>URL</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>SEO Score</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {summary.orphan_list.map((op, i) => (
                    <TableRow key={i}>
                      <TableCell><strong>{op.title}</strong></TableCell>
                      <TableCell>{op.url}</TableCell>
                      <TableCell align="right">{op.seo_score}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Paper>
    </Box>
  );
}
