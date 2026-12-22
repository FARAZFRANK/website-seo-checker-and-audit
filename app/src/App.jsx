import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import HistoryIcon from '@mui/icons-material/History';
import SwapCallsIcon from '@mui/icons-material/SwapCalls';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import AddLinkIcon from '@mui/icons-material/AddLink';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import HandymanOutlinedIcon from '@mui/icons-material/HandymanOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import Sitemap from './pages/Sitemap';
import PageDetail from './pages/PageDetail';
import History from './pages/History';
import Redirects from './pages/Redirects';
import Logs404 from './pages/Logs404';
import HowToUse from './pages/HowToUse';
import ProReports from './pages/ProReports';
import FreeVsPro from './pages/FreeVsPro';

const REPORT_TABS = new Set(['orphans', 'coverage', 'anchors', 'density', 'depth', 'duplicates']);

const MENU_CORE_TOP = [
  { text: 'Dashboard', path: '/', Icon: DashboardOutlinedIcon },
  { text: 'Audit history', path: '/history', Icon: HistoryIcon },
];

const MENU_PRO_INSIGHTS = [
  { text: 'SEO Reports', path: '/pro-reports?tab=orphans', tab: 'orphans', Icon: AssessmentOutlinedIcon, matchSet: REPORT_TABS },
  { text: 'Link Suggestions', path: '/pro-reports?tab=suggestions', tab: 'suggestions', Icon: AddLinkIcon },
  { text: 'Link Repair', path: '/pro-reports?tab=repair', tab: 'repair', Icon: BuildOutlinedIcon },
];

const MENU_TECH = [
  { text: 'Redirects', path: '/redirects', Icon: SwapCallsIcon },
  { text: '404 monitor', path: '/404-monitor', Icon: WarningAmberOutlinedIcon },
  { text: 'XML sitemap', path: '/sitemap', Icon: AccountTreeOutlinedIcon },
];

const MENU_PRO_TOOLS = [
  { text: 'Exports & Report', path: '/pro-reports?tab=exports', tab: 'exports', Icon: DescriptionOutlinedIcon },
  { text: 'Pro Tools', path: '/pro-reports?tab=tools', tab: 'tools', Icon: HandymanOutlinedIcon },
  { text: 'AI Engine', path: '/pro-reports?tab=ai', tab: 'ai', Icon: AutoAwesomeOutlinedIcon },
];

const MENU_BOTTOM = [
  { text: 'Settings', path: '/settings', Icon: SettingsOutlinedIcon },
  { text: 'How to use', path: '/how-to-use', Icon: HelpOutlineIcon },
];

// WordPress submenu pages all render the same React root, so each slug maps to
// the route its menu item should open.
const SUBMENU_ROUTES = {
  'frank-seo-history': '/history',
  'frank-seo-redirects': '/redirects',
  'frank-seo-404-monitor': '/404-monitor',
  'frank-seo-sitemap': '/sitemap',
  'frank-seo-settings': '/settings',
  'frank-seo-how-to-use': '/how-to-use',
  'frank-seo-pro-reports': '/pro-reports',
};

const ROUTE_SUBMENU = {
  '/': 'frank-seo-audit',
  '/history': 'frank-seo-history',
  '/redirects': 'frank-seo-redirects',
  '/404-monitor': 'frank-seo-404-monitor',
  '/sitemap': 'frank-seo-sitemap',
  '/settings': 'frank-seo-settings',
  '/how-to-use': 'frank-seo-how-to-use',
  '/pro-reports': 'frank-seo-pro-reports',
};

const SECTION_TITLES = {
  '/': 'Dashboard',
  '/history': 'Audit history',
  '/redirects': 'Redirects',
  '/404-monitor': '404 monitor',
  '/sitemap': 'XML sitemap',
  '/settings': 'Settings',
  '/how-to-use': 'How to use',
  '/pro-reports': 'SEO Reports & AI',
  '/upgrade': 'Free vs Pro',
};

