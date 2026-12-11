import {
  AppError,
  constantTimeHexEqual,
  isValidHexHash,
  normalizeHexHash,
  sanitizeFilename,
} from '@/lib/utils';
import type { FileComparisonResult, FileVerificationResult, HashAlgorithm } from '@/types';
import { hashFile, type HashFileOptions } from './hash';

/**
 * Verifies a file against an expected hexadecimal digest.
 */
export async function verifyFileHash(
  file: File,
  expectedHash: string,
  algorithm: HashAlgorithm = 'SHA-256',
  options?: HashFileOptions
): Promise<FileVerificationResult> {
  const sanitizedName = sanitizeFilename(file.name);
  const normalizedExpected = normalizeHexHash(expectedHash);

  if (!isValidHexHash(normalizedExpected, algorithm)) {
    throw new AppError(
      'INVALID_INPUT',
      `Expected ${algorithm} hash must be a valid hexadecimal string.`
    );
  }

  const result = await hashFile(file, algorithm, options);
  const isMatch = constantTimeHexEqual(result.digestHex, normalizedExpected);

  return {
    fileName: sanitizedName,
    fileSize: file.size,
    algorithm,
    actualHash: result.digestHex,
    expectedHash: normalizedExpected,
    status: isMatch ? 'match' : 'mismatch',
    isMatch,
    durationMs: result.durationMs,
    verifiedAt: result.createdAt,
  };
}

/**
 * Compares two files solely by their cryptographic digests (never by filename or size).
 */
export async function compareFilesByHash(
  fileA: File,
  fileB: File,
  algorithm: HashAlgorithm = 'SHA-256',
  options?: HashFileOptions
): Promise<FileComparisonResult> {
  const resultA = await hashFile(fileA, algorithm, options);
  const resultB = await hashFile(fileB, algorithm, options);

  const isIdentical = constantTimeHexEqual(resultA.digestHex, resultB.digestHex);

  return {
    fileAName: sanitizeFilename(fileA.name),
    fileASize: fileA.size,
    fileAHash: resultA.digestHex,
    fileBName: sanitizeFilename(fileB.name),
    fileBSize: fileB.size,
    fileBHash: resultB.digestHex,
    algorithm,
    isIdentical,
    comparedAt: new Date().toISOString(),
  };
}
