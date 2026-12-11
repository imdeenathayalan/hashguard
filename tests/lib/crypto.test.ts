import { describe, expect, it } from 'vitest';
import { hashFile, hashText, isWebCryptoAvailable } from '@/lib/crypto';
import {
  AppError,
  constantTimeHexEqual,
  formatBytes,
  isSupportedAlgorithm,
  isValidHexHash,
  normalizeError,
  sanitizeFilename,
} from '@/lib/utils';
import type { HashAlgorithm } from '@/types';

describe('Web Crypto & hash-wasm digest utilities', () => {
  it('detects Web Crypto availability', () => {
    expect(isWebCryptoAvailable()).toBe(true);
  });

  it('computes known NIST SHA-256 test vector for "abc"', async () => {
    const result = await hashText('abc', 'SHA-256');
    expect(result.algorithm).toBe('SHA-256');
    expect(result.byteLength).toBe(3);
    expect(result.digestHex).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
    );
  });

  it('computes known NIST SHA-512 test vector for empty string', async () => {
    const result = await hashText('', 'SHA-512');
    expect(result.digestHex).toBe(
      'cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e'
    );
  });

  it('computes known NIST SHA-1 test vector for "abc"', async () => {
    const result = await hashText('abc', 'SHA-1');
    expect(result.digestHex).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
  });

  it('computes known RFC 1321 MD5 test vectors', async () => {
    const emptyMd5 = await hashText('', 'MD5');
    expect(emptyMd5.digestHex).toBe('d41d8cd98f00b204e9800998ecf8427e');

    const abcMd5 = await hashText('abc', 'MD5');
    expect(abcMd5.digestHex).toBe('900150983cd24fb0d6963f7d28e17f72');
  });

  it('hashes File objects using streaming and reports progress', async () => {
    const file = new File(['abc'], 'sample.txt', { type: 'text/plain' });
    const progressEvents: number[] = [];

    const shaResult = await hashFile(file, 'SHA-256', {
      onProgress: (p) => {
        progressEvents.push(p.percentage);
      },
    });
    expect(shaResult.digestHex).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
    );
    expect(progressEvents.at(-1)).toBe(100);

    const md5Result = await hashFile(file, 'MD5');
    expect(md5Result.digestHex).toBe('900150983cd24fb0d6963f7d28e17f72');
  });

  it('supports aborting file hashing via AbortSignal', async () => {
    const controller = new AbortController();
    controller.abort();
    const file = new File(['hello'], 'abort.txt');

    await expect(hashFile(file, 'SHA-256', { signal: controller.signal })).rejects.toThrowError(
      AppError
    );
  });

  it('throws UNSUPPORTED_ALGORITHM for invalid algorithms', async () => {
    await expect(hashText('abc', 'BLAKE2b' as HashAlgorithm)).rejects.toMatchObject({
      code: 'UNSUPPORTED_ALGORITHM',
    });
  });
});

describe('Validation, sanitization, and error utilities', () => {
  it('validates hex hashes and algorithm lengths', () => {
    expect(
      isValidHexHash('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'SHA-256')
    ).toBe(true);
    expect(isValidHexHash('not-hex!', 'SHA-256')).toBe(false);
    expect(isValidHexHash('abcd', 'SHA-256')).toBe(false);
    expect(isSupportedAlgorithm('SHA-256')).toBe(true);
    expect(isSupportedAlgorithm('SHA-999')).toBe(false);
  });

  it('sanitizes filenames against path separators and control characters', () => {
    expect(sanitizeFilename('../../etc/passwd')).toBe('.._.._etc_passwd');
    expect(sanitizeFilename('file\u0000name\u202E.exe')).toBe('filename.exe');
    expect(sanitizeFilename('   ')).toBe('unnamed-file');
  });

  it('performs constant-time hex comparison case-insensitively', () => {
    expect(constantTimeHexEqual('AABBCC', 'aabbcc')).toBe(true);
    expect(constantTimeHexEqual('aabbcc', 'aabbcd')).toBe(false);
    expect(constantTimeHexEqual('', '')).toBe(false);
  });

  it('formats byte sizes and normalizes unknown errors', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1024)).toBe('1.00 KB');
    const normalized = normalizeError('raw string error', 'INVALID_INPUT', 'Fallback message');
    expect(normalized).toBeInstanceOf(AppError);
    expect(normalized.code).toBe('INVALID_INPUT');
  });
});
