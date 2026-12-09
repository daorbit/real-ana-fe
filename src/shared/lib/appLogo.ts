const APP_LOGO_VERSION = "13";

export function appLogoUrl(file: string): string {
  return `/apps/${file}?v=${APP_LOGO_VERSION}`;
}
