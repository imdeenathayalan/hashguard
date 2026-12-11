import { describe, expect, it } from 'vitest';
import { compareFilesByHash, verifyFileHash } from '@/lib/crypto';
import { AppError } from '@/lib/utils';

const ABC_SHA256 = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';

describe('File verification and comparison', () => {
  it('returns match when file SHA-256 equals expected hash (case-insensitive)', async () => {
    const file = new File(['abc'], 'payload.bin');
    const result = await verifyFileHash(file, ABC_SHA256.toUpperCase(), 'SHA-256');

    expect(result.isMatch).toBe(true);
    expect(result.status).toBe('match');
    expect(result.actualHash).toBe(ABC_SHA256);
    expect(result.fileName).toBe('payload.bin');
  });

  it('returns mismatch when file SHA-256 differs from expected hash', async () => {
    const file = new File(['abcd'], 'payload.bin');
    const result = await verifyFileHash(file, ABC_SHA256, 'SHA-256');

    expect(result.isMatch).toBe(false);
    expect(result.status).toBe('mismatch');
  });

  it('throws INVALID_INPUT for malformed expected hashes', async () => {
    const file = new File(['abc'], 'payload.bin');
    await expect(verifyFileHash(file, '1234', 'SHA-256')).rejects.toBeInstanceOf(AppError);
  });

  it('compares two files by cryptographic digest regardless of filename', async () => {
    const fileA = new File(['abc'], 'alpha.txt');
    const fileB = new File(['abc'], 'beta.txt');
    const same = await compareFilesByHash(fileA, fileB, 'SHA-256');

    expect(same.isIdentical).toBe(true);
    expect(same.fileAHash).toBe(same.fileBHash);

    const fileC = new File(['abd'], 'alpha.txt');
    const different = await compareFilesByHash(fileA, fileC, 'SHA-256');

    expect(different.isIdentical).toBe(false);
    expect(different.fileAHash).not.toBe(different.fileBHash);
  });
});
