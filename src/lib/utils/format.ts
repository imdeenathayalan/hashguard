/**
 * Converts an ArrayBuffer to a lowercase hexadecimal string.
 */
export function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Performs a constant-time comparison of two normalized hex strings.
 * Note: JavaScript engines cannot guarantee hardware-level constant-time execution
 * under JIT optimizations, so this mitigates naive early-return timing leaks at the
 * application layer rather than providing side-channel-hardened cryptographic guarantees.
 */
export function constantTimeHexEqual(a: string, b: string): boolean {
  const normalizedA = a.trim().toLowerCase();
  const normalizedB = b.trim().toLowerCase();

  if (normalizedA.length === 0 || normalizedA.length !== normalizedB.length) {
    return false;
  }

  let diff = 0;
  for (let i = 0; i < normalizedA.length; i += 1) {
    diff |= normalizedA.charCodeAt(i) ^ normalizedB.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Formats byte counts into human-readable units.
 */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return '0 B';
  }
  if (bytes < 1024) {
    return `${String(bytes)} B`;
  }

  const units = ['KB', 'MB', 'GB', 'TB'] as const;
  let value = bytes / 1024;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  const unit = units[unitIndex] ?? 'TB';
  return `${value.toFixed(2)} ${unit}`;
}

/**
 * Formats an ISO timestamp into a concise local date/time string.
 */
export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return 'Invalid date';
  }
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Sanitizes a user-supplied filename for safe display (strips control chars,
 * bidi overrides, and path separators).
 */
export function sanitizeFilename(filename: string, maxLength = 160): string {
  const withoutControls = Array.from(filename)
    .filter((char) => {
      const code = char.charCodeAt(0);
      // Filter ASCII control chars, DEL, and Unicode Bidi override chars
      if (code < 32 || code === 127) return false;
      if (code >= 0x202a && code <= 0x202e) return false;
      if (code >= 0x2066 && code <= 0x2069) return false;
      return true;
    })
    .join('')
    .replace(/[/\\]+/g, '_')
    .trim();

  if (!withoutControls) {
    return 'unnamed-file';
  }

  return withoutControls.length > maxLength
    ? `${withoutControls.slice(0, maxLength - 3)}...`
    : withoutControls;
}
