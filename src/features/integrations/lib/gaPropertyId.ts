const PROPERTY_ID = /^\d{4,20}$/;

export function cleanPropertyId(value: string): string {
  return value.trim().replace(/^properties\//, "");
}

export function isPropertyId(value: string): boolean {
  return PROPERTY_ID.test(value);
}
