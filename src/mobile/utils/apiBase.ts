/**
 * 統一前端 API 與 WebSocket 基準網址解析（階段一 1-3）
 *
 * - 優先讀取環境變數 EXPO_PUBLIC_API_BASE_URL（若有設定，去除尾端斜線）。
 * - 瀏覽器環境預設使用同源相對路徑 ''（部署於 Cloudflare Workers Static Assets 時零硬編碼）。
 * - WebSocket 依 window.location.protocol 自動切換 wss:// 或 ws://。
 */

export function getApiBaseUrl(): string {
  const envUrl =
    typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_BASE_URL
      ? process.env.EXPO_PUBLIC_API_BASE_URL.trim().replace(/\/+$/, '')
      : '';
  if (envUrl) return envUrl;
  return '';
}

export function getWsUrl(): string {
  const envWs =
    typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_WS_URL
      ? process.env.EXPO_PUBLIC_WS_URL.trim()
      : '';
  if (envWs) return envWs;
  const apiBase = getApiBaseUrl();
  if (apiBase) {
    return `${apiBase.replace(/^http/, 'ws')}/ws`;
  }
  if (typeof window !== 'undefined' && window.location && typeof window.location.host === 'string' && window.location.host) {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}/ws`;
  }
  return '/ws';
}
