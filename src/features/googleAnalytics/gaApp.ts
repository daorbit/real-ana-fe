export const GA_APP_ID = "google-analytics";

export function gaReportUrl(propertyId: string): string {
  return `https://analytics.google.com/analytics/web/#/p${encodeURIComponent(propertyId)}/reports/intelligenthome`;
}
