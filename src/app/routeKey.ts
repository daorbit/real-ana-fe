const TABBED_PAGES = ["/app/admin-tools", "/app/seo", "/app/support-desk", "/app/support/tickets"];

export function routeKey(pathname: string): string {
  return TABBED_PAGES.find((p) => pathname === p || pathname.startsWith(`${p}/`)) ?? pathname;
}
