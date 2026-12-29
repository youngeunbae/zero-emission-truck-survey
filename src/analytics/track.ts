// The one place that sends analytics events (SPEC §10a). Umami is added in
// Milestone 8; until its script is on the page (and whenever an ad blocker
// removes it), these calls do nothing.
export type AnalyticsEvent = 'preset_select' | 'slider_change' | 'data_table_open' | 'png_download';

interface Umami {
  track: (event: string, data?: Record<string, string>) => void;
}

const sentOnce = new Set<string>();

export function track(event: AnalyticsEvent, data?: Record<string, string>): void {
  const umami = (window as Window & { umami?: Umami }).umami;
  umami?.track(event, data);
}

/** At most once per visit for the same event and data (e.g. one per slider). */
export function trackOnce(event: AnalyticsEvent, data: Record<string, string>): void {
  const key = `${event}:${JSON.stringify(data)}`;
  if (sentOnce.has(key)) return;
  sentOnce.add(key);
  track(event, data);
}
