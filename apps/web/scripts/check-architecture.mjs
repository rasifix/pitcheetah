// Resolve relative imports, re-exports and literal dynamic imports with TypeScript.
import ts from 'typescript';
import path from 'node:path';

const layers = {
  'components/ui': [],
  'components/domain': ['components/ui', 'i18n'],
  'components/layout': ['components/ui', 'components/domain', 'i18n', 'features', 'api'],
  features: ['components/ui', 'components/domain', 'i18n', 'api'],
  pages: ['components/ui', 'components/domain', 'components/layout', 'i18n', 'api', 'features'],
  api: [],
  i18n: [],
};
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
  const resolved = ts.resolveModuleName(name, path.join(root, file), options, ts.sys, cache).resolvedModule;
  const target = resolved ? path.relative(root, resolved.resolvedFileName) : path.normalize(path.join(path.dirname(file), name));
  const to = layer(target);
  if (resolved && !node.importClause?.isTypeOnly && !node.isTypeOnly) graph.get(file).push(target);
  if (from === 'components/domain' && target === 'api/types.ts'
      && /^components\/domain\/TournamentFormFields\.tsx$/.test(file)
      && node.importClause?.isTypeOnly && node.importClause.namedBindings?.elements?.every(e =>
        (e.propertyName ?? e.name).text === 'CreateTournamentInput')) return;
  if (from && from !== to && !layers[from].includes(to)) reject('Disallowed layer dependency');
  if (from === 'features' && to === 'features' && file.split('/')[1] !== target.split('/')[1]
      && !/^features\/[^/]+\/index\.ts$/.test(target)) reject('Import the feature public index');
}

for (const filename of ts.sys.readDirectory(root, ['.ts', '.tsx'])) {
  const file = path.relative(root, filename);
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
