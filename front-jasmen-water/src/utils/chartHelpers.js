export function shortenLabel(label, maxLength = 10) {
  const text = String(label ?? "");
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

export function getCategoryAxisProps(isRTL) {
  return {
    interval: 0,
    tickLine: false,
    angle: isRTL ? 35 : -35,
    textAnchor: isRTL ? "start" : "end",
    height: 64,
    padding: { left: 24, right: 24 },
    tickFormatter: (value) => shortenLabel(value),
  };
}

export function getValueAxisProps(isRTL) {
  return {
    orientation: isRTL ? "right" : "left",
    width: 52,
    tickCount: 5,
  };
}

export const CHART_MARGIN = { top: 12, right: 12, bottom: 4, left: 4 };