export function formatDate(dateStr: string): string {
  if (!dateStr) return 'Present';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function getProfileJSON(user: Record<string, unknown>): string {
  return JSON.stringify(user, null, 2);
}

export function parseJSON<T>(str: string, fallback: T): T {
  try {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = str.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1].trim());
    }
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
