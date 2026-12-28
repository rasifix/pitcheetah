// Resolve relative imports, re-exports and literal dynamic imports with TypeScript.
import ts from 'typescript';
import path from 'node:path';
import { checkComponentDesign } from './check-component-design.mjs';

const layers = {
  'components/ui': [],
  'components/domain': ['components/ui', 'i18n'],
  'components/layout': ['components/ui', 'components/domain', 'i18n', 'features', 'api'],
  features: ['components/ui', 'components/domain', 'i18n', 'api'],
  pages: ['components/ui', 'components/domain', 'components/layout', 'i18n', 'api', 'features'],
  api: [],
  i18n: [],
};

// Ratcheted legacy import exceptions. Never add new entries; remove once compliant.
const LEGACY_DEEP_FEATURE_IMPORTS = new Set([
  'components/layout/EmailVerificationBanner.tsx->features/auth/VerifyEmailModal.tsx',
  'pages/AddTournamentWizardPage.tsx->features/tournament-wizard/TournamentWizard.tsx',
  'pages/DemoVisitorPage.tsx->features/public-tournament/PublicTournamentSchedule.tsx',
  'pages/EventWizardPage.tsx->features/auth/VerifyEmailModal.tsx',
  'pages/EventWizardPage.tsx->features/event-wizard/EventDetailsStep.tsx',
  'pages/EventWizardPage.tsx->features/event-wizard/useEventWizard.ts',
  'pages/EventWorkspacePage.tsx->features/event-workspace/EventWorkspace.tsx',
  'pages/PublicDirectoryPage.tsx->features/public-directory/DirectoryFilters.tsx',
  'pages/PublicDirectoryPage.tsx->features/public-directory/DirectoryResults.tsx',
  'pages/PublicDirectoryPage.tsx->features/public-directory/useDirectory.ts',
  'pages/PublicTournamentPage.tsx->features/public-tournament/PublicTournamentSchedule.tsx',
  'pages/PublicTournamentPage.tsx->features/regulations/TournamentRules.tsx',
  'pages/RegulationsPage.tsx->features/regulations/RegulationsOverview.tsx',
  'pages/RegulationsPage.tsx->features/regulations/TournamentRules.tsx',
  'pages/ScorekeeperPage.tsx->features/scorekeeper/ScorekeeperWorkspace.tsx',
  'pages/TeamRegistrationPage.tsx->features/team-registration/RegistrationForm.tsx',
  'pages/TournamentManagePage.tsx->features/tournament-manage/TournamentManage.tsx',
  'pages/TrainerPortalPage.tsx->features/trainer/RegistrationPortal.tsx',
  'pages/TrainerWorkspacePage.tsx->features/trainer/SavedTeams.tsx',
  'pages/TrainerWorkspacePage.tsx->features/trainer/TrainerRegistrations.tsx',
]);

const LEGACY_UI_CROSS_CSS = new Set([
  'components/ui/DropdownMenu.tsx->./Button.module.css',
  'components/ui/NavUserStatus.tsx->./Button.module.css',
  'components/ui/ScoreStepper.tsx->./Button.module.css',
]);

const LEGACY_TYPE_ONLY_QUERY_HOOK_IMPORTS = new Set([
  'features/scorekeeper/ScorekeeperMatchGrid.tsx',
]);

const seenDeepFeatureImports = new Set();
const seenUiCrossCss = new Set();
const seenTypeOnlyQueryHooks = new Set();

const layer = file => Object.keys(layers).find(key => file.startsWith(key + '/'));
const graph = new Map();
const root = path.resolve('src');
const options = { moduleResolution: ts.ModuleResolutionKind.Bundler };
const cache = ts.createModuleResolutionCache(root, x => x, options);

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

