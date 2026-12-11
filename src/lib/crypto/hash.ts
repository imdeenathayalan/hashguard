import {
  createMD5,
  createSHA1,
  createSHA256,
  createSHA384,
  createSHA512,
  type IHasher,
} from 'hash-wasm';
import { AppError, bufferToHex, isSupportedAlgorithm, normalizeError } from '@/lib/utils';
import type { HashAlgorithm, HashProgress, HashResult } from '@/types';

const DEFAULT_CHUNK_SIZE = 2 * 1024 * 1024; // 2 MiB chunks for memory-efficient streaming
const STREAMING_THRESHOLD_BYTES = 4 * 1024 * 1024; // Use Web Crypto directly for small files <= 4 MiB

/**
 * Checks whether the browser/runtime exposes Web Crypto SubtleCrypto.
 */
export function isWebCryptoAvailable(): boolean {
  return (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.subtle !== 'undefined' &&
    typeof globalThis.crypto.subtle.digest === 'function'
  );
}

async function createStreamingHasher(algorithm: HashAlgorithm): Promise<IHasher> {
  switch (algorithm) {
    case 'MD5':
      return createMD5();
    case 'SHA-1':
      return createSHA1();
    case 'SHA-256':
      return createSHA256();
    case 'SHA-384':
      return createSHA384();
    case 'SHA-512':
      return createSHA512();
  }
}

async function readBlobAsArrayBuffer(blob: Blob): Promise<ArrayBuffer> {
  if (typeof blob.arrayBuffer === 'function') {
    return blob.arrayBuffer();
  }

  return new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
      } else {
        reject(new Error('FileReader did not produce an ArrayBuffer.'));
      }
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error('Failed to read Blob via FileReader.'));
    };
    reader.readAsArrayBuffer(blob);
  });
}

function assertSupportedAlgorithm(algorithm: string): asserts algorithm is HashAlgorithm {
  if (!isSupportedAlgorithm(algorithm)) {
    throw new AppError('UNSUPPORTED_ALGORITHM', `Unsupported hash algorithm: ${algorithm}`);
  }
}

/**
 * Computes a cryptographic digest for a raw ArrayBuffer or Uint8Array.
 * Uses Web Crypto API for SHA-* algorithms and hash-wasm for MD5.
 */
export async function hashBuffer(
  data: ArrayBuffer | Uint8Array,
  algorithm: HashAlgorithm
): Promise<HashResult> {
  assertSupportedAlgorithm(algorithm);

  const bytes = new Uint8Array(data);
  const start = performance.now();

  if (algorithm === 'MD5') {
    try {
      const hasher = await createMD5();
      hasher.init();
      hasher.update(bytes);
      const digestHex = hasher.digest('hex');
      return {
        algorithm,
        digestHex,
        byteLength: bytes.byteLength,
        durationMs: Math.max(0, performance.now() - start),
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      throw normalizeError(error, 'CRYPTO_HASH_FAILED', 'Failed to compute MD5 digest.');
    }
  }

  if (!isWebCryptoAvailable()) {
    throw new AppError(
      'CRYPTO_UNAVAILABLE',
      'Web Crypto API (SubtleCrypto) is unavailable in this environment. Use HTTPS or localhost.'
    );
  }

  try {
    const digestBuffer = await globalThis.crypto.subtle.digest(algorithm, bytes);
    return {
      algorithm,
      digestHex: bufferToHex(digestBuffer),
      byteLength: bytes.byteLength,
      durationMs: Math.max(0, performance.now() - start),
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    throw normalizeError(
      error,
      'CRYPTO_HASH_FAILED',
      `Failed to compute ${algorithm} digest using Web Crypto API.`
    );
  }
}

/**
 * Computes a cryptographic digest for UTF-8 encoded text.
 */
export async function hashText(text: string, algorithm: HashAlgorithm): Promise<HashResult> {
  const encoded = new TextEncoder().encode(text);
  return hashBuffer(encoded, algorithm);
}

export interface HashFileOptions {
  readonly chunkSize?: number;
  readonly signal?: AbortSignal;
  readonly onProgress?: (progress: HashProgress) => void;
}

/**
 * Computes a cryptographic digest for a File or Blob.
 * Uses streaming chunked hashing via hash-wasm for MD5 and large files (> 4 MiB)
 * to keep memory bounded and report progress without blocking the UI thread.
 */
export async function hashFile(
  file: Blob,
  algorithm: HashAlgorithm,
  options: HashFileOptions = {}
): Promise<HashResult> {
  assertSupportedAlgorithm(algorithm);

  const { chunkSize = DEFAULT_CHUNK_SIZE, signal, onProgress } = options;

  if (signal?.aborted) {
    throw new AppError('HASH_CANCELLED', 'File hashing was cancelled.');
  }

  if (!(file instanceof Blob)) {
    throw new AppError('INVALID_INPUT', 'Expected a valid File or Blob object.');
  }

  // Use native Web Crypto directly for small SHA-* files when Web Crypto is available
  if (algorithm !== 'MD5' && file.size <= STREAMING_THRESHOLD_BYTES && isWebCryptoAvailable()) {
    try {
      const buffer = await readBlobAsArrayBuffer(file);
      if (signal?.aborted) {
        throw new AppError('HASH_CANCELLED', 'File hashing was cancelled.');
      }
      const result = await hashBuffer(buffer, algorithm);
      onProgress?.({
        bytesProcessed: file.size,
        totalBytes: file.size,
        percentage: 100,
      });
      return result;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw normalizeError(error, 'FILE_READ_FAILED', 'Unable to read file contents for hashing.');
    }
  }

  // Streaming chunked hashing for MD5 and large files
  const start = performance.now();
  const totalBytes = file.size;

  try {
    const hasher = await createStreamingHasher(algorithm);
    hasher.init();

    if (totalBytes === 0) {
      onProgress?.({ bytesProcessed: 0, totalBytes: 0, percentage: 100 });
      return {
        algorithm,
        digestHex: hasher.digest('hex'),
        byteLength: 0,
        durationMs: Math.max(0, performance.now() - start),
        createdAt: new Date().toISOString(),
      };
    }

    let offset = 0;
    while (offset < totalBytes) {
      if (signal?.aborted) {
        throw new AppError('HASH_CANCELLED', 'File hashing was cancelled.');
      }

      const end = Math.min(offset + chunkSize, totalBytes);
      const slice = file.slice(offset, end);
      const chunkBuffer = await readBlobAsArrayBuffer(slice);
      hasher.update(new Uint8Array(chunkBuffer));
      offset = end;

      onProgress?.({
        bytesProcessed: offset,
        totalBytes,
        percentage: Math.round((offset / totalBytes) * 100),
      });

      // Yield to the event loop between chunks to keep UI responsive
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 0);
      });
    }

    return {
      algorithm,
      digestHex: hasher.digest('hex'),
      byteLength: totalBytes,
      durationMs: Math.max(0, performance.now() - start),
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw normalizeError(error, 'FILE_READ_FAILED', 'Failed while streaming file for hashing.');
  }
}
