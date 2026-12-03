const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /system\s*:/i,
  /assistant\s*:/i,
  /<script\b[^>]*>/i,
  /javascript\s*:/i,
  /on\w+\s*=/i,
];

/**
 * Strips HTML tags and blocks common prompt-injection / XSS payloads.
 */
export function sanitizeUserText(input: string): { safe: boolean; cleaned: string; reason?: string } {
  const stripped = input.replace(/<[^>]*>/g, '').trim();

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(stripped)) {
      return {
        safe: false,
        cleaned: '',
        reason: 'Contenu rejeté par la protection anti-injection / XSS.',
      };
    }
  }

  return { safe: true, cleaned: stripped };
}
