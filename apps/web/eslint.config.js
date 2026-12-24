import ts from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';

const limit = max => ['error', { max, skipBlankLines: true, skipComments: true }];
// Reduce these limits after extraction. Remove entries once compliant.
const ceilings = {
  'src/components/domain/SwissAssociationMapFilter.tsx': 316,
  'src/components/domain/TournamentFormFields.tsx': 407,
  'src/pages/PublicEventPage.tsx': 214,
  'src/pages/PublicTournamentPage.tsx': 261,
  'src/pages/SpeakerPage.tsx': 401,
  'src/pages/TrainerReceiptPage.tsx': 216,
  'src/pages/TvDisplayPage.tsx': 235
};

export default [
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { parser: ts.parser },
    plugins: { 'react-hooks': hooks, '@typescript-eslint': ts.plugin },
    rules: {
      ...hooks.configs.recommended.rules,
      'react-hooks/exhaustive-deps': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  ...Object.entries({
    'src/{components,features}/**/*.tsx': 300,
    'src/components/ui/**/*.tsx': 250,
    'src/pages/**/*.tsx': 200,
    'src/**/use[A-Z]*.{ts,tsx}': 250,
    ...ceilings,
  }).map(([pattern, max]) => ({
    files: [pattern],
    ignores: ['**/__tests__/**', '**/*.{test,spec}.{ts,tsx}'],
    rules: { 'max-lines': limit(max) },
  })),
];
