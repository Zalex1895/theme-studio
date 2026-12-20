/**
 * Theme Studio — four static theme families, shared background artwork and
 * appearance preferences. Only DSH semantic variables and owned DOM are used.
 */
window.__ModuleLoader__.load({
  id: '@local/theme-studio',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useRef, useState, useSyncExternalStore } = React;

    const NS = 'theme-studio';
    const STORAGE_KEY = 'dsh-theme-studio.preferences.v1';
    const BG_REVISION_KEY = 'dsh-theme-studio.background-revision.v1';
    const DB_NAME = 'dsh-theme-studio';
    const DB_STORE = 'assets';
    const BG_KEY = 'shared-background';
    const STYLE_ID = 'theme-studio-style';
    const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

    const THEMES = [
      {
        id: 'deep-space', name: '深蓝星空', en: 'Deep Space', icon: '✦',
        dark: { base: '#080e1c', layer1: '#101a2e', layer2: '#18253c', overlay: '#101a2e', sidebar: '#0b1324', border1: '#263651', border2: '#3a5073', accent: '#72a7ff', text: '#e8f0ff', secondary: '#9aacca', idle: '#7183a3', success: '#4ed6a0', warn: '#f3bf69', error: '#ff7b8b' },
        light: { base: '#edf3fc', layer1: '#f8fbff', layer2: '#e3ecf8', overlay: '#ffffff', sidebar: '#e6eef9', border1: '#cad8eb', border2: '#a9bdd8', accent: '#316fd0', text: '#17243b', secondary: '#536783', idle: '#7788a2', success: '#19845f', warn: '#9b6817', error: '#c43e52' },
      },
      {
        id: 'warm-paper', name: '暖白纸感', en: 'Warm Paper', icon: '❖',
        dark: { base: '#211e19', layer1: '#2c2721', layer2: '#3a3229', overlay: '#2d2821', sidebar: '#26221c', border1: '#4a4034', border2: '#6a5946', accent: '#d7aa72', text: '#f1e8da', secondary: '#b9ab97', idle: '#948675', success: '#78c9a1', warn: '#e5b96e', error: '#ed8c83' },
        light: { base: '#f5f0e7', layer1: '#fffaf1', layer2: '#eae1d3', overlay: '#fffdf8', sidebar: '#eee6d9', border1: '#d8cbbc', border2: '#bfae99', accent: '#9a6636', text: '#342d25', secondary: '#766b5e', idle: '#8c8175', success: '#397a59', warn: '#93651f', error: '#b64d48' },
      },
      {
        id: 'forest', name: '森林墨绿', en: 'Forest', icon: '⌁',
        dark: { base: '#0d1915', layer1: '#14241e', layer2: '#1c3229', overlay: '#14241e', sidebar: '#101e19', border1: '#29463a', border2: '#3d6552', accent: '#67c49a', text: '#e3f1e9', secondary: '#9eb8aa', idle: '#789485', success: '#67c49a', warn: '#d9b96c', error: '#eb8580' },
        light: { base: '#edf5f0', layer1: '#f8fcf9', layer2: '#dfece4', overlay: '#ffffff', sidebar: '#e4efe8', border1: '#c5d9cc', border2: '#9fbdab', accent: '#2e7d5b', text: '#193329', secondary: '#557165', idle: '#748c80', success: '#2e7d5b', warn: '#88691f', error: '#b44b48' },
      },
      {
        id: 'monochrome', name: '极简灰', en: 'Monochrome', icon: '◐',
        dark: { base: '#151617', layer1: '#1d1f21', layer2: '#292c2f', overlay: '#202224', sidebar: '#191a1c', border1: '#34383c', border2: '#51575e', accent: '#b5bdc9', text: '#eceff2', secondary: '#a5abb2', idle: '#7e858d', success: '#79bfa0', warn: '#d0b377', error: '#dc8989' },
        light: { base: '#f3f4f5', layer1: '#fafbfb', layer2: '#e7e9eb', overlay: '#ffffff', sidebar: '#ebedef', border1: '#d2d5d8', border2: '#b1b6bc', accent: '#5c6470', text: '#25282c', secondary: '#656c74', idle: '#858b92', success: '#39765c', warn: '#856522', error: '#ad4e50' },
      },
    ];
    const DEFAULTS = {
      theme: 'deep-space', mode: 'dark', accent: '', font: 'system', customFont: '',
      fontSize: 14, radius: 10, density: 'comfortable',
      background: { enabled: false, opacity: 0.28, blur: 6, brightness: 0.8, shade: 0.18, fit: 'cover' },
    };
    const ZH = {
      nav: '主题工坊', quick: '切换主题', title: '外观主题', subtitle: '让 DSH 更适合你的视觉习惯',
      'deep-space': '深蓝星空', 'warm-paper': '暖白纸感', forest: '森林墨绿', monochrome: '极简灰',
      mode: '明暗模式', dark: '深色', light: '浅色', accent: '主题主色', accentHint: '留空时使用当前主题的默认主色',
      defaultAccent: '恢复主题默认色', background: '背景图', backgroundHint: '四套主题共用一张本地图片，不会上传',
      choose: '选择图片', remove: '移除图片', noImage: '尚未选择背景图', opacity: '不透明度', blur: '模糊', brightness: '亮度', shade: '遮罩', fit: '缩放方式',
      cover: '覆盖', contain: '完整显示', fill: '拉伸', typography: '字体与排版', font: '字体', customFont: '自定义字体名称', customPlaceholder: '例如：思源黑体, Microsoft YaHei',
      fontSize: '正文字号', radius: '控件圆角', density: '行距', compact: '紧凑', comfortable: '舒适', relaxed: '宽松',
      system: '系统默认', sans: '现代无衬线', serif: '书籍衬线', rounded: '圆润', mono: '等宽', custom: '自定义',
      quickHint: '背景、字体与主色请在「设置 → 主题工坊」中调整', reset: '恢复全部默认', resetConfirm: '确定恢复默认外观并移除已选背景图吗？',
      close: '关闭主题面板', current: '正在使用', badImage: '请选择 PNG、JPEG 或 WebP 图片', tooLarge: '图片不能超过 8 MiB', saveError: '背景操作失败，请重试',
      persistError: '浏览器未能保存设置；本次更改仅在当前页面有效', readError: '无法读取本地背景或偏好设置', disabled: '背景当前未启用', working: '正在保存…', enable: '启用背景', disable: '停用背景',
      apply: '保存并应用', applied: '已保存并应用，关闭设置即可查看主界面背景', ready: '预览效果 · 点击“保存并应用”后生效',
    };
    const EN = {
      nav: 'Theme Studio', quick: 'Switch theme', title: 'Appearance themes', subtitle: 'Make DSH visually yours',
      'deep-space': 'Deep Space', 'warm-paper': 'Warm Paper', forest: 'Forest', monochrome: 'Monochrome',
      mode: 'Color mode', dark: 'Dark', light: 'Light', accent: 'Accent color', accentHint: 'Leave empty to use the theme default',
      defaultAccent: 'Use theme default', background: 'Background image', backgroundHint: 'One local image shared by all themes; never uploaded',
      choose: 'Choose image', remove: 'Remove image', noImage: 'No background image selected', opacity: 'Opacity', blur: 'Blur', brightness: 'Brightness', shade: 'Mask', fit: 'Image fit',
      cover: 'Cover', contain: 'Contain', fill: 'Fill', typography: 'Typography & layout', font: 'Font', customFont: 'Custom font family', customPlaceholder: 'Example: Source Han Sans, Microsoft YaHei',
      fontSize: 'Text font size', radius: 'Control radius', density: 'Line height', compact: 'Compact', comfortable: 'Comfortable', relaxed: 'Relaxed',
      system: 'System default', sans: 'Modern sans', serif: 'Editorial serif', rounded: 'Rounded', mono: 'Monospace', custom: 'Custom',
      quickHint: 'Adjust background, fonts and accent in Settings → Theme Studio', reset: 'Reset everything', resetConfirm: 'Reset appearance and remove the selected background?',
      close: 'Close theme panel', current: 'Active', badImage: 'Choose a PNG, JPEG or WebP image', tooLarge: 'Image must be 8 MiB or smaller', saveError: 'Background operation failed. Please try again.',
      persistError: 'Browser storage is unavailable; changes only apply to this page', readError: 'Could not read the saved background or preferences', disabled: 'Background is currently disabled', working: 'Saving…', enable: 'Enable background', disable: 'Disable background',
      apply: 'Save & apply', applied: 'Saved and applied. Close Settings to see the main background.', ready: 'Preview only · Click “Save & apply” to activate',
    };

    const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value)));
    function sanitize(input) {
      const source = input && typeof input === 'object' ? input : {};
      const bg = source.background && typeof source.background === 'object' ? source.background : {};
      return {
        theme: THEMES.some((item) => item.id === source.theme) ? source.theme : DEFAULTS.theme,
        mode: source.mode === 'light' ? 'light' : 'dark',
        accent: typeof source.accent === 'string' && /^#[0-9a-f]{6}$/i.test(source.accent) ? source.accent : '',
        font: ['system', 'sans', 'serif', 'rounded', 'mono', 'custom'].includes(source.font) ? source.font : 'system',
        customFont: typeof source.customFont === 'string' ? source.customFont.slice(0, 120).replace(/[;{}<>]/g, '') : '',
        fontSize: Math.round(clamp(Number.isFinite(Number(source.fontSize)) ? source.fontSize : 14, 12, 18)),
        radius: Math.round(clamp(Number.isFinite(Number(source.radius)) ? source.radius : 10, 0, 20)),
        density: ['compact', 'comfortable', 'relaxed'].includes(source.density) ? source.density : 'comfortable',
        background: {
          enabled: bg.enabled === true,
          opacity: clamp(Number.isFinite(Number(bg.opacity)) ? bg.opacity : 0.28, 0, 1),
          blur: clamp(Number.isFinite(Number(bg.blur)) ? bg.blur : 6, 0, 24),
          brightness: clamp(Number.isFinite(Number(bg.brightness)) ? bg.brightness : 0.8, 0.3, 1.5),
          shade: clamp(Number.isFinite(Number(bg.shade)) ? bg.shade : 0.18, 0, 0.8),
          fit: ['cover', 'contain', 'fill'].includes(bg.fit) ? bg.fit : 'cover',
        },
      };
    }
    let initialError = '';
    function readPreferences() {
      try { const value = sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')); initialError = ''; return value; }
      catch { initialError = 'readError'; return sanitize(DEFAULTS); }
    }
    function openDB() {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => request.result.createObjectStore(DB_STORE);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
    async function idbGet() {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const request = db.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).get(BG_KEY);
        request.onsuccess = () => { db.close(); resolve(typeof request.result === 'string' ? request.result : ''); };
        request.onerror = () => { db.close(); reject(request.error); };
      });
    }
    async function idbPut(value) {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(DB_STORE, 'readwrite');
        transaction.objectStore(DB_STORE).put(value, BG_KEY);
        transaction.oncomplete = () => { db.close(); resolve(); };
        transaction.onerror = () => { db.close(); reject(transaction.error); };
        transaction.onabort = () => { db.close(); reject(transaction.error || new Error('IndexedDB transaction aborted')); };
      });
    }
    async function idbDelete() {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(DB_STORE, 'readwrite');
        transaction.objectStore(DB_STORE).delete(BG_KEY);
        transaction.oncomplete = () => { db.close(); resolve(); };
        transaction.onerror = () => { db.close(); reject(transaction.error); };
        transaction.onabort = () => { db.close(); reject(transaction.error || new Error('IndexedDB transaction aborted')); };
      });
    }

    let state = { preferences: readPreferences(), backgroundUrl: '', pending: false, error: initialError };
    const listeners = new Set();
    const emit = () => listeners.forEach((listener) => listener());
    const setState = (patch) => { state = { ...state, ...patch }; emit(); };
    function persistPreferences(preferences) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); return ''; }
      catch { return 'persistError'; }
    }
    function updatePreferences(patch) {
      const previous = state.preferences;
      const preferences = sanitize({ ...previous, ...patch, background: { ...previous.background, ...(patch.background || {}) } });
      setState({ preferences, error: persistPreferences(preferences) });
    }
    function subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); }
    let backgroundOperation = 0;
    let backgroundQueue = Promise.resolve();
    let backgroundDisposed = false;
    function enqueueBackground(operation) {
      const result = backgroundQueue.then(operation, operation);
      backgroundQueue = result.catch(() => {});
      return result;
    }
    function readBackgroundRevision() {
      try {
        const value = JSON.parse(localStorage.getItem(BG_REVISION_KEY) || 'null');
        return value && typeof value.id === 'string' ? value : { id: '', kind: '' };
      } catch { return { id: '', kind: '' }; }
    }
    function notifyBackgroundChanged(kind) {
      try {
        const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
        localStorage.setItem(BG_REVISION_KEY, JSON.stringify({ id, kind }));
      } catch {}
    }
    function withBackgroundLock(operation) {
      return navigator.locks?.request ? navigator.locks.request('dsh-theme-studio-background', operation) : operation();
    }
    async function refreshBackground() {
      const ticket = backgroundOperation;
      try {
        const backgroundUrl = await idbGet();
        if (backgroundDisposed || ticket !== backgroundOperation) return;
        const preferences = state.preferences.background.enabled || !backgroundUrl ? state.preferences : sanitize({ ...state.preferences, background: { ...state.preferences.background, enabled: false } });
        setState({ backgroundUrl, preferences, error: '' });
      } catch { if (!backgroundDisposed && ticket === backgroundOperation) setState({ error: 'readError' }); }
    }
    function fileToDataUrl(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(reader.error);
        reader.onabort = () => reject(new Error('File reading aborted'));
        reader.readAsDataURL(file);
      });
    }
    async function chooseBackground(file) {
      if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { setState({ error: 'badImage' }); return false; }
      if (file.size > MAX_IMAGE_BYTES) { setState({ error: 'tooLarge' }); return false; }
      const ticket = ++backgroundOperation;
      const resetAtStart = readBackgroundRevision();
      const resetIdAtStart = resetAtStart.kind === 'reset' ? resetAtStart.id : '';
      setState({ pending: true, error: '' });
      try {
        const backgroundUrl = await fileToDataUrl(file);
        if (backgroundDisposed || ticket !== backgroundOperation) return false;
        await enqueueBackground(() => withBackgroundLock(async () => {
          const latestRevision = readBackgroundRevision();
          const latestResetId = latestRevision.kind === 'reset' ? latestRevision.id : '';
          if (backgroundDisposed || ticket !== backgroundOperation || latestResetId !== resetIdAtStart) return;
          await idbPut(backgroundUrl);
          if (backgroundDisposed || ticket !== backgroundOperation) return;
          const preferences = sanitize({ ...state.preferences, background: { ...state.preferences.background, enabled: false } });
          const error = persistPreferences(preferences);
          setState({ backgroundUrl, preferences, pending: false, error });
          notifyBackgroundChanged('update');
        }));
        if (backgroundDisposed || ticket !== backgroundOperation) return false;
        setState({ pending: false });
        return true;
      } catch (cause) {
        if (!backgroundDisposed && ticket === backgroundOperation) setState({ pending: false, error: ['badImage', 'tooLarge'].includes(cause?.message) ? cause.message : 'saveError' });
        return false;
      }
    }
    async function removeBackground() {
      const ticket = ++backgroundOperation;
      setState({ pending: true, error: '' });
      try {
        let removed = false;
        await enqueueBackground(() => withBackgroundLock(async () => {
          if (backgroundDisposed || ticket !== backgroundOperation) return;
          await idbDelete();
          if (backgroundDisposed || ticket !== backgroundOperation) return;
          const preferences = sanitize({ ...state.preferences, background: { ...state.preferences.background, enabled: false } });
          const error = persistPreferences(preferences);
          setState({ backgroundUrl: '', preferences, pending: false, error });
          notifyBackgroundChanged('reset');
          removed = true;
        }));
        if (backgroundDisposed || ticket !== backgroundOperation) return false;
        setState({ pending: false });
        return removed;
      } catch {
        if (!backgroundDisposed && ticket === backgroundOperation) setState({ pending: false, error: 'saveError' });
        return false;
      }
    }
    function applyBackground(background) {
      if (!state.backgroundUrl) return false;
      const preferences = sanitize({ ...state.preferences, background: { ...background, enabled: true } });
      const error = persistPreferences(preferences);
      setState({ preferences, error });
      notifyBackgroundChanged('update');
      return !error;
    }
    async function resetAll() {
      if (await removeBackground()) updatePreferences({ ...DEFAULTS, background: { ...DEFAULTS.background } });
    }
    function useStore() {
      return useSyncExternalStore(subscribe, () => state, () => state);
    }

    const hexRgb = (hex) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16)).join(', ');
    function fontFamily(preferences) {
      const families = {
        system: '',
        sans: 'Inter, "Segoe UI", "Microsoft YaHei", sans-serif',
        serif: 'Georgia, "Noto Serif", "Source Han Serif SC", serif',
        rounded: '"Nunito", "Arial Rounded MT Bold", "Microsoft YaHei", sans-serif',
        mono: '"Cascadia Code", "SFMono-Regular", Consolas, monospace',
      };
      return preferences.font === 'custom' ? preferences.customFont.trim() : families[preferences.font];
    }
    const CSS = `
html[data-dts-theme] { background: var(--dts-solid-base) !important; }
html[data-dts-theme] body { background: transparent !important; line-height: var(--dts-line-height) !important; }
html[data-dts-theme] #root { background: transparent !important; }
html[data-dts-theme] :where(p, li) { line-height: var(--dts-line-height); }
html[data-dts-theme] :where(button, input, textarea, select) { border-radius: var(--dts-control-radius); }
html[data-dts-background="on"]::before {
  content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background-image: var(--dts-background-image); background-position: center; background-repeat: no-repeat;
  background-size: var(--dts-background-fit); opacity: var(--dts-background-opacity);
  filter: blur(var(--dts-background-blur)) brightness(var(--dts-background-brightness));
}
html[data-dts-background="on"][data-dts-fit="cover"]::before { inset: calc(-2 * var(--dts-background-blur)); }
html[data-dts-background="on"]::after { content: ""; position: fixed; inset: 0; z-index: 0; pointer-events: none; background: var(--dts-background-shade); }
html[data-dts-background="on"] body { position: relative; z-index: 1; }
.dts-quick-root { position: relative; display: inline-flex; }
.dts-icon-button { width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; }
.dts-icon-button:hover, .dts-icon-button[aria-expanded="true"] { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-brand-primary); }
.dts-icon-button:focus-visible, .dts-button:focus-visible, .dts-theme-card:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dts-quick-panel { position: fixed; z-index: 2147482400; top: 50px; right: 16px; width: 330px; max-height: calc(100dvh - 66px); overflow: auto; padding: 16px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); box-shadow: 0 16px 48px rgba(0,0,0,.24); }
.dts-panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.dts-panel-title { margin: 0; font-size: 15px; font-weight: 650; }
.dts-small { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dts-theme-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.dts-theme-card { min-width: 0; padding: 7px; text-align: left; border: 1px solid var(--dsw-alias-border-l1); border-radius: 11px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); cursor: pointer; }
.dts-theme-card[data-active="true"] { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 1px var(--dsw-alias-brand-primary); }
.dts-preview { position: relative; height: 58px; overflow: hidden; border-radius: 7px; background: var(--preview-base); }
.dts-preview::before { content: ""; position: absolute; inset: 0 auto 0 0; width: 27%; background: var(--preview-sidebar); border-right: 1px solid var(--preview-border); }
.dts-preview::after { content: ""; position: absolute; left: 36%; right: 9%; top: 12px; height: 25px; border-radius: 5px; background: var(--preview-layer); border: 1px solid var(--preview-border); box-shadow: 0 12px 0 -4px var(--preview-layer); }
.dts-preview-dot { position: absolute; z-index: 1; right: 12%; top: 18px; width: 13px; height: 13px; border-radius: 50%; background: var(--preview-accent); }
.dts-theme-name { display: flex; align-items: center; justify-content: space-between; gap: 4px; padding: 7px 2px 1px; font-size: 12px; white-space: nowrap; }
.dts-check { color: var(--dsw-alias-brand-primary); }
.dts-section { margin-top: 20px; padding-top: 18px; border-top: 1px solid var(--dsw-alias-border-l1); }
.dts-section-title { margin: 0 0 5px; font-size: 15px; font-weight: 650; }
.dts-section-hint { margin: 0 0 14px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dts-segment { display: inline-flex; gap: 3px; padding: 3px; border-radius: 9px; background: var(--dsw-alias-bg-layer-2); }
.dts-segment button { min-width: 70px; padding: 6px 12px; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; }
.dts-segment button[data-active="true"] { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-brand-primary); box-shadow: 0 1px 4px rgba(0,0,0,.12); }
.dts-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 16px; margin: 12px 0; }
.dts-label { color: var(--dsw-alias-label-primary); font-size: 13px; }
.dts-control { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.dts-input, .dts-select { min-height: 32px; padding: 5px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; }
.dts-color { width: 42px; height: 32px; padding: 2px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: transparent; cursor: pointer; }
.dts-range { width: min(150px, 100%); accent-color: var(--dsw-alias-brand-primary); }
.dts-value { width: 48px; text-align: right; color: var(--dsw-alias-label-secondary); font-size: 12px; font-variant-numeric: tabular-nums; }
.dts-button { min-height: 32px; padding: 6px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; cursor: pointer; }
.dts-button:hover { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
.dts-button[data-danger="true"]:hover { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }
.dts-button[data-primary="true"] { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); font-weight: 650; }
.dts-button[data-primary="true"]:hover { color: var(--dsw-alias-bg-base); filter: brightness(1.08); }
.dts-button:disabled { opacity: .55; cursor: wait; }
.dts-upload { display: flex; align-items: center; gap: 12px; padding: 12px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
.dts-thumb { width: 74px; height: 48px; flex: none; object-fit: cover; border-radius: 6px; border: 1px solid var(--dsw-alias-border-l1); }
.dts-background-preview { position: relative; height: 110px; margin-bottom: 12px; overflow: hidden; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); }
.dts-background-preview-image { position: absolute; background-position: center; background-repeat: no-repeat; }
.dts-background-preview-shade { position: absolute; inset: 0; }
.dts-background-preview-label { position: absolute; inset: 0; display: grid; place-items: center; color: var(--dsw-alias-label-primary); font-size: 12px; }
.dts-settings { max-width: 760px; padding: 4px 0 32px; color: var(--dsw-alias-label-primary); }
.dts-settings > .dts-theme-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.dts-quick-hint { margin: 14px 0 0; padding-top: 12px; border-top: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.5; }
.dts-error { color: var(--dsw-alias-state-error-primary); font-size: 12px; }
.dts-success { margin: 10px 0 0; color: var(--dsw-alias-state-success-primary); font-size: 12px; }
@media (max-width: 640px) { .dts-settings > .dts-theme-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .dts-quick-panel { right: 10px; width: min(330px, calc(100vw - 20px)); } .dts-control { width: 100%; } .dts-segment { max-width: 100%; flex-wrap: wrap; } }
`;

    function PaletteIcon() {
      return h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M12 3a9 9 0 0 0 0 18h1.2a1.8 1.8 0 0 0 1.1-3.2 1.8 1.8 0 0 1 1.1-3.2H18a3 3 0 0 0 3-3C21 6.7 17 3 12 3Z' }),
        h('circle', { cx: 7.5, cy: 10, r: .8, fill: 'currentColor' }), h('circle', { cx: 10, cy: 6.8, r: .8, fill: 'currentColor' }), h('circle', { cx: 14.5, cy: 7, r: .8, fill: 'currentColor' }));
    }
    function CheckIcon() { return h('span', { className: 'dts-check', 'aria-label': '✓' }, '✓'); }
    function ThemeCard({ theme, mode, active, onSelect, t }) {
      const palette = theme[mode];
      const style = {
        '--preview-base': palette.base, '--preview-sidebar': palette.sidebar, '--preview-layer': palette.layer1,
        '--preview-border': palette.border1, '--preview-accent': palette.accent,
      };
      return h('button', { type: 'button', className: 'dts-theme-card', 'data-active': active ? 'true' : 'false', 'aria-pressed': active, onClick: () => onSelect(theme.id), title: t(theme.id) },
        h('div', { className: 'dts-preview', style }, h('span', { className: 'dts-preview-dot' })),
        h('div', { className: 'dts-theme-name' }, h('span', {}, t(theme.id)), active ? h(CheckIcon) : null));
    }
    function ModeControl({ preferences, update, t }) {
      return h('div', { className: 'dts-segment', role: 'group', 'aria-label': t('mode') }, ['dark', 'light'].map((mode) =>
        h('button', { key: mode, type: 'button', 'data-active': preferences.mode === mode ? 'true' : 'false', 'aria-pressed': preferences.mode === mode, onClick: () => update({ mode }) }, t(mode))));
    }
    function QuickSwitcher() {
      const { preferences } = useStore();
      const [open, setOpen] = useState(false);
      const rootRef = useRef(null);
      const triggerRef = useRef(null);
      const panelRef = useRef(null);
      const t = useTranslator();
      useEffect(() => {
        if (!open) return undefined;
        const frame = requestAnimationFrame(() => panelRef.current?.querySelector('[data-active="true"]')?.focus());
        const pointer = (event) => { if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false); };
        const key = (event) => { if (event.key === 'Escape') setOpen(false); };
        document.addEventListener('pointerdown', pointer);
        document.addEventListener('keydown', key);
        return () => { cancelAnimationFrame(frame); document.removeEventListener('pointerdown', pointer); document.removeEventListener('keydown', key); triggerRef.current?.focus(); };
      }, [open]);
      return h('div', { className: 'dts-quick-root', ref: rootRef },
        h('button', { ref: triggerRef, type: 'button', className: 'dts-icon-button', title: t('quick'), 'aria-label': t('quick'), 'aria-controls': 'theme-studio-quick-panel', 'aria-expanded': open, onClick: () => setOpen((value) => !value) }, h(PaletteIcon)),
        open ? h('div', { ref: panelRef, id: 'theme-studio-quick-panel', className: 'dts-quick-panel', role: 'dialog', 'aria-label': t('title') },
          h('div', { className: 'dts-panel-head' }, h('h2', { className: 'dts-panel-title' }, t('title')), h(ModeControl, { preferences, update: updatePreferences, t })),
          h('div', { className: 'dts-theme-grid' }, THEMES.map((theme) => h(ThemeCard, { key: theme.id, theme, mode: preferences.mode, active: preferences.theme === theme.id, onSelect: (id) => updatePreferences({ theme: id }), t }))),
          h('p', { className: 'dts-quick-hint' }, t('quickHint'))) : null);
    }
    function Slider({ label, value, min, max, step, onChange, format }) {
      return h('label', { className: 'dts-row' }, h('span', { className: 'dts-label' }, label),
        h('span', { className: 'dts-control' }, h('input', { className: 'dts-range', type: 'range', min, max, step, value, onChange: (event) => onChange(Number(event.target.value)) }), h('span', { className: 'dts-value' }, format(value))));
    }
    function SettingsPage() {
      const { preferences, backgroundUrl, pending, error } = useStore();
      const fileRef = useRef(null);
      const [draftBg, setDraftBg] = useState({ ...preferences.background });
      const [saved, setSaved] = useState(false);
      const t = useTranslator();
      const theme = THEMES.find((item) => item.id === preferences.theme) || THEMES[0];
      const bg = draftBg;
      useEffect(() => { setDraftBg({ ...preferences.background }); }, [preferences.background]);
      const updateBg = (patch) => { setSaved(false); setDraftBg((previous) => ({ ...previous, ...patch })); };
      const upload = async (file) => {
        const chosen = await chooseBackground(file);
        if (chosen) { setSaved(false); setDraftBg((previous) => ({ ...previous, enabled: false })); }
        if (fileRef.current) fileRef.current.value = '';
      };
      const apply = () => { if (applyBackground(bg)) setSaved(true); };
      const reset = async () => { if (window.confirm(t('resetConfirm'))) await resetAll(); };
      const previewInset = bg.fit === 'cover' ? -2 * bg.blur : 0;
      return h('div', { className: 'dts-settings' },
        h('h1', { className: 'dts-panel-title' }, t('title')), h('p', { className: 'dts-section-hint' }, t('subtitle')),
        h('div', { className: 'dts-theme-grid' }, THEMES.map((item) => h(ThemeCard, { key: item.id, theme: item, mode: preferences.mode, active: preferences.theme === item.id, onSelect: (id) => updatePreferences({ theme: id }), t }))),
        h('section', { className: 'dts-section' }, h('h2', { className: 'dts-section-title' }, t('mode')),
          h('div', { className: 'dts-row' }, h('span', { className: 'dts-label' }, t('mode')), h(ModeControl, { preferences, update: updatePreferences, t })),
          h('div', { className: 'dts-row' }, h('span', { className: 'dts-label' }, t('accent')), h('span', { className: 'dts-control' },
            h('input', { className: 'dts-color', type: 'color', value: preferences.accent || theme[preferences.mode].accent, 'aria-label': t('accent'), onChange: (event) => updatePreferences({ accent: event.target.value }) }),
            h('button', { type: 'button', className: 'dts-button', onClick: () => updatePreferences({ accent: '' }) }, t('defaultAccent'))))),
        h('section', { className: 'dts-section' }, h('h2', { className: 'dts-section-title' }, t('background')), h('p', { className: 'dts-section-hint' }, t('backgroundHint')),
          backgroundUrl ? h('div', { className: 'dts-background-preview' },
            h('div', { className: 'dts-background-preview-image', style: { inset: previewInset, backgroundImage: `url("${backgroundUrl}")`, backgroundSize: bg.fit === 'fill' ? '100% 100%' : bg.fit, opacity: bg.opacity, filter: `blur(${bg.blur}px) brightness(${bg.brightness})` } }),
            h('div', { className: 'dts-background-preview-shade', style: { background: `rgba(0,0,0,${bg.shade})` } }),
            bg.enabled ? null : h('span', { className: 'dts-background-preview-label' }, t('ready'))) : null,
          h('div', { className: 'dts-upload' }, backgroundUrl ? h('img', { className: 'dts-thumb', src: backgroundUrl, alt: t('background') }) : h('span', { className: 'dts-small' }, t('noImage')),
            h('button', { type: 'button', className: 'dts-button', disabled: pending, onClick: () => fileRef.current?.click() }, pending ? t('working') : t('choose')),
            backgroundUrl ? h('button', { type: 'button', className: 'dts-button', 'data-danger': 'true', disabled: pending, onClick: removeBackground }, t('remove')) : null,
            h('input', { ref: fileRef, type: 'file', accept: 'image/png,image/jpeg,image/webp', hidden: true, disabled: pending, onChange: (event) => upload(event.target.files?.[0]) })),
          error ? h('p', { className: 'dts-error', role: 'alert' }, t(error)) : null,
          backgroundUrl ? h(React.Fragment, null,
            h(Slider, { label: t('opacity'), value: bg.opacity, min: 0, max: 1, step: .01, onChange: (opacity) => updateBg({ opacity }), format: (value) => `${Math.round(value * 100)}%` }),
            h(Slider, { label: t('blur'), value: bg.blur, min: 0, max: 24, step: 1, onChange: (blur) => updateBg({ blur }), format: (value) => `${value}px` }),
            h(Slider, { label: t('brightness'), value: bg.brightness, min: .3, max: 1.5, step: .05, onChange: (brightness) => updateBg({ brightness }), format: (value) => `${Math.round(value * 100)}%` }),
            h(Slider, { label: t('shade'), value: bg.shade, min: 0, max: .8, step: .01, onChange: (shade) => updateBg({ shade }), format: (value) => `${Math.round(value * 100)}%` }),
            h('label', { className: 'dts-row' }, h('span', { className: 'dts-label' }, t('fit')), h('select', { className: 'dts-select', value: bg.fit, onChange: (event) => updateBg({ fit: event.target.value }) }, ['cover', 'contain', 'fill'].map((fit) => h('option', { key: fit, value: fit }, t(fit))))),
            h('div', { className: 'dts-row' }, h('span', { className: 'dts-control' },
              h('button', { type: 'button', className: 'dts-button', 'data-primary': 'true', disabled: pending, onClick: apply }, t('apply')),
              preferences.background.enabled ? h('button', { type: 'button', className: 'dts-button', disabled: pending, onClick: () => { setSaved(false); updatePreferences({ background: { enabled: false } }); } }, t('disable')) : null)),
            saved ? h('p', { className: 'dts-success', role: 'status' }, t('applied')) : null) : null),
        h('section', { className: 'dts-section' }, h('h2', { className: 'dts-section-title' }, t('typography')),
          h('label', { className: 'dts-row' }, h('span', { className: 'dts-label' }, t('font')), h('select', { className: 'dts-select', value: preferences.font, onChange: (event) => updatePreferences({ font: event.target.value }) }, ['system', 'sans', 'serif', 'rounded', 'mono', 'custom'].map((font) => h('option', { key: font, value: font }, t(font))))),
          preferences.font === 'custom' ? h('label', { className: 'dts-row' }, h('span', { className: 'dts-label' }, t('customFont')), h('input', { className: 'dts-input', style: { width: 'min(260px, 100%)' }, defaultValue: preferences.customFont, placeholder: t('customPlaceholder'), onBlur: (event) => updatePreferences({ customFont: event.target.value }), onKeyDown: (event) => { if (event.key === 'Enter') event.currentTarget.blur(); } })) : null,
          h(Slider, { label: t('fontSize'), value: preferences.fontSize, min: 12, max: 18, step: 1, onChange: (fontSize) => updatePreferences({ fontSize }), format: (value) => `${value}px` }),
          h(Slider, { label: t('radius'), value: preferences.radius, min: 0, max: 20, step: 1, onChange: (radius) => updatePreferences({ radius }), format: (value) => `${value}px` }),
          h('div', { className: 'dts-row' }, h('span', { className: 'dts-label' }, t('density')), h('div', { className: 'dts-segment', role: 'group', 'aria-label': t('density') }, ['compact', 'comfortable', 'relaxed'].map((density) => h('button', { key: density, type: 'button', 'data-active': preferences.density === density ? 'true' : 'false', 'aria-pressed': preferences.density === density, onClick: () => updatePreferences({ density }) }, t(density)))))),
        h('section', { className: 'dts-section' }, h('button', { type: 'button', className: 'dts-button', 'data-danger': 'true', disabled: pending, onClick: reset }, t('reset'))));
    }

    let currentTranslator = (key) => ZH[key] || EN[key] || key;
    function useTranslator() {
      const [, redraw] = useState(0);
      useEffect(() => {
        const observer = new MutationObserver(() => redraw((value) => value + 1));
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
        return () => observer.disconnect();
      }, []);
      return currentTranslator;
    }

    function apply(ctx) {
      const t = ctx.locale.bind(NS);
      currentTranslator = (key) => {
        try { const value = t(key); return value && value !== key ? value : (ZH[key] || EN[key] || key); } catch { return ZH[key] || EN[key] || key; }
      };
      ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'theme-studio: dictionaries');
      ctx.effect(() => {
        backgroundDisposed = false;
        const storage = (event) => {
          if (event.key === STORAGE_KEY) setState({ preferences: readPreferences(), error: initialError });
          if (event.key === BG_REVISION_KEY) {
            const revision = readBackgroundRevision();
            if (revision.kind === 'reset') {
              backgroundOperation += 1;
              setState({ backgroundUrl: '', pending: false, preferences: sanitize({ ...state.preferences, background: { ...state.preferences.background, enabled: false } }) });
            }
            void refreshBackground();
          }
        };
        window.addEventListener('storage', storage);
        void refreshBackground();
        return () => { backgroundDisposed = true; backgroundOperation += 1; window.removeEventListener('storage', storage); };
      }, 'theme-studio: background persistence');
      ctx.effect(() => {
        const root = document.documentElement;
        const initialTheme = ctx.theme.getTheme();
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = CSS;
        document.head.appendChild(style);
        const ownedNames = ['--dts-solid-base', '--dts-line-height', '--dts-control-radius', '--dts-background-image', '--dts-background-fit', '--dts-background-opacity', '--dts-background-blur', '--dts-background-brightness', '--dts-background-shade'];
        const previous = new Map(ownedNames.map((name) => [name, root.style.getPropertyValue(name)]));
        const oldAttributes = new Map(['data-dts-theme', 'data-dts-mode', 'data-dts-background', 'data-dts-fit'].map((name) => [name, root.getAttribute(name)]));
        let disposeOverride;
        let applyingTheme = false;
        let lastAppliedFamily = initialTheme.fontFamilies.text;
        const tokenNames = {
          base: '--dsw-alias-bg-base', layer1: '--dsw-alias-bg-layer-1', layer2: '--dsw-alias-bg-layer-2', overlay: '--dsw-alias-bg-overlay',
          sidebar: '--dsw-specific-sidebar-fill', border1: '--dsw-alias-border-l1', border2: '--dsw-alias-border-l2', accent: '--dsw-alias-brand-primary',
          text: '--dsw-alias-label-primary', secondary: '--dsw-alias-label-secondary', idle: '--dsw-alias-state-idle-primary',
          success: '--dsw-alias-state-success-primary', warn: '--dsw-alias-state-warn-primary', error: '--dsw-alias-state-error-primary',
        };
        const render = () => {
          const { preferences, backgroundUrl } = state;
          const theme = THEMES.find((item) => item.id === preferences.theme) || THEMES[0];
          const palette = theme[preferences.mode];
          const hasBackground = preferences.background.enabled && !!backgroundUrl;
          const color = (value, alpha) => hasBackground && alpha < 1 ? `rgba(${hexRgb(value)}, ${alpha})` : value;
          const valuesFor = (mode) => {
            const colors = theme[mode];
            return {
              base: color(colors.base, .35), layer1: color(colors.layer1, .65), layer2: color(colors.layer2, .72), overlay: color(colors.overlay, .9),
              sidebar: color(colors.sidebar, .5), border1: colors.border1, border2: colors.border2, accent: preferences.accent || colors.accent,
              text: colors.text, secondary: colors.secondary, idle: colors.idle, success: colors.success, warn: colors.warn, error: colors.error,
            };
          };
          const light = valuesFor('light');
          const dark = valuesFor('dark');
          const overrides = Object.fromEntries(Object.entries(tokenNames).map(([key, name]) => [name, { light: light[key], dark: dark[key] }]));
          const values = {
            '--dts-solid-base': palette.base,
            '--dts-line-height': preferences.density === 'compact' ? '1.45' : preferences.density === 'relaxed' ? '1.85' : '1.65',
            '--dts-control-radius': `${preferences.radius}px`,
            '--dts-background-image': backgroundUrl ? `url("${backgroundUrl}")` : 'none',
            '--dts-background-fit': preferences.background.fit === 'fill' ? '100% 100%' : preferences.background.fit,
            '--dts-background-opacity': String(preferences.background.opacity), '--dts-background-blur': `${preferences.background.blur}px`,
            '--dts-background-brightness': String(preferences.background.brightness), '--dts-background-shade': `rgba(0,0,0,${preferences.background.shade})`,
          };
          Object.entries(values).forEach(([name, value]) => root.style.setProperty(name, value));
          root.setAttribute('data-dts-theme', preferences.theme);
          root.setAttribute('data-dts-mode', preferences.mode);
          root.setAttribute('data-dts-background', hasBackground ? 'on' : 'off');
          root.setAttribute('data-dts-fit', preferences.background.fit);
          applyingTheme = true;
          try {
            disposeOverride = ctx.theme.overrideTokens('@local/theme-studio', overrides);
            if (ctx.theme.getTheme().preference !== preferences.mode) ctx.theme.setTheme(preferences.mode);
            if (ctx.theme.getTheme().fontSizes.text !== preferences.fontSize) ctx.theme.setFontSize('text', preferences.fontSize);
            ctx.theme.setFontFamily('text', fontFamily(preferences));
            lastAppliedFamily = ctx.theme.getTheme().fontFamilies.text;
          } finally { applyingTheme = false; }
        };
        const offTheme = ctx.on('theme/change', (snapshot) => {
          if (applyingTheme) return;
          const mode = snapshot.active.colorScheme;
          const fontSize = snapshot.fontSizes.text;
          const family = snapshot.fontFamilies.text;
          const familyChanged = family !== lastAppliedFamily;
          if (state.preferences.mode === mode && state.preferences.fontSize === fontSize && !familyChanged) return;
          const next = sanitize({ ...state.preferences, mode, fontSize, ...(familyChanged ? { font: 'custom', customFont: family } : {}) });
          setState({ preferences: next, error: persistPreferences(next) });
        });
        const unsubscribe = subscribe(render);
        render();
        return () => {
          unsubscribe();
          offTheme();
          disposeOverride?.();
          ctx.theme.setTheme(initialTheme.preference);
          ctx.theme.setFontSize('text', initialTheme.fontSizes.text);
          ctx.theme.setFontFamily('text', initialTheme.fontFamilies.text);
          style.remove();
          previous.forEach((value, name) => value ? root.style.setProperty(name, value) : root.style.removeProperty(name));
          oldAttributes.forEach((value, name) => value === null ? root.removeAttribute(name) : root.setAttribute(name, value));
        };
      }, 'theme-studio: apply appearance');
      ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register(
        { name: 'conversation.session.header.utilities', id: 'theme-studio', order: 40, locale: NS },
        QuickSwitcher,
      ));
      ctx.slots.inject('settings.section', () => ctx.slots.register(
        { name: 'settings.section', id: 'theme-studio', order: 15, label: () => currentTranslator('nav'), locale: NS },
        SettingsPage,
      ));
    }
    return { inject: ['slots', 'locale', 'theme'], apply };
  },
});
