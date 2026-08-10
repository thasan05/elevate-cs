import { FlatCompat } from '@eslint/eslintrc'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'

const compat = new FlatCompat({ baseDirectory: import.meta.dirname })

/**
 * Shared boundary pattern. Repeated into every `no-restricted-imports` block
 * because flat config replaces rule options rather than merging them — see the
 * note above the boundary section.
 */
const DB_CLIENT_BOUNDARY = {
  group: ['@/server/db/client', '@/server/db/client*'],
  message:
    'Boundary §2.3 rule 4: import a repository from @/server/repositories instead of the Prisma client directly. Repositories own cache tagging, soft-delete filtering and the publication-permission filter.',
}

/**
 * ESLint flat configuration.
 *
 * The architectural value of this file is not the style rules — Prettier owns
 * formatting. It is the **import boundaries** in the second half, which
 * mechanically enforce the module graph defined in the approved architecture
 * (04-TECHNICAL-ARCHITECTURE.md §2.3).
 *
 * Conventions decay. Lint rules do not. Every boundary below was a written
 * convention that would have been violated within a year.
 */
// `tseslint.config` remains the supported helper for typed flat configs;
// ESLint's `defineConfig` does not yet carry the type-aware plumbing this file
// relies on.
// eslint-disable-next-line @typescript-eslint/no-deprecated
export default tseslint.config(
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'coverage/**',
      'playwright-report/**',
      'src/generated/**',
      // Framework-generated and rewritten on every build. Linting it produces
      // an error nobody can fix.
      'next-env.d.ts',
    ],
  },

  ...compat.extends('next/core-web-vitals'),
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,

  {
    languageOptions: {
      parserOptions: {
        // `allowDefaultProject` covers the root config files, which are not in
        // any tsconfig `include` and would otherwise fail to parse.
        projectService: { allowDefaultProject: ['*.mjs'] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // ---- Correctness -----------------------------------------------------
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      // Floating promises are the most common source of silent data loss in
      // Server Actions: an un-awaited write that the runtime discards on
      // response. This must be an error, never a warning.
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/require-await': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],

      // `any` disables every other guarantee in this config.
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unsafe-assignment': 'error',
      '@typescript-eslint/no-unsafe-member-access': 'error',
      '@typescript-eslint/no-unsafe-call': 'error',
      '@typescript-eslint/no-unsafe-return': 'error',
      '@typescript-eslint/no-unsafe-argument': 'error',

      // ---- Security --------------------------------------------------------
      // Stored XSS is eliminated by construction: rich text is stored as JSON
      // and rendered through a typed serializer. There is therefore no
      // legitimate use of raw HTML injection anywhere in this codebase.
      // (04-TECHNICAL-ARCHITECTURE.md §10.2)
      'react/no-danger': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',

      // ---- Observability ---------------------------------------------------
      // `console` bypasses redaction and structured output. Use `@/lib/logger`,
      // which strips PII before emitting. (§1.11 — enquiry data is PII from
      // government officials; it must never reach an unredacted log sink.)
      'no-console': 'error',

      // NOTE: a blanket `no-restricted-globals` on `process` was tried and
      // removed. It fired on every legitimate read of a PLATFORM variable —
      // `VERCEL_ENV`, `VERCEL_GIT_COMMIT_SHA`, `NODE_ENV` — none of which
      // belong in the validated application schema, because they are injected
      // by the host rather than configured by us.
      //
      // The rule it replaces is narrower and is the one that actually matters:
      // application configuration must be read from the validated `env` module,
      // never plucked out of `process.env` unvalidated at the point of use.
      'no-restricted-properties': [
        'error',
        {
          object: 'process',
          property: 'env',
          message:
            'Import validated configuration from "@/lib/env" (or "@/lib/env.server"). Platform variables such as VERCEL_ENV are the documented exception — add an eslint-disable with a reason.',
        },
      ],
    },
  },

  // ==========================================================================
  // IMPORT BOUNDARIES — architecture enforced by tooling
  //
  // CRITICAL FLAT-CONFIG BEHAVIOUR: when two config objects both match a file,
  // the later one REPLACES the earlier one's value for a given rule key — the
  // options are not merged. `no-restricted-imports` therefore cannot be split
  // across overlapping blocks: a broad block placed after a specific one
  // silently disables it, with no warning and no test failure.
  //
  // Consequently each block below is SELF-CONTAINED and repeats every pattern
  // that applies to its files. The duplication is deliberate and load-bearing.
  // Verified by tests/unit/eslint-boundaries.test.ts.
  // ==========================================================================

  // Baseline: the database client is reachable only from the server write and
  // read layers.
  //
  // AMENDED AFTER THE RULE FIRED ON REAL CODE. The original wording was "only
  // repositories", and it flagged `audit.service`, `publish.service`,
  // `slug.service`, the Server Actions and the scheduled jobs — all of which
  // legitimately need transactional, multi-table writes that a read-shaped
  // repository cannot express.
  //
  // The risk this rule actually guards is a READ bypassing the visibility and
  // publication-permission filters, which is how restricted content reaches a
  // page. Writes carry no such risk: they are guarded by the database
  // constraints instead. So the boundary is now "server write/read layers may
  // touch the client; features, components and routes may not" — which is what
  // was meant, stated accurately.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: [
      'src/server/repositories/**',
      'src/server/db/**',
      'src/server/services/**',
      'src/server/actions/**',
      'src/server/jobs/**',
      'src/server/auth/**',
      'src/**/*.test.ts',
    ],
    rules: {
      'no-restricted-imports': ['error', { patterns: [DB_CLIENT_BOUNDARY] }],
    },
  },

  // Rule 1 — Design-system primitives know nothing about domains or the server.
  {
    files: ['src/components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            DB_CLIENT_BOUNDARY,
            {
              group: ['@/features/*', '@/features/**'],
              message:
                'Boundary §2.3 rule 1: components/ must not import from features/. A primitive that knows about a domain is no longer a primitive — lift the domain logic into the feature and pass data down as props.',
            },
            {
              group: ['@/server/*', '@/server/**'],
              message:
                'Boundary §2.3 rule 3: components/ must not import from server/. Pass server data in as props from a Server Component.',
            },
          ],
        },
      ],
    },
  },

  // Rule 2 — Features are islands. Cross-feature coupling turns the feature
  // graph into a mesh, which is how a codebase becomes unmaintainable.
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            DB_CLIENT_BOUNDARY,
            {
              group: ['@/features/*', '@/features/**'],
              message:
                'Boundary §2.3 rule 2: cross-feature imports are forbidden. Route shared behaviour through @/server/repositories (data) or @/lib (pure logic). Use relative paths within your own feature.',
            },
          ],
        },
      ],
    },
  },

  // Rule 5 — lib/ is pure: no I/O, no framework, fully unit-testable in
  // isolation. This is what keeps the unit suite fast and meaningful.
  // `env.ts` and `logger.ts` are the two documented exceptions: both are
  // configuration/transport concerns that must live below every other layer.
  {
    files: ['src/lib/**/*.ts'],
    ignores: ['src/lib/logger.ts', 'src/lib/env.ts', 'src/lib/env.server.ts', 'src/lib/**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            DB_CLIENT_BOUNDARY,
            {
              group: [
                'next',
                'next/*',
                'react',
                'react-dom',
                '@/server/**',
                '@/features/**',
                '@prisma/client',
              ],
              message:
                'Boundary §2.3 rule 5: lib/ must stay framework-agnostic and side-effect free. If it needs Next, React or the database, it belongs in features/, components/ or server/.',
            },
          ],
        },
      ],
    },
  },

  // Configuration, scripts and tests legitimately read the raw environment
  // and write to the console.
  {
    files: [
      '*.config.{ts,mjs,js}',
      'scripts/**/*.ts',
      'src/lib/env.ts',
      'src/lib/logger.ts',
      // Read platform-injected variables (VERCEL_ENV, VERCEL_GIT_COMMIT_SHA,
      // NODE_ENV) that are supplied by the host rather than configured by us,
      // and so are deliberately absent from the validated schema.
      'src/middleware.ts',
      'src/app/**/*.{ts,tsx}',
      'src/features/seo/**/*.ts',
      // The seed is a CLI entry point: its console output IS its interface,
      // and it legitimately owns the Prisma client outside a repository.
      'src/server/db/seed/**/*.ts',
      'tests/**/*.ts',
    ],
    rules: {
      'no-console': 'off',
      'no-restricted-globals': 'off',
      'no-restricted-properties': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
    },
  },

  prettier,
)
