import { ALGORITHM_METADATA, HASH_ALGORITHMS } from '@/constants';
import type { HashAlgorithm } from '@/types';

const HEX_REGEX = /^[0-9a-fA-F]+$/;

export function isSupportedAlgorithm(value: string): value is HashAlgorithm {
  return (HASH_ALGORITHMS as readonly string[]).includes(value);
}

/**
 * Validates that a string is a properly formatted hexadecimal digest,
 * optionally matching the expected hex character length of a specific algorithm.
 */
export function isValidHexHash(hash: string, algorithm?: HashAlgorithm): boolean {
  const trimmed = hash.trim();
  if (!trimmed || !HEX_REGEX.test(trimmed)) {
    return false;
  }

  if (algorithm) {
    return trimmed.length === ALGORITHM_METADATA[algorithm].hexLength;
  }

  return trimmed.length % 2 === 0;
}

/**
 * Normalizes a hex digest string to lowercase with surrounding whitespace removed.
 */
export function normalizeHexHash(hash: string): string {
  return hash.trim().toLowerCase();
}
