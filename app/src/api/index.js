import axios from 'axios';

// frankSeoData is passed via wp_localize_script in class-frank-seo-admin.php
const apiSettings = window.frankSeoData || {
  // Never fall back to localhost: that silently sent every request to the
  // editor's own machine. Same-origin REST is the only sensible default.
  api_url: `${window.location.origin}/wp-json/frank-seo/v1/`,
  nonce: (window.wpApiSettings && window.wpApiSettings.nonce) || '',
};

const apiClient = axios.create({
  baseURL: apiSettings.api_url,
  headers: {
    'X-WP-Nonce': apiSettings.nonce,
    'Content-Type': 'application/json'
  }
});

export const getSummary = async () => {
  const response = await apiClient.get('summary');
  return response.data;
};

export const getPages = async () => {
  const response = await apiClient.get('pages');
  return response.data;
};

export const getPageDetails = async (id) => {
  const response = await apiClient.get(`pages/${id}`);
  return response.data;
};

export const generateCompetitorStrategy = async (url, issues, ownScore) => {
  const response = await apiClient.post('competitor-strategy', {
    url,
    issues: (issues || []).map((issue) => ({ type: issue.type, details: issue.details })),
    own_score: ownScore,
  });
  return response.data;
};

export const triggerScan = async (pageIds = null) => {
  const response = await apiClient.post('scan', { page_ids: pageIds });
  return response.data;
};

export const getPagesToScan = async () => {
  const response = await apiClient.get('pages-to-scan');
  return response.data;
};

export const triggerScanComplete = async () => {
  const response = await apiClient.post('scan/complete');
  return response.data;
};

export const startBackgroundScan = async () => {
  const response = await apiClient.post('scan/start-background');
  return response.data;
};

export const getScanProgress = async (cancel = false) => {
  const url = cancel ? 'scan/progress?action=cancel' : 'scan/progress';
  const response = await apiClient.get(url);
  return response.data;
};

export const updateIssueStatus = async (issueId, status) => {
  const response = await apiClient.post(`issues/${issueId}/status`, { status });
  return response.data;
};

export const getHistory = async () => {
  const response = await apiClient.get('history');
  return response.data;
};

export const deletePage = async (id) => {
  const response = await apiClient.delete(`pages/${id}`);
  return response.data;
};

export const bulkDeletePages = async (ids) => {
  const response = await apiClient.post('pages/bulk-delete', { ids });
  return response.data;
};

export const getSettings = async () => {
  const response = await apiClient.get('settings');
  return response.data;
};

export const updateSettings = async (settings) => {
  const response = await apiClient.post('settings', settings);
  return response.data;
};

export const resetPlugin = async () => {
  const response = await apiClient.post('reset');
  return response.data;
};

export const getRedirects = async () => {
  const response = await apiClient.get('redirects');
  return response.data;
};

export const saveRedirect = async (redirect) => {
  const response = await apiClient.post('redirects', redirect);
  return response.data;
};

export const deleteRedirect = async (id) => {
  const response = await apiClient.delete(`redirects/${id}`);
  return response.data;
};

export const get404Logs = async () => {
  const response = await apiClient.get('logs-404');
  return response.data;
};

export const delete404Log = async (id) => {
  const response = await apiClient.delete(`logs-404/${id}`);
  return response.data;
};

export const clear404Logs = async () => {
  const response = await apiClient.post('logs-404/clear');
  return response.data;
};

export const runCompetitorAudit = async (url) => {
  const response = await apiClient.post('competitor-audit', { url });
  return response.data;
};

export const generateSeoMetaAi = async (title, content, keyword) => {
  const response = await apiClient.post('seo-ai/generate', { title, content, keyword });
  return response.data;
};

export const generateSeoMetaBulk = async (postIds) => {
  const response = await apiClient.post('seo-ai/bulk', { post_ids: postIds });
  return response.data;
};

export const suggestKeywords = async (title, content) => {
  const response = await apiClient.post('seo-ai/keywords', { title, content });
  return response.data;
};

