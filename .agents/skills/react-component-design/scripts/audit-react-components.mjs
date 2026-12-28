#!/usr/bin/env node
// Diagnostic audit script for React components in apps/web/src.
// Usage:
//   node .agents/skills/react-component-design/scripts/audit-react-components.mjs
//   node .agents/skills/react-component-design/scripts/audit-react-components.mjs apps/web/src/features/speaker/SpeakerView.tsx
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const repoRoot = path.resolve(import.meta.dirname, '../../../../');
const require = createRequire(path.join(repoRoot, 'package.json'));
const ts = require('typescript');

const webSrc = path.join(repoRoot, 'apps/web/src');
const CALC_METHODS = new Set(['filter', 'reduce', 'sort', 'find', 'some', 'every', 'flatMap']);

const inputPaths = process.argv.slice(2);
const targets =
  inputPaths.length > 0
    ? inputPaths.map((p) => path.resolve(p))
    : ts.sys
        .readDirectory(webSrc, ['.ts', '.tsx'])
        .filter((f) => !/__tests__\/|\.(spec|test)\.tsx?$|\.d\.ts$/.test(f))
        .sort();

const rows = [];

for (const filePath of targets) {
  if (!fs.existsSync(filePath) || !filePath.endsWith('.tsx')) continue;
  const src = fs.readFileSync(filePath, 'utf8');
  const sf = ts.createSourceFile(filePath, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const rel = path.relative(webSrc, filePath).split(path.sep).join('/');
  const nonBlankLines = src
    .split('\n')
    .filter((l) => {
      const t = l.trim();
      return t && !t.startsWith('//') && !t.startsWith('*') && !t.startsWith('/*');
    }).length;

  const localTypes = new Map();
  sf.forEachChild((node) => {
    if (ts.isInterfaceDeclaration(node)) {
      localTypes.set(
        node.name.text,
        node.members.filter((m) => ts.isPropertySignature(m) && m.name).map((m) => m.name.getText(sf)),
      );
    } else if (ts.isTypeAliasDeclaration(node) && ts.isTypeLiteralNode(node.type)) {
      localTypes.set(
        node.name.text,
        node.type.members.filter((m) => ts.isPropertySignature(m) && m.name).map((m) => m.name.getText(sf)),
      );
    }
  });

  const inspectComponent = (name, fnNode) => {
    const firstParam = fnNode.parameters?.[0];
    let props = [];
    if (firstParam?.type) {
      if (ts.isTypeReferenceNode(firstParam.type)) {
        props = localTypes.get(firstParam.type.typeName.getText(sf)) ?? [];
      } else if (ts.isTypeLiteralNode(firstParam.type)) {
        props = firstParam.type.members
          .filter((m) => ts.isPropertySignature(m) && m.name)
          .map((m) => m.name.getText(sf));
      }
    }
    if (props.length === 0 && firstParam && ts.isObjectBindingPattern(firstParam.name)) {
      props = firstParam.name.elements
        .filter((el) => !el.dotDotDotToken)
        .map((el) => (el.propertyName ?? el.name).getText(sf));
    }

    const hooks = [];
    let calcOps = 0;
    let effects = 0;
    let states = 0;
    const visit = (n) => {
      if (ts.isCallExpression(n)) {
        const callee = n.expression.getText(sf).split('.').pop();
        if (/^use[A-Z]/.test(callee)) {
          hooks.push(callee);
          if (callee === 'useEffect') effects++;
          if (callee === 'useState' || callee === 'useReducer') states++;
        }
        if (ts.isPropertyAccessExpression(n.expression) && CALC_METHODS.has(n.expression.name.text)) {
          calcOps++;
        }
      } else if (ts.isNewExpression(n)) {
        const ctor = n.expression.getText(sf);
        if (ctor === 'Map' || ctor === 'Set') calcOps++;
      }
      ts.forEachChild(n, visit);
    };
    visit(fnNode);

    const flags = [];
    if (props.length > 5) flags.push(`props:${props.length}`);
    if (calcOps > 4) flags.push(`calc:${calcOps}`);
    if (effects > 0) flags.push(`effect:${effects}`);
    if (rel.startsWith('pages/') && states > 2) flags.push(`pageState:${states}`);
    if (/ReturnType\s*<\s*typeof\s+use[A-Z]/.test(src)) flags.push('hookReturnType');

    rows.push({
      file: rel,
      name,
      lines: nonBlankLines,
      props: props.length,
      states,
      effects,
      calcOps,
      flags,
    });
  };

  sf.forEachChild((node) => {
    if (ts.isFunctionDeclaration(node) && node.name && /^[A-Z]/.test(node.name.text)) {
      inspectComponent(node.name.text, node);
    } else if (ts.isVariableStatement(node)) {
      for (const decl of node.declarationList.declarations) {
        if (ts.isIdentifier(decl.name) && /^[A-Z]/.test(decl.name.text) && decl.initializer) {
          const fn =
            ts.isArrowFunction(decl.initializer) || ts.isFunctionExpression(decl.initializer)
              ? decl.initializer
              : ts.isCallExpression(decl.initializer)
                ? decl.initializer.arguments.find((a) => ts.isArrowFunction(a) || ts.isFunctionExpression(a))
                : null;
          if (fn) inspectComponent(decl.name.text, fn);
        }
      }
    }
  });
}

const flagged = inputPaths.length > 0 ? rows : rows.filter((r) => r.flags.length > 0);
flagged.sort((a, b) => b.props - a.props || b.calcOps - a.calcOps || b.lines - a.lines);

if (flagged.length === 0) {
  console.log('No React component design hotspots found.');
} else {
  for (const r of flagged) {
    const flagStr = r.flags.length ? ` [${r.flags.join(', ')}]` : '';
    console.log(
      `${String(r.lines).padStart(3)}L | p:${String(r.props).padStart(2)} st:${r.states} ef:${r.effects} calc:${String(r.calcOps).padStart(2)} | ${r.file}::${r.name}${flagStr}`,
    );
  }
}
