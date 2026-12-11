# HashGuard – Hash Generator & Verifier

**HashGuard** is a client-side cybersecurity utility for generating cryptographic digests, verifying file integrity against expected checksums, comparing files bit-for-bit via SHA-256, and maintaining a searchable local audit history.

All cryptographic operations run 100% locally in the browser—no files or text inputs are ever uploaded to external servers.

## Features

- **Overview Dashboard**: Live KPIs (hashes generated, files verified, supported algorithms, runtime engine status), quick-action cards, algorithm security status, and recent activity feed.
- **Hash Generator**:
  - Supports **SHA-256**, **SHA-512**, **SHA-384**, **SHA-1** (Web Crypto API), and **MD5** (`hash-wasm`).
  - Text (UTF-8) and File upload modes with drag-and-drop.
  - Memory-efficient 2 MiB chunked streaming with progress bar and cancellation (`AbortController`) for large files.
  - One-click copy, `.txt` checksum download, input validation, and clear legacy warnings for MD5 and SHA-1.
- **File Integrity Verifier**:
  - Computes SHA-256 of any local file and compares against an expected 64-character hex digest.
  - Real-time hex format validation and clear statuses (`Match`, `Mismatch`, `Invalid hash`, `Processing error`).
  - Downloadable verification report.
- **Hash Comparison**:
  - Compares two local files strictly by their SHA-256 cryptographic digests (never by filename or size).
  - Displays both sanitized filenames, file sizes, and a character-level diff when digests differ.
- **Local History**:
  - Persisted in browser `LocalStorage` with strict schema validation and safe recovery from corrupted payloads.
  - Search by label/digest, filter by algorithm, copy previous hashes, delete individual records, clear all (with confirmation modal), and export as **CSV** (formula-injection safe) or **JSON**.
- **Dark-First UI & Accessibility**:
  - Responsive sidebar + top navigation, dark-first theme with optional light mode, toast notifications, keyboard navigation, and WCAG AA contrast.

## Technology Stack

- **Frontend**: React 19, TypeScript (strict mode), Tailwind CSS v4, Lucide React
- **Cryptography**: Native Web Crypto API (`SubtleCrypto`) + `hash-wasm` (MD5 & chunked streaming)
- **Persistence**: Browser `LocalStorage`
- **Build & Test**: Vite, Vitest, Testing Library (`jsdom`)
- **Code Quality**: ESLint (`strictTypeChecked`), Prettier

## Installation

```bash
npm install
```

Optional environment configuration:

```bash
cp .env.example .env
```

## Development Commands

```bash
npm run dev           # Start Vite development server
npm run typecheck     # Run TypeScript strict checks (app & node configs)
npm run lint          # Run ESLint across the codebase
npm run format        # Format source files with Prettier
npm run format:check  # Verify Prettier formatting
```

## Testing

```bash
npm run test          # Run Vitest unit & integration test suite
npm run test:watch    # Run Vitest in watch mode
```

## Build & Deployment

```bash
npm run build         # Type-check and generate production bundle in dist/
npm run preview       # Preview the production build locally
```

### Deployment

`npm run build` outputs a static single-page application to `dist/`. Because HashGuard requires no backend:

- Deploy `dist/` to any static host (**Vercel**, **Netlify**, **Cloudflare Pages**, **GitHub Pages**, or an Nginx/Caddy static server).
- **HTTPS Requirement**: Browsers only expose `crypto.subtle` (Web Crypto API) in secure contexts (`https://` or `http://localhost`). Ensure production deployments serve over HTTPS.

## Security Considerations

- **Zero-Upload Architecture**: Files and text are processed exclusively in browser memory.
- **No Sensitive Input Persistence**: Raw text inputs and file contents are never stored in `LocalStorage`; only sanitized labels, sizes, timestamps, and resulting digests are saved.
- **Legacy Algorithm Warnings**: MD5 and SHA-1 are vulnerable to collision attacks and are clearly marked as legacy/deprecated for security-sensitive integrity checks. Use **SHA-256** or **SHA-512** for modern verification.
- **Constant-Time Comparison**: Hex comparisons use a constant-time XOR loop to avoid naive early-return timing differences at the application layer (noting that JS JIT engines do not provide hardware-level side-channel guarantees).
- **Filename & CSV Sanitization**: Displayed filenames strip control characters, Unicode bidirectional overrides, and path separators; CSV exports neutralize spreadsheet formula prefixes.
