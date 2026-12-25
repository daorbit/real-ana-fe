function greetingFor(hour: number): string {
  if (hour < 5) return "Working late";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function homeGreeting(firstName: string): string {
  const name = firstName.trim();
  return `${greetingFor(new Date().getHours())}${name ? `, ${name}` : ""}`;
}