function check(file, name, node) {
  const from = layer(file);
  const reject = reason => fail(`${file} → ${name}: ${reason}`);
  if (name.startsWith('@tanstack/react-query') && !['api/queries.ts', 'App.tsx'].includes(file))
    reject('Use api/queries hooks');
  if (!name.startsWith('.')) {
    if (from === 'components/ui' && name !== 'react') {
      const link = name === 'react-router-dom' && /^components\/ui\/(PageHeader|NavigationBar|NavUserStatus)\.tsx$/.test(file)
        && node.importClause && !node.importClause.name
        && node.importClause.namedBindings?.elements?.every(e => (e.propertyName ?? e.name).text === 'Link');
      if (!link) reject('UI primitives may only depend on React and local UI');
    }
    if (from === 'components/domain' && name !== 'react' && !/^@pitcheetah\/shared(\/|$)/.test(name))
      reject('Keep domain views presentational');
    return;
  }
  if (from === 'components/ui' && name.endsWith('.module.css')) {
    const expected = `./${path.basename(file, path.extname(file))}.module.css`;
    if (name !== expected) {
      const key = `${file}->${name}`;
      if (LEGACY_UI_CROSS_CSS.has(key)) seenUiCrossCss.add(key);
      else reject(`UI primitive may only import its own CSS module (${expected})`);
    }
  }
  const resolved = ts.resolveModuleName(name, path.join(root, file), options, ts.sys, cache).resolvedModule;
  const target = (resolved ? path.relative(root, resolved.resolvedFileName) : path.normalize(path.join(path.dirname(file), name)))
    .split(path.sep)
    .join('/');
  const to = layer(target);
  if (resolved && !node.importClause?.isTypeOnly && !node.isTypeOnly) graph.get(file).push(target);

  if (file.endsWith('.tsx') && target === 'api/queries.ts' && node.importClause?.namedBindings && ts.isNamedImports(node.importClause.namedBindings)) {
    const typeOnlyHook = node.importClause.namedBindings.elements.some(
      el => (node.importClause.isTypeOnly || el.isTypeOnly) && /^use[A-Z]/.test((el.propertyName ?? el.name).text),
    );
    if (typeOnlyHook) {
      if (LEGACY_TYPE_ONLY_QUERY_HOOK_IMPORTS.has(file)) seenTypeOnlyQueryHooks.add(file);
      else reject('Do not import query/mutation hooks as types for component props; define an explicit DTO/input type');
    }
  }

  if (from === 'components/domain' && target === 'api/types.ts'
      && /^components\/domain\/TournamentFormFields\.tsx$/.test(file)
      && node.importClause?.isTypeOnly && node.importClause.namedBindings?.elements?.every(e =>
        (e.propertyName ?? e.name).text === 'CreateTournamentInput')) return;
  if (from && from !== to && !layers[from].includes(to)) reject('Disallowed layer dependency');

  if (to === 'features' && !/^features\/[^/]+\/index\.ts$/.test(target)) {
    const isSameFeature = from === 'features' && file.split('/')[1] === target.split('/')[1];
    if (!isSameFeature && (from === 'features' || from === 'components/layout' || from === 'pages')) {
      const key = `${file}->${target}`;
      if (LEGACY_DEEP_FEATURE_IMPORTS.has(key)) seenDeepFeatureImports.add(key);
      else reject('Import the feature public index (features/<name>/index.ts)');
    }
  }
}

for (const filename of ts.sys.readDirectory(root, ['.ts', '.tsx'])) {
  const file = path.relative(root, filename).split(path.sep).join('/');
  if (/__tests__\/|\.(spec|test)\.tsx?$|\.d\.ts$/.test(file)) continue;
  graph.set(file, []);
  const source = ts.createSourceFile(filename, ts.sys.readFile(filename), ts.ScriptTarget.Latest);
  function visit(node) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier)
      check(file, node.moduleSpecifier.text, node);
    if (ts.isCallExpression(node)) {
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword && ts.isStringLiteralLike(node.arguments[0]))
        check(file, node.arguments[0].text, node);
      if (node.expression.getText(source) === 'fetch' && file !== 'api/client.ts')
        fail(file + ': Use api/client for HTTP');
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

const done = new Set();
function walk(file, stack = []) {
  if (stack.includes(file)) return fail('Import cycle: ' + [...stack, file].join(' → '));
  if (done.has(file)) return;
  for (const next of graph.get(file) ?? []) walk(next, [...stack, file]);
  done.add(file);
}
for (const file of graph.keys()) walk(file);

for (const key of LEGACY_DEEP_FEATURE_IMPORTS) {
  if (!seenDeepFeatureImports.has(key)) fail(`Stale legacy exception in LEGACY_DEEP_FEATURE_IMPORTS: "${key}" — remove it.`);
}
for (const key of LEGACY_UI_CROSS_CSS) {
  if (!seenUiCrossCss.has(key)) fail(`Stale legacy exception in LEGACY_UI_CROSS_CSS: "${key}" — remove it.`);
}
for (const key of LEGACY_TYPE_ONLY_QUERY_HOOK_IMPORTS) {
  if (!seenTypeOnlyQueryHooks.has(key)) fail(`Stale legacy exception in LEGACY_TYPE_ONLY_QUERY_HOOK_IMPORTS: "${key}" — remove it.`);
}

checkComponentDesign(root, fail);
