import type { AlgorithmMetadata, HashAlgorithm } from '@/types';

export const HASH_ALGORITHMS: readonly HashAlgorithm[] = [
  'SHA-256',
  'SHA-512',
  'SHA-384',
  'SHA-1',
  'MD5',
] as const;

export const DEFAULT_HASH_ALGORITHM: HashAlgorithm = 'SHA-256';

export const ALGORITHM_METADATA: Record<HashAlgorithm, AlgorithmMetadata> = {
  MD5: {
    id: 'MD5',
    label: 'MD5',
    bitLength: 128,
    hexLength: 32,
    securityLevel: 'legacy',
    engine: 'hash-wasm',
    description:
      'Legacy 128-bit digest computed via hash-wasm. Retained only for non-security checksum compatibility.',
    warning:
      'MD5 is cryptographically broken and vulnerable to practical collision attacks. Do not use it for security-sensitive integrity or authenticity guarantees.',
  },
  'SHA-1': {
    id: 'SHA-1',
    label: 'SHA-1',
    bitLength: 160,
    hexLength: 40,
    securityLevel: 'legacy',
    engine: 'web-crypto',
    description:
      'Legacy 160-bit digest. Suitable only for legacy compatibility checks, not collision resistance.',
    warning:
      'SHA-1 is deprecated for security-sensitive integrity checks due to known collision attacks. Prefer SHA-256 or SHA-512.',
  },
  'SHA-256': {
    id: 'SHA-256',
    label: 'SHA-256',
    bitLength: 256,
    hexLength: 64,
    securityLevel: 'recommended',
    engine: 'web-crypto',
    description: 'Standard 256-bit SHA-2 digest recommended for general integrity verification.',
  },
  'SHA-384': {
    id: 'SHA-384',
    label: 'SHA-384',
    bitLength: 384,
    hexLength: 96,
    securityLevel: 'recommended',
    engine: 'web-crypto',
    description: 'Truncated 384-bit SHA-2 digest offering strong security margins.',
  },
  'SHA-512': {
    id: 'SHA-512',
    label: 'SHA-512',
    bitLength: 512,
    hexLength: 128,
    securityLevel: 'recommended',
    engine: 'web-crypto',
    description: '512-bit SHA-2 digest with high throughput on 64-bit architectures.',
  },
};