export const getSitemapMetadata = async () => {
  const response = await apiClient.get('sitemap/metadata');
  return response.data;
};

export const clearSitemapCache = async () => {
  const response = await apiClient.post('sitemap/clear-cache');
  return response.data;
};

// --- Pro Plugin REST Client (frank-seo-pro/v1) ---
const proApiClient = axios.create({
  baseURL: apiSettings.pro_api_url || `${window.location.origin}/wp-json/frank-seo-pro/v1/`,
  headers: {
    'X-WP-Nonce': apiSettings.nonce,
    'Content-Type': 'application/json'
  }
});

export const getProOrphans = async () => (await proApiClient.get('orphans')).data;
export const getProCoverage = async () => (await proApiClient.get('coverage')).data;
export const getProAnchors = async () => (await proApiClient.get('anchors')).data;
export const getProDensity = async () => (await proApiClient.get('density')).data;
export const getProGraph = async () => (await proApiClient.get('graph')).data;
export const getProDuplicates = async () => (await proApiClient.get('duplicates')).data;
export const getProBrokenLinks = async () => (await proApiClient.get('broken-links')).data;

export const previewProReplaceUrl = async (find_url, match_mode = 'normalized') =>
  (await proApiClient.post('preview-replace', { find_url, match_mode })).data;

export const replaceProUrl = async (find_url, replace_url, match_mode = 'normalized') =>
  (await proApiClient.post('replace-url', { find_url, replace_url, match_mode })).data;

export const fixProBrokenLink = async (payload) =>
  (await proApiClient.post('fix-broken', payload)).data;

export const getProSuggestions = async () => (await proApiClient.get('suggestions')).data;

export const applyProSuggestions = async (links, anchors) =>
  (await proApiClient.post('suggestions/apply', { links, anchors })).data;

export const ignoreProSuggestions = async (payload) =>
  (await proApiClient.post('suggestions/ignore', payload)).data;

export const clearProIgnoredSuggestions = async () =>
  (await proApiClient.post('suggestions/clear-ignored')).data;

export const saveProKeywords = async (post_id, keywords) =>
  (await proApiClient.post('keywords', { post_id, keywords })).data;

export const saveProRules = async (rules) =>
  (await proApiClient.post('rules', rules)).data;

export const draftProAiSentence = async (source_id, dest_id, anchor) =>
  (await proApiClient.post('ai-sentence', { source_id, dest_id, anchor })).data;

export const undoProLinks = async () => (await proApiClient.post('undo-links')).data;
export const dismissProUndo = async () => (await proApiClient.post('dismiss-undo')).data;

export const getProExports = async () => (await proApiClient.get('exports')).data;
export const saveProBrand = async (brand) => (await proApiClient.post('brand', brand)).data;

export const getProAiSettings = async () => (await proApiClient.get('ai-settings')).data;
export const saveProAiSettings = async (settings) => (await proApiClient.post('ai-settings', settings)).data;
export const testProAiConnection = async () => (await proApiClient.post('ai-test')).data;
export const refreshProAiModels = async (provider) =>
  (await proApiClient.post('ai-models', { provider })).data;

// Pro Growth Tools (v3.1.0)
export const getProGrowthTools = async () => (await proApiClient.get('growth-tools')).data;
export const saveProLlmsSettings = async (payload) => (await proApiClient.post('llms-settings', payload)).data;
export const saveProRobotsSettings = async (payload) => (await proApiClient.post('robots-settings', payload)).data;
export const saveProIndexNowSettings = async (payload) => (await proApiClient.post('indexnow-settings', payload)).data;
export const pingProIndexNow = async (payload) => (await proApiClient.post('indexnow-ping', payload)).data;
export const runProMigration = async (source, overwrite = false) =>
  (await proApiClient.post('migrate', { source, overwrite })).data;
export const runProAiMagicFix = async (post_id, field = 'both') =>
  (await proApiClient.post('ai-magic-fix', { post_id, field })).data;

export default apiClient;

