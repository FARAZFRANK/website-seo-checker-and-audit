import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import { ProBadge, ProKpiGrid } from './ProShared';
import { refreshProAiModels, saveProAiSettings, testProAiConnection } from '../../api';

function ModelPicker({ label, value, customValue, options = [], onChoiceChange, onCustomChange }) {
  const isPreset = options.includes(value);
  const selected = isPreset ? value : '__custom__';

  return (
    <Stack spacing={1}>
      <FormControl size="small" fullWidth>
        <InputLabel>{label}</InputLabel>
        <Select
          label={label}
          value={selected}
          onChange={(e) => onChoiceChange(e.target.value)}
        >
          {options.map((opt) => (
            <MenuItem key={opt} value={opt}>
              {opt === 'auto' ? 'Auto (best working model for this key)' : opt}
            </MenuItem>
          ))}
          <MenuItem value="__custom__">Custom model ID…</MenuItem>
        </Select>
      </FormControl>
      {selected === '__custom__' && (
        <TextField
          size="small"
          label="Custom Model ID"
          placeholder="Enter exact model ID…"
          value={customValue}
          onChange={(e) => onCustomChange(e.target.value)}
          fullWidth
        />
      )}
    </Stack>
  );
}

export default function ProAiTab({ data, onRefresh, onNotify }) {
  const settings = data?.settings || {};
  const providers = data?.providers || {};
  const usage = settings.usage || { count: 0, last_model: '', last_error: '' };

  const [activeProvider, setActiveProvider] = useState(settings.active_provider || 'gemini');
  const [modelsMap, setModelsMap] = useState(data?.models || {});

  const [keys, setKeys] = useState({ openai: '', claude: '', gemini: '', custom: '' });
  const [clearKeys, setClearKeys] = useState({ openai: false, claude: false, gemini: false, custom: false });

  const [choices, setChoices] = useState({
    openai: settings.openai_model || 'gpt-4o-mini',
    claude: settings.claude_model || 'claude-3-5-haiku-latest',
    gemini: ['gemini-2.5-flash', 'gemini-2.5-pro'].includes(settings.gemini_model) ? 'auto' : (settings.gemini_model || 'auto'),
    custom: settings.custom_model || '',
  });
  const [customModels, setCustomModels] = useState({
    openai: settings.openai_model || '',
    claude: settings.claude_model || '',
    gemini: settings.gemini_model || '',
    custom: settings.custom_model || '',
  });

  const [customBaseUrl, setCustomBaseUrl] = useState(settings.custom_base_url || '');
  const [customAllowLocal, setCustomAllowLocal] = useState(Boolean(settings.custom_allow_local));

  const [busy, setBusy] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [refreshStatus, setRefreshStatus] = useState({});

  useEffect(() => {
    setActiveProvider(settings.active_provider || 'gemini');
    setModelsMap(data?.models || {});
    setCustomBaseUrl(settings.custom_base_url || '');
    setCustomAllowLocal(Boolean(settings.custom_allow_local));
    setChoices({
      openai: settings.openai_model || 'gpt-4o-mini',
      claude: settings.claude_model || 'claude-3-5-haiku-latest',
      gemini: ['gemini-2.5-flash', 'gemini-2.5-pro'].includes(settings.gemini_model) ? 'auto' : (settings.gemini_model || 'auto'),
      custom: settings.custom_model || '',
    });
    setCustomModels({
      openai: settings.openai_model || '',
      claude: settings.claude_model || '',
      gemini: settings.gemini_model || '',
      custom: settings.custom_model || '',
    });
  }, [data]);

  const handleSave = async () => {
    setBusy(true);
    try {
      const payload = {
        active_provider: activeProvider,
        openai_key: keys.openai,
        claude_key: keys.claude,
        gemini_key: keys.gemini,
        custom_key: keys.custom,
        clear_openai_key: clearKeys.openai ? '1' : '',
        clear_claude_key: clearKeys.claude ? '1' : '',
        clear_gemini_key: clearKeys.gemini ? '1' : '',
        clear_custom_key: clearKeys.custom ? '1' : '',
        openai_model_choice: choices.openai,
        openai_model_custom: customModels.openai,
        claude_model_choice: choices.claude,
        claude_model_custom: customModels.claude,
        gemini_model_choice: choices.gemini,
        gemini_model_custom: customModels.gemini,
        custom_model_choice: choices.custom,
        custom_model_custom: customModels.custom,
        custom_base_url: customBaseUrl,
        custom_allow_local: customAllowLocal ? '1' : '',
      };
      await saveProAiSettings(payload);
      setKeys({ openai: '', claude: '', gemini: '', custom: '' });
      setClearKeys({ openai: false, claude: false, gemini: false, custom: false });
      window.dispatchEvent(new Event('frank-seo-settings-saved'));
      onNotify('success', 'AI Engine settings saved.');
      onRefresh();
    } catch (err) {
      onNotify('error', err?.response?.data?.message || 'Could not save AI settings.');
    }
    setBusy(false);
  };

  const handleTest = async () => {
    setBusy(true);
    setTestResult(null);
    try {
      const res = await testProAiConnection();
      setTestResult({ ok: true, text: `Connected successfully: ${res.model || res.provider || 'OK'}` });
    } catch (err) {
      setTestResult({ ok: false, text: `Connection failed: ${err?.response?.data?.message || 'Error'}` });
    }
    setBusy(false);
  };

  const handleRefreshModels = async (provider) => {
    setRefreshStatus((prev) => ({ ...prev, [provider]: 'Fetching available models…' }));
    try {
      const res = await refreshProAiModels(provider);
      setModelsMap((prev) => ({ ...prev, [provider]: res.models || [] }));
      setRefreshStatus((prev) => ({ ...prev, [provider]: `Updated selectable models (${res.count || 0}).` }));
    } catch (err) {
      setRefreshStatus((prev) => ({ ...prev, [provider]: err?.response?.data?.message || 'Could not fetch models.' }));
    }
  };

  return (
    <Box>
      <ProKpiGrid
        cards={[
          {
            label: 'Active provider',
            value: providers[settings.active_provider]?.label || settings.active_provider || '—',
            hint: 'Used by Gutenberg, Bulk & Link AI',
          },
          {
            label: 'Engine status',
            value: settings.is_ready ? 'Ready' : 'Key needed',
            tone: settings.is_ready ? 'ok' : 'warn',
            hint: settings.is_ready
              ? 'API key configured & ready'
              : 'Add an API key below to enable AI',
          },
          {
            label: 'Requests today',
            value: Number(usage.count || 0).toLocaleString(),
            hint: 'Daily Pro AI actions count',
          },
          {
            label: 'Last model used',
            value: usage.last_model || '—',
            hint: 'Most recent model invoked',
          },
        ]}
      />

      <Typography variant="body2" sx={{ color: 'var(--ink-2)', mb: 2, maxWidth: 860 }}>
        Choose any supported Bring-Your-Own-Key (BYOK) AI provider below. API keys stay strictly on your WordPress server and are never sent back to the browser.
      </Typography>

      <Paper
        variant="outlined"
        sx={{ p: 2.5, mb: 3, bgcolor: 'var(--paper-2)', borderColor: 'var(--rule)', borderRadius: 1.5 }}
      >
        <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1.5, color: 'var(--ink)' }}>
          1. Active Provider
        </Typography>
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
          <FormControl size="small" sx={{ minWidth: 260 }}>
            <InputLabel>Active model engine</InputLabel>
            <Select
              label="Active model engine"
              value={activeProvider}
              onChange={(e) => setActiveProvider(e.target.value)}
            >
              {Object.entries(providers).map(([slug, meta]) => (
                <MenuItem key={slug} value={slug}>
                  {meta.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            variant="contained"
            size="small"
            startIcon={<SaveOutlinedIcon />}
            disabled={busy}
            onClick={handleSave}
          >
            Save AI Settings
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<BoltOutlinedIcon />}
            disabled={busy}
            onClick={handleTest}
          >
            Test Active Connection
          </Button>
        </Stack>

        {testResult && (
          <Alert severity={testResult.ok ? 'success' : 'error'} sx={{ mt: 2 }}>
            {testResult.text}
          </Alert>
        )}

        {usage.last_error && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Last AI error: {usage.last_error}
          </Alert>
        )}
      </Paper>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 2 }}>
        {/* OpenAI */}
        <Paper
          variant="outlined"
          sx={{
            p: 2.5,
            bgcolor: 'var(--paper-2)',
            borderColor: activeProvider === 'openai' ? 'var(--accent)' : 'var(--rule)',
            borderWidth: activeProvider === 'openai' ? 2 : 1,
            borderRadius: 1.5,
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>OpenAI</Typography>
            {activeProvider === 'openai' && <ProBadge label="Active" tone="accent" />}
            {settings.has_openai_key && <ProBadge label="Key stored" tone="ok" />}
          </Stack>
          <Stack spacing={1.5}>
            <TextField
              size="small"
              type="password"
              label="OpenAI API Key"
              placeholder={settings.has_openai_key ? 'Stored on server — enter to replace' : 'sk-...'}
              value={keys.openai}
              onChange={(e) => setKeys((p) => ({ ...p, openai: e.target.value }))}
              fullWidth
            />
            {settings.has_openai_key && (
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={clearKeys.openai}
                    onChange={(e) => setClearKeys((p) => ({ ...p, openai: e.target.checked }))}
                  />
                }
                label={<Typography variant="caption">Remove stored OpenAI key</Typography>}
              />
            )}
            <ModelPicker
              label="Model ID"
              value={choices.openai}
              customValue={customModels.openai}
              options={modelsMap.openai || []}
              onChoiceChange={(v) => setChoices((p) => ({ ...p, openai: v }))}
              onCustomChange={(v) => setCustomModels((p) => ({ ...p, openai: v }))}
            />
            {settings.has_openai_key && (
              <Stack direction="row" spacing={1} alignItems="center">
                <Button size="small" startIcon={<RefreshIcon />} onClick={() => handleRefreshModels('openai')}>
                  Refresh available models
                </Button>
                {refreshStatus.openai && (
                  <Typography variant="caption" sx={{ color: 'var(--muted)' }}>{refreshStatus.openai}</Typography>
                )}
              </Stack>
            )}
          </Stack>
        </Paper>

        {/* Anthropic Claude */}
        <Paper
          variant="outlined"
          sx={{
            p: 2.5,
            bgcolor: 'var(--paper-2)',
            borderColor: activeProvider === 'claude' ? 'var(--accent)' : 'var(--rule)',
            borderWidth: activeProvider === 'claude' ? 2 : 1,
            borderRadius: 1.5,
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Anthropic Claude</Typography>
            {activeProvider === 'claude' && <ProBadge label="Active" tone="accent" />}
            {settings.has_claude_key && <ProBadge label="Key stored" tone="ok" />}
          </Stack>
          <Stack spacing={1.5}>
            <TextField
              size="small"
              type="password"
              label="Anthropic API Key"
              placeholder={settings.has_claude_key ? 'Stored on server — enter to replace' : 'sk-ant-...'}
              value={keys.claude}
              onChange={(e) => setKeys((p) => ({ ...p, claude: e.target.value }))}
              fullWidth
            />
            {settings.has_claude_key && (
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={clearKeys.claude}
                    onChange={(e) => setClearKeys((p) => ({ ...p, claude: e.target.checked }))}
                  />
                }
                label={<Typography variant="caption">Remove stored Claude key</Typography>}
              />
            )}
            <ModelPicker
              label="Model ID"
              value={choices.claude}
              customValue={customModels.claude}
              options={modelsMap.claude || []}
              onChoiceChange={(v) => setChoices((p) => ({ ...p, claude: v }))}
              onCustomChange={(v) => setCustomModels((p) => ({ ...p, claude: v }))}
            />
            {settings.has_claude_key && (
              <Stack direction="row" spacing={1} alignItems="center">
                <Button size="small" startIcon={<RefreshIcon />} onClick={() => handleRefreshModels('claude')}>
                  Refresh available models
                </Button>
                {refreshStatus.claude && (
                  <Typography variant="caption" sx={{ color: 'var(--muted)' }}>{refreshStatus.claude}</Typography>
                )}
              </Stack>
            )}
          </Stack>
        </Paper>

        {/* Google Gemini */}
        <Paper
          variant="outlined"
          sx={{
            p: 2.5,
            bgcolor: 'var(--paper-2)',
            borderColor: activeProvider === 'gemini' ? 'var(--accent)' : 'var(--rule)',
            borderWidth: activeProvider === 'gemini' ? 2 : 1,
            borderRadius: 1.5,
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Google Gemini</Typography>
            {activeProvider === 'gemini' && <ProBadge label="Active" tone="accent" />}
            {settings.has_gemini_key && <ProBadge label="Key available" tone="ok" />}
          </Stack>
          <Typography variant="caption" sx={{ color: 'var(--muted)', display: 'block', mb: 1.5 }}>
            Uses your custom Gemini override key when set, or automatically falls back to the Gemini key in Audit Settings.
          </Typography>
          <Stack spacing={1.5}>
            <TextField
              size="small"
              type="password"
              label="Optional Gemini Override Key"
              placeholder={settings.has_pro_gemini_key ? 'Custom override stored — enter to replace' : 'AIza...'}
              value={keys.gemini}
              onChange={(e) => setKeys((p) => ({ ...p, gemini: e.target.value }))}
              fullWidth
            />
            {settings.has_pro_gemini_key && (
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={clearKeys.gemini}
                    onChange={(e) => setClearKeys((p) => ({ ...p, gemini: e.target.checked }))}
                  />
                }
                label={<Typography variant="caption">Remove custom Gemini override</Typography>}
              />
            )}
            <ModelPicker
              label="Model ID"
              value={choices.gemini}
              customValue={customModels.gemini}
              options={modelsMap.gemini || ['auto']}
              onChoiceChange={(v) => setChoices((p) => ({ ...p, gemini: v }))}
              onCustomChange={(v) => setCustomModels((p) => ({ ...p, gemini: v }))}
            />
            {settings.has_gemini_key && (
              <Stack direction="row" spacing={1} alignItems="center">
                <Button size="small" startIcon={<RefreshIcon />} onClick={() => handleRefreshModels('gemini')}>
                  Refresh available models
                </Button>
                {refreshStatus.gemini && (
                  <Typography variant="caption" sx={{ color: 'var(--muted)' }}>{refreshStatus.gemini}</Typography>
                )}
              </Stack>
            )}
          </Stack>
        </Paper>

        {/* Custom OpenAI-Compatible */}
        <Paper
          variant="outlined"
          sx={{
            p: 2.5,
            bgcolor: 'var(--paper-2)',
            borderColor: activeProvider === 'custom' ? 'var(--accent)' : 'var(--rule)',
            borderWidth: activeProvider === 'custom' ? 2 : 1,
            borderRadius: 1.5,
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Custom OpenAI-Compatible Endpoint</Typography>
            {activeProvider === 'custom' && <ProBadge label="Active" tone="accent" />}
          </Stack>
          <Typography variant="caption" sx={{ color: 'var(--muted)', display: 'block', mb: 1.5 }}>
            Works with OpenRouter, Groq, Mistral, DeepSeek, or self-hosted Ollama / LM Studio.
          </Typography>
          <Stack spacing={1.5}>
            <TextField
              size="small"
              type="url"
              label="Base URL (or /chat/completions URL)"
              placeholder="https://openrouter.ai/api/v1"
              value={customBaseUrl}
              onChange={(e) => setCustomBaseUrl(e.target.value)}
              fullWidth
            />
            <TextField
              size="small"
              type="password"
              label="API Key (optional for local servers)"
              placeholder={settings.has_custom_key ? 'Stored on server — enter to replace' : 'sk-or-...'}
              value={keys.custom}
              onChange={(e) => setKeys((p) => ({ ...p, custom: e.target.value }))}
              fullWidth
            />
            {settings.has_custom_key && (
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={clearKeys.custom}
                    onChange={(e) => setClearKeys((p) => ({ ...p, custom: e.target.checked }))}
                  />
                }
                label={<Typography variant="caption">Remove stored custom key</Typography>}
              />
            )}
            <ModelPicker
              label="Model ID"
              value={choices.custom}
              customValue={customModels.custom}
              options={modelsMap.custom || []}
              onChoiceChange={(v) => setChoices((p) => ({ ...p, custom: v }))}
              onCustomChange={(v) => setCustomModels((p) => ({ ...p, custom: v }))}
            />
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={customAllowLocal}
                  onChange={(e) => setCustomAllowLocal(e.target.checked)}
                />
              }
              label={<Typography variant="caption">Allow local/private endpoint (Ollama / LM Studio)</Typography>}
            />
            {customBaseUrl && (
              <Stack direction="row" spacing={1} alignItems="center">
                <Button size="small" startIcon={<RefreshIcon />} onClick={() => handleRefreshModels('custom')}>
                  Refresh available models
                </Button>
                {refreshStatus.custom && (
                  <Typography variant="caption" sx={{ color: 'var(--muted)' }}>{refreshStatus.custom}</Typography>
                )}
              </Stack>
            )}
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
}
