import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  FormGroup,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import { ProBadge, ProKpiGrid, formatProDate } from './ProShared';
import {
  pingProIndexNow,
  runProMigration,
  saveProIndexNowSettings,
  saveProLlmsSettings,
  saveProRobotsSettings,
} from '../../api';

export default function ProToolsTab({ data, onRefresh, onNotify }) {
  const llmsData = data?.llms || {};
  const robotsData = data?.robots || {};
  const indexNowData = data?.indexnow || {};
  const postTypes = data?.post_types || [];
  const migratorSources = data?.migrator_sources || [];

  // 1. llms.txt state
  const [llmsEnabled, setLlmsEnabled] = useState(Boolean(llmsData.enabled));
  const [llmsTitle, setLlmsTitle] = useState(llmsData.site_title || '');
  const [llmsSummary, setLlmsSummary] = useState(llmsData.summary || '');
  const [llmsNotes, setLlmsNotes] = useState(llmsData.custom_notes || '');
  const [llmsPostTypes, setLlmsPostTypes] = useState(llmsData.post_types || ['page', 'post']);
  const [llmsIncludeCats, setLlmsIncludeCats] = useState(Boolean(llmsData.include_categories ?? true));
  const [llmsMaxItems, setLlmsMaxItems] = useState(llmsData.max_items || 50);
  const [llmsPreview, setLlmsPreview] = useState(data?.llms_preview || '');

  // 2. robots.txt state
  const [robotsEnabled, setRobotsEnabled] = useState(Boolean(robotsData.enabled));
  const [robotsContent, setRobotsContent] = useState(robotsData.content || '');
  const [robotsEffective, setRobotsEffective] = useState(data?.robots_effective || '');

  // 3. IndexNow state
  const [inEnabled, setInEnabled] = useState(Boolean(indexNowData.enabled));
  const [inAutoPing, setInAutoPing] = useState(Boolean(indexNowData.auto_ping ?? true));
  const [inKey, setInKey] = useState(indexNowData.api_key || '');
  const [inEndpoint, setInEndpoint] = useState(indexNowData.endpoint || 'https://api.indexnow.org/indexnow');
  const [inKeyUrl, setInKeyUrl] = useState(data?.indexnow_key_url || '');
  const [inLog, setInLog] = useState(data?.indexnow_log || []);
  const [manualUrl, setManualUrl] = useState('');

  // 4. Migrator state
  const [overwriteMeta, setOverwriteMeta] = useState(false);
  const [sources, setSources] = useState(migratorSources);

  const [busy, setBusy] = useState('');

  useEffect(() => {
    setLlmsEnabled(Boolean(llmsData.enabled));
    setLlmsTitle(llmsData.site_title || '');
    setLlmsSummary(llmsData.summary || '');
    setLlmsNotes(llmsData.custom_notes || '');
    setLlmsPostTypes(llmsData.post_types || ['page', 'post']);
    setLlmsIncludeCats(Boolean(llmsData.include_categories ?? true));
    setLlmsMaxItems(llmsData.max_items || 50);
    setLlmsPreview(data?.llms_preview || '');

    setRobotsEnabled(Boolean(robotsData.enabled));
    setRobotsContent(robotsData.content || '');
    setRobotsEffective(data?.robots_effective || '');

    setInEnabled(Boolean(indexNowData.enabled));
    setInAutoPing(Boolean(indexNowData.auto_ping ?? true));
    setInKey(indexNowData.api_key || '');
    setInEndpoint(indexNowData.endpoint || 'https://api.indexnow.org/indexnow');
    setInKeyUrl(data?.indexnow_key_url || '');
    setInLog(data?.indexnow_log || []);

    setSources(migratorSources);
  }, [data]);

  const togglePostType = (name) => {
    setLlmsPostTypes((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleSaveLlms = async () => {
    setBusy('llms');
    try {
      const res = await saveProLlmsSettings({
        enabled: llmsEnabled,
        site_title: llmsTitle,
        summary: llmsSummary,
        custom_notes: llmsNotes,
        post_types: llmsPostTypes,
        include_categories: llmsIncludeCats,
        max_items: Number(llmsMaxItems) || 50,
      });
      setLlmsPreview(res.llms_preview || '');
      onNotify('success', 'llms.txt settings saved.');
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Could not save llms.txt settings.');
    }
    setBusy('');
  };

  const handleSaveRobots = async () => {
    setBusy('robots');
    try {
      const res = await saveProRobotsSettings({
        enabled: robotsEnabled,
        content: robotsContent,
      });
      setRobotsEffective(res.robots_effective || '');
      onNotify('success', 'robots.txt settings saved.');
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Could not save robots.txt settings.');
    }
    setBusy('');
  };

  const handleSaveIndexNow = async (regenerate_key = false) => {
    setBusy('indexnow');
    try {
      const res = await saveProIndexNowSettings({
        enabled: inEnabled,
        auto_ping: inAutoPing,
        api_key: inKey,
        endpoint: inEndpoint,
        regenerate_key,
      });
      setInKey(res.indexnow?.api_key || inKey);
      setInKeyUrl(res.indexnow_key_url || inKeyUrl);
      onNotify('success', regenerate_key ? 'New IndexNow API key generated.' : 'IndexNow settings saved.');
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Could not save IndexNow settings.');
    }
    setBusy('');
  };

  const handlePingIndexNow = async (recent = false) => {
    if (!recent && !manualUrl.trim()) {
      onNotify('warning', 'Enter a URL to submit or click Ping Recent Posts.');
      return;
    }
    setBusy('ping');
    try {
      const res = await pingProIndexNow(recent ? { recent: true } : { url: manualUrl.trim() });
      setInLog(res.log || []);
      onNotify(
        res.success ? 'success' : 'warning',
        `IndexNow response (HTTP ${res.status_code}): ${res.message} (${res.submitted} URL(s)).`
      );
      if (!recent && res.success) setManualUrl('');
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'IndexNow submission failed.');
    }
    setBusy('');
  };

  const handleMigrate = async (sourceSlug, label) => {
    setBusy(`migrate-${sourceSlug}`);
    try {
      const res = await runProMigration(sourceSlug, overwriteMeta);
      setSources(res.migrator_sources || sources);
      onNotify(
        'success',
        `Migrated from ${label}: ${res.migrated_posts} post(s) updated (${res.fields_updated} meta fields imported).`
      );
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || `Migration from ${label} failed.`);
    }
    setBusy('');
  };

  const totalDetected = sources.reduce((acc, s) => acc + Number(s.posts || 0), 0);

  return (
    <Box>
      <ProKpiGrid
        cards={[
          {
            label: 'llms.txt (AEO/GEO)',
            value: llmsEnabled ? 'Active' : 'Off',
            tone: llmsEnabled ? 'ok' : 'muted',
            hint: llmsEnabled ? 'Serving /llms.txt for AI engines' : 'Enable below to serve /llms.txt',
          },
          {
            label: 'Custom robots.txt',
            value: robotsEnabled ? 'Active' : 'Default',
            tone: robotsEnabled ? 'ok' : 'muted',
            hint: robotsEnabled ? 'Custom rules active' : 'Using WordPress default robots.txt',
          },
          {
            label: 'IndexNow Indexing',
            value: inEnabled ? 'Active' : 'Off',
            tone: inEnabled ? 'ok' : 'muted',
            hint: inEnabled ? `${inLog.length} recent submission(s)` : 'Enable for instant Bing/Yandex pings',
          },
          {
            label: 'Migratable SEO Posts',
            value: totalDetected.toLocaleString(),
            hint: totalDetected > 0 ? 'Detected from other SEO plugins' : 'No legacy SEO plugin data detected',
          },
        ]}
      />

      <Stack spacing={3}>
        {/* 1. llms.txt Generator */}
        <Paper variant="outlined" className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)', borderColor: 'var(--rule)' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5} sx={{ mb: 1.5 }}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <SmartToyOutlinedIcon sx={{ color: 'var(--primary)' }} />
              <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-h)' }}>
                1. llms.txt Generator (AI Search / AEO &amp; GEO)
              </Typography>
              <ProBadge label={llmsEnabled ? 'Active' : 'Disabled'} tone={llmsEnabled ? 'ok' : 'muted'} />
            </Stack>
            {data?.llms_url && (
              <Button
                component="a"
                href={data.llms_url}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                variant="outlined"
                endIcon={<OpenInNewIcon fontSize="small" />}
              >
                Open /llms.txt
              </Button>
            )}
          </Stack>
          <Typography variant="body2" sx={{ color: 'var(--muted)', mb: 2 }}>
            Automatically serves a structured <code>/llms.txt</code> directory so ChatGPT, Claude, Perplexity, and Google AI Overviews can discover and cite your best content.
          </Typography>

          <FormControlLabel
            control={<Switch checked={llmsEnabled} onChange={(e) => setLlmsEnabled(e.target.checked)} />}
            label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Enable dynamic /llms.txt endpoint</Typography>}
            sx={{ mb: 2 }}
          />

          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 2, mb: 2 }}>
            <TextField
              size="small"
              label="Site / Brand Title"
              value={llmsTitle}
              onChange={(e) => setLlmsTitle(e.target.value)}
              fullWidth
            />
            <TextField
              size="small"
              type="number"
              label="Max items per post type"
              value={llmsMaxItems}
              onChange={(e) => setLlmsMaxItems(e.target.value)}
              inputProps={{ min: 5, max: 250 }}
              fullWidth
            />
          </Box>

          <TextField
            size="small"
            label="Brand / Site Summary"
            value={llmsSummary}
            onChange={(e) => setLlmsSummary(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
          />

          <TextField
            size="small"
            label="Additional Notes / Context for AI Models (optional)"
            multiline
            rows={2}
            value={llmsNotes}
            onChange={(e) => setLlmsNotes(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
          />

          <Stack direction="row" spacing={3} flexWrap="wrap" alignItems="center" sx={{ mb: 2 }}>
            <FormGroup row>
              {postTypes.map((pt) => (
                <FormControlLabel
                  key={pt.name}
                  control={
                    <Checkbox
                      size="small"
                      checked={llmsPostTypes.includes(pt.name)}
                      onChange={() => togglePostType(pt.name)}
                    />
                  }
                  label={<Typography variant="body2">{pt.label}</Typography>}
                />
              ))}
            </FormGroup>
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={llmsIncludeCats}
                  onChange={(e) => setLlmsIncludeCats(e.target.checked)}
                />
              }
              label={<Typography variant="body2">Include Categories</Typography>}
            />
          </Stack>

          <Button
            variant="contained"
            size="small"
            startIcon={<SaveOutlinedIcon />}
            disabled={busy === 'llms'}
            onClick={handleSaveLlms}
          >
            Save llms.txt Settings
          </Button>

          {llmsPreview && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'var(--muted)', display: 'block', mb: 0.5 }}>
                Live Preview:
              </Typography>
              <Box
                component="pre"
                sx={{
                  p: 1.5,
                  bgcolor: 'var(--paper-3)',
                  border: '1px solid var(--rule)',
                  borderRadius: 1,
                  fontSize: '0.78rem',
                  maxHeight: 200,
                  overflow: 'auto',
                  m: 0,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {llmsPreview}
              </Box>
            </Box>
          )}
        </Paper>

        {/* 2. Visual robots.txt Editor */}
        <Paper variant="outlined" className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)', borderColor: 'var(--rule)' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5} sx={{ mb: 1.5 }}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <SecurityOutlinedIcon sx={{ color: 'var(--primary)' }} />
              <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-h)' }}>
                2. Visual robots.txt Editor
              </Typography>
              <ProBadge label={robotsEnabled ? 'Custom' : 'Default'} tone={robotsEnabled ? 'ok' : 'muted'} />
            </Stack>
            {data?.robots_url && (
              <Button
                component="a"
                href={data.robots_url}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                variant="outlined"
                endIcon={<OpenInNewIcon fontSize="small" />}
              >
                Open /robots.txt
              </Button>
            )}
          </Stack>
          <Typography variant="body2" sx={{ color: 'var(--muted)', mb: 2 }}>
            Edit your virtual <code>robots.txt</code> directly without FTP. Your XML Sitemap line is preserved automatically.
          </Typography>

          <FormControlLabel
            control={<Switch checked={robotsEnabled} onChange={(e) => setRobotsEnabled(e.target.checked)} />}
            label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Enable custom robots.txt rules</Typography>}
            sx={{ mb: 2 }}
          />

          <TextField
            label="robots.txt Content"
            multiline
            rows={6}
            value={robotsContent}
            onChange={(e) => setRobotsContent(e.target.value)}
            fullWidth
            InputProps={{ sx: { fontFamily: 'monospace', fontSize: '0.85rem' } }}
            sx={{ mb: 2 }}
          />

          <Stack direction="row" spacing={1.5} flexWrap="wrap">
            <Button
              variant="contained"
              size="small"
              startIcon={<SaveOutlinedIcon />}
              disabled={busy === 'robots'}
              onClick={handleSaveRobots}
            >
              Save robots.txt
            </Button>
            {data?.sitemap_url && (
              <Button
                variant="outlined"
                size="small"
                onClick={() => {
                  if (!robotsContent.includes('Sitemap:')) {
                    setRobotsContent((prev) => `${prev.trim()}\n\nSitemap: ${data.sitemap_url}`);
                  }
                }}
              >
                Insert Sitemap URL
              </Button>
            )}
          </Stack>

          {robotsEffective && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'var(--muted)', display: 'block', mb: 0.5 }}>
                Effective rendered output:
              </Typography>
              <Box
                component="pre"
                sx={{
                  p: 1.5,
                  bgcolor: 'var(--paper-3)',
                  border: '1px solid var(--rule)',
                  borderRadius: 1,
                  fontSize: '0.78rem',
                  m: 0,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {robotsEffective}
              </Box>
            </Box>
          )}
        </Paper>

        {/* 3. IndexNow Instant Indexing */}
        <Paper variant="outlined" className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)', borderColor: 'var(--rule)' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5} sx={{ mb: 1.5 }}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <BoltOutlinedIcon sx={{ color: 'var(--primary)' }} />
              <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-h)' }}>
                3. Instant Indexing (IndexNow — Bing, Yandex, Naver)
              </Typography>
              <ProBadge label={inEnabled ? 'Active' : 'Disabled'} tone={inEnabled ? 'ok' : 'muted'} />
            </Stack>
            {inKeyUrl && (
              <Button
                component="a"
                href={inKeyUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                variant="outlined"
                endIcon={<OpenInNewIcon fontSize="small" />}
              >
                Verify Key File
              </Button>
            )}
          </Stack>
          <Typography variant="body2" sx={{ color: 'var(--muted)', mb: 2 }}>
            Instantly notifies search engines whenever you publish or update a post. Your verification file <code>/{inKey}.txt</code> is served automatically.
          </Typography>

          <Stack direction="row" spacing={3} flexWrap="wrap" sx={{ mb: 2 }}>
            <FormControlLabel
              control={<Switch checked={inEnabled} onChange={(e) => setInEnabled(e.target.checked)} />}
              label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Enable IndexNow</Typography>}
            />
            <FormControlLabel
              control={<Switch checked={inAutoPing} onChange={(e) => setInAutoPing(e.target.checked)} disabled={!inEnabled} />}
              label={<Typography variant="body2" sx={{ fontWeight: 600 }}>Auto-ping on publish / update</Typography>}
            />
          </Stack>

          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 2, mb: 2 }}>
            <TextField
              size="small"
              label="IndexNow API Key"
              value={inKey}
              onChange={(e) => setInKey(e.target.value)}
              fullWidth
            />
            <TextField
              size="small"
              label="API Endpoint"
              value={inEndpoint}
              onChange={(e) => setInEndpoint(e.target.value)}
              fullWidth
            />
          </Box>

          <Stack direction="row" spacing={1.5} flexWrap="wrap" sx={{ mb: 2.5 }}>
            <Button
              variant="contained"
              size="small"
              startIcon={<SaveOutlinedIcon />}
              disabled={busy === 'indexnow'}
              onClick={() => handleSaveIndexNow(false)}
            >
              Save IndexNow Settings
            </Button>
            <Button
              variant="outlined"
              size="small"
              disabled={busy === 'indexnow'}
              onClick={() => handleSaveIndexNow(true)}
            >
              Regenerate Key
            </Button>
          </Stack>

          <Divider sx={{ my: 2, borderColor: 'var(--rule)' }} />

          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: 'var(--text-h)' }}>
            Manual URL Submission
          </Typography>
          <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center" sx={{ mb: 2 }}>
            <TextField
              size="small"
              type="url"
              placeholder="https://yoursite.com/new-post/"
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              sx={{ minWidth: 280, flex: '1 1 280px', maxWidth: 480 }}
            />
            <Button
              variant="outlined"
              size="small"
              startIcon={<SendOutlinedIcon />}
              disabled={busy === 'ping'}
              onClick={() => handlePingIndexNow(false)}
            >
              Submit URL
            </Button>
            <Button
              variant="outlined"
              size="small"
              disabled={busy === 'ping'}
              onClick={() => handlePingIndexNow(true)}
            >
              Ping 10 Recent Posts
            </Button>
          </Stack>

          {inLog.length > 0 && (
            <TableContainer sx={{ border: '1px solid var(--rule)', borderRadius: 1 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'var(--paper-3)' }}>
                    <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Sample URL</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>URLs</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>HTTP</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {inLog.slice(0, 8).map((entry, idx) => (
                    <TableRow key={idx}>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatProDate(entry.time)}</TableCell>
                      <TableCell sx={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {entry.sample}
                      </TableCell>
                      <TableCell align="right">{entry.urls}</TableCell>
                      <TableCell align="center">
                        <ProBadge label={String(entry.status || 0)} tone={entry.ok ? 'ok' : 'danger'} />
                      </TableCell>
                      <TableCell>{entry.message}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>

        {/* 4. One-Click SEO Importer / Migrator */}
        <Paper variant="outlined" className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)', borderColor: 'var(--rule)' }}>
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1 }}>
            <SwapHorizIcon sx={{ color: 'var(--primary)' }} />
            <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-h)' }}>
              4. One-Click SEO Importer / Migrator
            </Typography>
          </Stack>
          <Typography variant="body2" sx={{ color: 'var(--muted)', mb: 2 }}>
            Safely import SEO titles, meta descriptions, focus keywords, canonical URLs, and noindex flags from other plugins directly into Frank SEO.
          </Typography>

          <FormControlLabel
            control={<Checkbox size="small" checked={overwriteMeta} onChange={(e) => setOverwriteMeta(e.target.checked)} />}
            label={<Typography variant="body2">Overwrite existing Frank SEO values (unchecked = only fill empty fields)</Typography>}
            sx={{ mb: 2 }}
          />

          <TableContainer sx={{ border: '1px solid var(--rule)', borderRadius: 1 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'var(--paper-3)' }}>
                  <TableCell sx={{ fontWeight: 700 }}>SEO Plugin Source</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Posts Detected</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sources.map((src) => (
                  <TableRow key={src.slug}>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{src.label}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <ProBadge label={String(src.posts)} tone={src.posts > 0 ? 'accent' : 'muted'} />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant={src.posts > 0 ? 'contained' : 'outlined'}
                        disabled={src.posts === 0 || busy === `migrate-${src.slug}`}
                        onClick={() => handleMigrate(src.slug, src.label)}
                      >
                        {busy === `migrate-${src.slug}` ? 'Importing…' : 'Import Now'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Alert severity="info" sx={{ mt: 2 }}>
            Migration copies metadata without deleting data from the old plugin, so you can verify everything safely before deactivating it.
          </Alert>
        </Paper>
      </Stack>
    </Box>
  );
}
