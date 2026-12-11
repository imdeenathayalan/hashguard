export type HashAlgorithm = 'MD5' | 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512';

export type SecurityLevel = 'legacy' | 'recommended';

export interface AlgorithmMetadata {
  readonly id: HashAlgorithm;
  readonly label: string;
  readonly bitLength: number;
  readonly hexLength: number;
  readonly securityLevel: SecurityLevel;
  readonly engine: 'web-crypto' | 'hash-wasm';
  readonly description: string;
  readonly warning?: string;
}

export interface HashResult {
  readonly algorithm: HashAlgorithm;
  readonly digestHex: string;
  readonly byteLength: number;
  readonly durationMs: number;
  readonly createdAt: string;
}

export type VerificationStatus =
  'idle' | 'processing' | 'match' | 'mismatch' | 'invalid-hash' | 'error';

export interface FileVerificationResult {
  readonly fileName: string;
  readonly fileSize: number;
  readonly algorithm: HashAlgorithm;
  readonly actualHash: string;
  readonly expectedHash: string;
  readonly status: VerificationStatus;
  readonly isMatch: boolean;
  readonly durationMs: number;
  readonly verifiedAt: string;
}

export interface FileComparisonResult {
  readonly fileAName: string;
  readonly fileASize: number;
  readonly fileAHash: string;
  readonly fileBName: string;
  readonly fileBSize: number;
  readonly fileBHash: string;
  readonly algorithm: HashAlgorithm;
  readonly isIdentical: boolean;
  readonly comparedAt: string;
}

export interface HashProgress {
  readonly bytesProcessed: number;
  readonly totalBytes: number;
  readonly percentage: number;
}
