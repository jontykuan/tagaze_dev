/**
 * TAGAZE Terminal Aesthetic Design Tokens
 * 護眼與層級規範調優版：
 * - 主要訊息/文字：偏白淺灰 (#d0d0d0) 消除純白刺眼感
 * - 標題：黃色 (#e6b800 / #f1c40f)
 * - 任務指示：綠色 (#2ecc71)
 * - 特殊提示：青藍色 (#3498db) 與 洋紅色 (#d980fa)
 * - 警訊：紅色 (#e74c3c，最少量使用)
 */

export const TERMINAL_COLORS = {
  bg: '#0e0e0e',
  bgPrimary: '#0e0e0e',
  bgCard: '#181818',
  bgHighlight: '#242424',
  highlightBg: '#242424',
  dim: '#5a5a5a',
  alert: '#e74c3c',
  
  // Text Colors (Soft, non-glaring & high-contrast)
  text: '#d0d0d0',
  textPrimary: '#d0d0d0',
  textBright: '#ffffff',
  textSecondary: '#949494',
  textDim: '#5a5a5a',
  
  // Functional & Semantic Colors
  yellow: '#f1c40f',
  amber: '#e6b800',
  green: '#2ecc71',
  cyan: '#3498db',
  magenta: '#d980fa',
  red: '#e74c3c',
  
  // Functional Aliases
  accent: '#2ecc71',
  primary: '#2ecc71',
  success: '#2ecc71',
  warning: '#f1c40f',
  danger: '#e74c3c',
  blue: '#3498db',
  purple: '#d980fa',
  
  // Borders & Separators
  border: '#333333',
  borderDim: '#282828',
  borderHighlight: '#2ecc71',
  borderPrimary: '#333333',
  borderSecondary: '#282828',
  bgSecondary: '#181818',
  bgTertiary: '#242424'
} as const;

export const TERMINAL_TYPOGRAPHY = {
  fontFamily: 'monospace',
  fontFamilyBold: 'monospace',
  fontMono: 'monospace',
  fontMonoBold: 'monospace',
  fontSize: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 15,
    lg: 18,
    xl: 22
  },
  lineHeight: {
    xs: 16,
    sm: 18,
    base: 22,
    lg: 26,
    xl: 30
  }
} as const;
