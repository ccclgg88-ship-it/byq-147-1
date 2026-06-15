export const CHART_COLORS = {
  primary: '#00d4ff',
  secondary: '#f59e0b',
  success: '#10b981',
  danger: '#ef4444',
  warning: '#f97316',
  info: '#6366f1',
  purple: '#a855f7',
  pink: '#ec4899',
  teal: '#14b8a6',
  lime: '#84cc16',
}

export const SERIES_COLORS = [
  '#00d4ff', '#f59e0b', '#10b981', '#ef4444', '#6366f1',
  '#a855f7', '#ec4899', '#14b8a6', '#84cc16', '#f97316',
]

export const BASE_TEXT_STYLE = {
  color: '#c8d6e5',
  fontFamily: '"Orbitron", "DIN Alternate", "Source Han Sans SC", sans-serif',
}

export const BASE_TITLE_STYLE = {
  color: '#e2e8f0',
  fontSize: 14,
  fontFamily: '"Source Han Sans SC", "Noto Sans SC", sans-serif',
  fontWeight: 600 as const,
}

export const BASE_TOOLTIP = {
  backgroundColor: 'rgba(10, 22, 40, 0.95)',
  borderColor: 'rgba(0, 212, 255, 0.3)',
  borderWidth: 1,
  textStyle: {
    color: '#e2e8f0',
    fontSize: 12,
  },
  extraCssText: 'backdrop-filter: blur(8px); box-shadow: 0 4px 20px rgba(0,0,0,0.5);',
}

export const GRID_BASE = {
  left: 40,
  right: 20,
  top: 40,
  bottom: 30,
  containLabel: true,
}