function Layout() {
  const location = useLocation();

  useEffect(() => {
    const page = new URLSearchParams(window.location.search).get('page');
    const target = SUBMENU_ROUTES[page];
    if (target && location.pathname !== target) {
      window.location.hash = `#${target}`;
    }
  }, []);

  // Switching screens from the in-page rail only changes the hash, so move the
  // WordPress submenu highlight (and the page= in the URL) to match.
  useEffect(() => {
    const slug = ROUTE_SUBMENU[location.pathname];
    if (!slug) return;

    const currentTab =
      new URLSearchParams(location.search).get('tab') ||
      new URLSearchParams(window.location.search).get('tab') ||
      'orphans';
    const proSubTabs = new Set(['suggestions', 'repair', 'exports', 'tools', 'ai']);

    const menu = document.getElementById('toplevel_page_frank-seo-audit');
    if (menu) {
      menu.querySelectorAll('.wp-submenu li').forEach((item) => {
        const link = item.querySelector('a');
        let isCurrent = false;
        if (link) {
          const linkUrl = new URL(link.getAttribute('href'), window.location.origin);
          const target = linkUrl.searchParams.get('page');
          const linkTab = linkUrl.searchParams.get('tab') || '';
          if (target === slug) {
            if (slug === 'frank-seo-pro-reports') {
              isCurrent = proSubTabs.has(currentTab) ? linkTab === currentTab : linkTab === '';
            } else {
              isCurrent = true;
            }
          }
        }
        item.classList.toggle('current', isCurrent);
        if (link) {
          if (isCurrent) link.setAttribute('aria-current', 'page');
          else link.removeAttribute('aria-current');
        }
      });
      menu.classList.add('current', 'wp-has-current-submenu');
      menu.classList.remove('wp-not-current-submenu');
    }

    const url = new URL(window.location.href);
    if (url.searchParams.get('page') !== slug) {
      url.searchParams.set('page', slug);
      window.history.replaceState(null, '', url.toString());
    }
  }, [location.pathname]);

  const [missingApiKey, setMissingApiKey] = useState(false);

  // Re-read the key whenever Settings reports a save, so the notice clears as
  // soon as one is added instead of waiting for a full page reload.
  useEffect(() => {
    let active = true;

    const checkApiKey = async () => {
      try {
        const { getSettings } = await import('./api');
        const data = await getSettings();
        if (active && data && data.success) {
          // The key is never sent to the browser; ask whether one is stored.
          setMissingApiKey(!data.settings?.hasGeminiApiKey && !data.settings?.hasAiProvider);
        }
      } catch (err) {
        console.error(err);
      }
    };

    checkApiKey();
    window.addEventListener('frank-seo-settings-saved', checkApiKey);
    return () => {
      active = false;
      window.removeEventListener('frank-seo-settings-saved', checkApiKey);
    };
  }, []);

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('frank-seo-theme-v2');
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    const rootEl = document.getElementById('frank-seo-audit-root');
    if (rootEl) {
      rootEl.setAttribute('data-theme', theme);
    }
    localStorage.setItem('frank-seo-theme-v2', theme);
  }, [theme]);

  const [isCollapsed, setIsCollapsed] = useState(
    () => localStorage.getItem('frank-seo-sidebar-collapsed') === 'true'
  );

  const toggleSidebar = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    localStorage.setItem('frank-seo-sidebar-collapsed', next);
  };

  // MUI parses palette colours (alpha(), contrast text) and throws on CSS
  // variables, which blanked the whole admin screen. Keep literals here;
  // align both themes with the WP-native #2271b1 cobalt palette.
  const paletteFor = (mode) =>
    mode === 'dark'
      ? {
          primary: { main: '#4b9de0', contrastText: '#082f49' },
          secondary: { main: '#f59e0b', contrastText: '#241a0d' },
          divider: '#334155',
          text: { primary: '#f8fafc', secondary: '#cbd5e1' },
          background: { default: 'transparent', paper: 'transparent' },
        }
      : {
          primary: { main: '#2271b1', contrastText: '#ffffff' },
          secondary: { main: '#b45309', contrastText: '#ffffff' },
          divider: '#dcdcde',
          text: { primary: '#1d2327', secondary: '#3c434a' },
          background: { default: 'transparent', paper: 'transparent' },
        };

  const muiTheme = React.useMemo(
    () =>
      createTheme({
        palette: {
          mode: theme,
          ...paletteFor(theme),
        },
        shape: { borderRadius: 6 },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: 6,
                minHeight: 38,
              },
              sizeSmall: {
                minHeight: 32,
              },
            },
          },
          MuiOutlinedInput: {
            styleOverrides: {
              root: {
                borderRadius: 6,
              },
            },
          },
          MuiPopover: {
            defaultProps: {
              container: () => document.getElementById('frank-seo-audit-root'),
            },
          },
          MuiMenu: {
            defaultProps: {
              container: () => document.getElementById('frank-seo-audit-root'),
            },
          },
          MuiModal: {
            defaultProps: {
              container: () => document.getElementById('frank-seo-audit-root'),
            },
          },
          MuiPopper: {
            defaultProps: {
              container: () => document.getElementById('frank-seo-audit-root'),
            },
          },
        },
        typography: {
          fontFamily: 'var(--font-body)',
          button: { textTransform: 'none', fontWeight: 500, letterSpacing: 0 },
          h1: { fontFamily: 'var(--font-display)', fontWeight: 500 },
          h2: { fontFamily: 'var(--font-display)', fontWeight: 500 },
          h3: { fontFamily: 'var(--font-display)', fontWeight: 500 },
          h4: { fontFamily: 'var(--font-display)', fontWeight: 500 },
          h5: { fontFamily: 'var(--font-display)', fontWeight: 500 },
          h6: { fontFamily: 'var(--font-display)', fontWeight: 500 },
        },
      }),
    [theme]
  );

  const sectionTitle = SECTION_TITLES[location.pathname] || 'Reviewing a page';

  return (
    <ThemeProvider theme={muiTheme}>
      <div className="seo-dashboard-wrapper" data-theme={theme}>
        <aside className={`rail${isCollapsed ? ' is-collapsed' : ''}`}>
          <div
            className="rail-mark"
            title={
              window.frankSeoData?.proActive
                ? `Frank SEO Pro v${window.frankSeoData?.proVersion || '3.0.1'} (Core v${window.frankSeoData?.version || '1.2.2'})`
                : `Frank SEO — Checker & audit v${window.frankSeoData?.version || '1.2.2'}`
            }
          >
            {isCollapsed ? (
              <span className="rail-mark-mini" role="img" aria-label="Frank SEO">📊</span>
            ) : (
              <>
                <div className="rail-mark-row">
                  <span style={{ whiteSpace: 'nowrap' }}>Frank SEO</span>
                  <span className="rail-version-badge">
                    v{window.frankSeoData?.proActive && window.frankSeoData?.proVersion
                      ? window.frankSeoData.proVersion
                      : (window.frankSeoData?.version || '1.2.2')}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginTop: 2 }}>
                  <span className="rail-mark-sub" style={{ marginTop: 0 }}>Checker &amp; audit</span>
                  {window.frankSeoData?.proActive && (
                    <span className="rail-pro-badge">PRO</span>
                  )}
                </div>
              </>
            )}
          </div>

          <nav className="rail-nav" aria-label="Plugin sections">
            {(() => {
              const proActive = Boolean(window.frankSeoData?.proActive);
              const currentTab =
                new URLSearchParams(location.search).get('tab') ||
                new URLSearchParams(window.location.search).get('tab') ||
                'orphans';

              const isItemActive = (item) => {
                if (item.tab) {
                  if (location.pathname !== '/pro-reports') return false;
                  return item.matchSet ? item.matchSet.has(currentTab) : currentTab === item.tab;
                }
                return location.pathname === item.path;
              };

              const renderItem = (item, isPro = false) => {
                const active = isItemActive(item);
                const Icon = item.Icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`rail-link${isPro ? ' rail-link-pro' : ''}${active ? ' is-active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    title={item.text}
                  >
                    <Icon className="rail-icon" fontSize="small" aria-hidden="true" />
                    {!isCollapsed && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', flex: 1, gap: 6, minWidth: 0 }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.text}</span>
                        {isPro && <span className="rail-item-pro-tag">PRO</span>}
                      </span>
                    )}
                  </Link>
                );
              };

              return (
                <>
                  {MENU_CORE_TOP.map((item) => renderItem(item, false))}
                  {proActive && MENU_PRO_INSIGHTS.map((item) => renderItem(item, true))}
                  {MENU_TECH.map((item) => renderItem(item, false))}
                  {proActive && MENU_PRO_TOOLS.map((item) => renderItem(item, true))}
                  <div className="rail-divider" role="separator" />
                  {MENU_BOTTOM.map((item) => renderItem(item, false))}
                  {!proActive && (
                    <Link
                      to="/upgrade"
                      className={`rail-link rail-link-pro${location.pathname === '/upgrade' ? ' is-active' : ''}`}
                      aria-current={location.pathname === '/upgrade' ? 'page' : undefined}
                      title="Free vs Pro"
                      style={{ marginTop: 6 }}
                    >
                      <WorkspacePremiumOutlinedIcon className="rail-icon" fontSize="small" aria-hidden="true" />
                      {!isCollapsed && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', flex: 1, gap: 6, minWidth: 0 }}>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Free vs Pro</span>
                          <span className="rail-item-pro-tag">PRO</span>
                        </span>
                      )}
                    </Link>
                  )}
                </>
              );
            })()}
          </nav>

          <div className="rail-foot">
            <button
              type="button"
              className="rail-btn rail-toggle"
              onClick={toggleSidebar}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <ChevronRightIcon fontSize="small" aria-hidden="true" />
              ) : (
                <>
                  <ChevronLeftIcon fontSize="small" aria-hidden="true" />
                  <span>Collapse</span>
                </>
              )}
            </button>
          </div>
        </aside>

        <div className="main-col">
          <header className="topbar">
            <h1 className="topbar-title">{sectionTitle}</h1>
            <div className="topbar-meta">
              <span>WordPress {window.frankSeoData ? 'connected' : 'REST unavailable'}</span>
              <button
                type="button"
                className="topbar-btn"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              >
                {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
            </div>
          </header>

          {missingApiKey && (
            <div
              role="status"
              style={{
                borderLeft: '2px solid var(--accent-2)',
                padding: '4px 0 4px 14px',
                marginBottom: 26,
                color: 'var(--ink-2)',
                fontSize: '0.9375rem',
                maxWidth: 760,
              }}
            >
              <strong style={{ color: 'var(--ink)', fontWeight: 500 }}>
                No AI provider configured yet.
              </strong>{' '}
              AI titles and the competitor strategies stay unavailable until you configure a key in{' '}
              <Link to="/settings">Settings</Link>
              {window.frankSeoData?.proActive ? (
                <>
                  {' or '}
                  <Link to="/pro-reports?tab=ai">AI Engine</Link>
                </>
              ) : null}
              .
            </div>
          )}

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/page/:id" element={<PageDetail />} />
            <Route path="/history" element={<History />} />
            <Route path="/redirects" element={<Redirects />} />
            <Route path="/404-monitor" element={<Logs404 />} />
            <Route path="/sitemap" element={<Sitemap />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/how-to-use" element={<HowToUse />} />
            <Route path="/pro-reports" element={<ProReports />} />
            <Route path="/upgrade" element={<FreeVsPro />} />
          </Routes>
        </div>
      </div>
    </ThemeProvider>
  );
}

function App() {
  return (
    <Router>
      <Layout />
    </Router>
  );
}

export default App;
