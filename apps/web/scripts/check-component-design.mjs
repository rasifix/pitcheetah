// Deterministic React component-design & hygiene checks for apps/web/src.
// Invoked by check-architecture.mjs during `npm run lint`.
import path from 'node:path';
import ts from 'typescript';

const LIMITS = {
  maxPropsUi: 8,
  maxPropsDefault: 5,
  maxPageStateHooks: 2,
  maxPresentationalCalcOps: 4,
};

// Intentional guarded prop-change latches (React-documented alternative to useEffect).
const ALLOWED_RENDER_SET_STATE = new Set([
  'features/event-workspace/planner/EventSchedulePlanner.tsx::EventSchedulePlanner',
]);

const CALC_METHODS = new Set([
  'filter',
  'reduce',
  'sort',
  'find',
  'some',
  'every',
  'flatMap',
]);

function normalizeRel(root, filePath) {
  return path.relative(root, filePath).split(path.sep).join('/');
}

function getLayer(rel) {
  if (rel.startsWith('components/ui/')) return 'ui';
  if (rel.startsWith('components/domain/')) return 'domain';
  if (rel.startsWith('components/layout/')) return 'layout';
  if (rel.startsWith('features/')) return 'feature';
  if (rel.startsWith('pages/')) return 'page';
  return 'other';
}

function resolveRelativeImport(root, fromRel, specifier, options, cache) {
  if (!specifier.startsWith('.')) return null;
  const resolved = ts.resolveModuleName(
    specifier,
    path.join(root, fromRel),
    options,
    ts.sys,
    cache,
  ).resolvedModule;
  return resolved ? normalizeRel(root, resolved.resolvedFileName) : null;
}

function discoverQueryHooks(root) {
  const queriesPath = path.join(root, 'api/queries.ts');
  const text = ts.sys.readFile(queriesPath);
  const mutationHooks = new Set();
  const allApiHooks = new Set();
  if (!text) return { mutationHooks, allApiHooks };

  const sf = ts.createSourceFile(queriesPath, text, ts.ScriptTarget.Latest, true);
  sf.forEachChild((node) => {
    if (ts.isFunctionDeclaration(node) && node.name && /^use[A-Z]/.test(node.name.text)) {
      allApiHooks.add(node.name.text);
      let usesMutation = false;
      function scan(n) {
        if (ts.isCallExpression(n) && n.expression.getText(sf) === 'useMutation') {
          usesMutation = true;
        }
        ts.forEachChild(n, scan);
      }
      scan(node);
      if (usesMutation) mutationHooks.add(node.name.text);
    }
  });
  return { mutationHooks, allApiHooks };
}

function countTypeMembers(typeNode, sf, resolveType) {
  if (!typeNode) return null;
  if (ts.isTypeLiteralNode(typeNode)) {
    const names = new Set();
    for (const m of typeNode.members) {
      if (ts.isPropertySignature(m) && m.name) names.add(m.name.getText(sf));
    }
    return names;
  }
  if (ts.isIntersectionTypeNode(typeNode)) {
    const names = new Set();
    for (const t of typeNode.types) {
      const sub = countTypeMembers(t, sf, resolveType);
      if (sub) sub.forEach((x) => names.add(x));
    }
    return names.size > 0 ? names : null;
  }
  if (ts.isTypeReferenceNode(typeNode)) {
    const typeName = typeNode.typeName.getText(sf);
    if (typeName === 'Pick' && typeNode.typeArguments?.length === 2) {
      const keys = new Set();
      const collectKeys = (k) => {
        if (ts.isLiteralTypeNode(k) && ts.isStringLiteral(k.literal)) {
          keys.add(k.literal.text);
        } else if (ts.isUnionTypeNode(k)) {
          k.types.forEach(collectKeys);
        }
      };
      collectKeys(typeNode.typeArguments[1]);
      if (keys.size > 0) return keys;
    }
    return resolveType(typeName);
  }
  return null;
}

function collectTopLevelComponents(sf) {
  const components = [];
  sf.forEachChild((node) => {
    if (ts.isFunctionDeclaration(node) && node.name && /^[A-Z]/.test(node.name.text)) {
      components.push({ name: node.name.text, fnNode: node });
    } else if (ts.isVariableStatement(node)) {
      for (const decl of node.declarationList.declarations) {
        if (ts.isIdentifier(decl.name) && /^[A-Z]/.test(decl.name.text) && decl.initializer) {
          let fnNode = null;
          if (ts.isArrowFunction(decl.initializer) || ts.isFunctionExpression(decl.initializer)) {
            fnNode = decl.initializer;
          } else if (ts.isCallExpression(decl.initializer)) {
            fnNode = decl.initializer.arguments.find(
              (a) => ts.isArrowFunction(a) || ts.isFunctionExpression(a),
            ) ?? null;
          }
          if (fnNode) components.push({ name: decl.name.text, fnNode });
        }
      }
    }
  });
  return components;
}

export function checkComponentDesign(root, fail) {
  const options = { moduleResolution: ts.ModuleResolutionKind.Bundler };
  const cache = ts.createModuleResolutionCache(root, (x) => x, options);
  const { mutationHooks, allApiHooks } = discoverQueryHooks(root);

  const files = ts.sys
    .readDirectory(root, ['.ts', '.tsx'])
    .map((f) => normalizeRel(root, f))
    .filter((f) => !/__tests__\/|\.(spec|test)\.tsx?$|\.d\.ts$/.test(f))
    .sort();

  // Pass 1: parse files, collect local prop type declarations and hook-return type aliases.
  const parsed = new Map();
  const typeCatalog = new Map();
  const hookReturnTypeAliases = new Map();

  for (const rel of files) {
    const full = path.join(root, rel);
    const text = ts.sys.readFile(full);
    if (text === undefined) continue;
    const sf = ts.createSourceFile(
      full,
      text,
      ts.ScriptTarget.Latest,
      true,
      rel.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );
    parsed.set(rel, { sf, text });

    const fileTypes = new Map();
    const hookTypes = new Set();
    sf.forEachChild((node) => {
      if (ts.isInterfaceDeclaration(node)) {
        const names = new Set();
        for (const m of node.members) {
          if (ts.isPropertySignature(m) && m.name) names.add(m.name.getText(sf));
        }
        fileTypes.set(node.name.text, names);
      } else if (ts.isTypeAliasDeclaration(node)) {
        const rhsText = node.type.getText(sf);
        if (/ReturnType\s*<\s*typeof\s+use[A-Z]/.test(rhsText)) {
          hookTypes.add(node.name.text);
        }
        const members = countTypeMembers(node.type, sf, () => null);
        if (members) fileTypes.set(node.name.text, members);
      }
    });
    typeCatalog.set(rel, fileTypes);
    if (hookTypes.size > 0) hookReturnTypeAliases.set(rel, hookTypes);
  }

  const seenRenderSetState = new Set();

  for (const rel of files) {
    const entry = parsed.get(rel);
    if (!entry) continue;
    const { sf } = entry;
    const layer = getLayer(rel);

    const importedFrom = new Map();
    sf.forEachChild((node) => {
      if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        const target = resolveRelativeImport(root, rel, node.moduleSpecifier.text, options, cache);
        if (!target) return;
        const bindings = node.importClause?.namedBindings;
        if (bindings && ts.isNamedImports(bindings)) {
          for (const el of bindings.elements) {
            const localName = el.name.text;
            const origName = (el.propertyName ?? el.name).text;
            importedFrom.set(localName, { target, origName });
          }
        }
      }
    });

    const resolveType = (typeName) => {
      const local = typeCatalog.get(rel)?.get(typeName);
      if (local && local.size > 0) return local;
      const imp = importedFrom.get(typeName);
      if (imp) {
        const remote = typeCatalog.get(imp.target)?.get(imp.origName);
        if (remote && remote.size > 0) return remote;
      }
      return null;
    };

    // Rule 7: Sync setState inside useEffect (applies to both .ts hooks and .tsx components)
    const syncEffectHits = [];
    function scanEffects(node) {
      if (ts.isCallExpression(node)) {
        const callee = node.expression.getText(sf).split('.').pop();
        if (callee === 'useEffect') {
          const cb = node.arguments[0];
          if (cb && ts.isFunctionLike(cb) && cb.body) {
            function scanSync(n) {
              if (n !== cb && ts.isFunctionLike(n)) return;
              if (ts.isCallExpression(n)) {
                const name = n.expression.getText(sf);
                if (/^set[A-Z]/.test(name)) {
                  const line = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
                  syncEffectHits.push(`${name}() at line ${line}`);
                }
              }
              ts.forEachChild(n, scanSync);
            }
            scanSync(cb.body);
          }
        }
      }
      ts.forEachChild(node, scanEffects);
    }
    scanEffects(sf);
    if (syncEffectHits.length > 0) {
      fail(
        `${rel}: Synchronous setState in useEffect (${syncEffectHits.join(', ')}). Derive state during render or use an explicit override state instead.`,
      );
    }

    if (!rel.endsWith('.tsx')) continue;

    // Rule 1: UI primitive hardcoded app routes
    if (layer === 'ui') {
      const hardcodedRoutes = [];
      function scanUiRoutes(node) {
        if (
          ts.isJsxAttribute(node) &&
          node.name.getText(sf) === 'to' &&
          node.initializer &&
          ts.isStringLiteral(node.initializer) &&
          node.initializer.text.startsWith('/')
        ) {
          hardcodedRoutes.push(node.initializer.text);
        }
        ts.forEachChild(node, scanUiRoutes);
      }
      scanUiRoutes(sf);
      if (hardcodedRoutes.length > 0) {
        fail(
          `${rel}: UI primitive hardcodes app route (${hardcodedRoutes.join(', ')}). Accept the target path via a prop.`,
        );
      }
    }

    // Rule 4: Thin route pages (state hook cap + no direct mutation hooks)
    if (layer === 'page') {
      let stateCount = 0;
      const usedMutations = new Set();
      function scanPage(node) {
        if (ts.isCallExpression(node)) {
          const name = node.expression.getText(sf).split('.').pop();
          if (name === 'useState' || name === 'useReducer') stateCount++;
          if (mutationHooks.has(name)) usedMutations.add(name);
        }
        ts.forEachChild(node, scanPage);
      }
      scanPage(sf);

      if (stateCount > LIMITS.maxPageStateHooks) {
        fail(
          `${rel}: Page has ${stateCount} state hooks (limit ${LIMITS.maxPageStateHooks}). Keep routes thin and move workflow state into features/.`,
        );
      }

      if (usedMutations.size > 0) {
        fail(
          `${rel}: Page calls mutation hooks directly (${[...usedMutations].join(', ')}). Move mutations into features/.`,
        );
      }
    }

    // Rule 3: No hook-return / raw query/mutation prop types
    const hookPropReasons = new Set();
    const checkTypeForHookBag = (typeNode) => {
      if (!typeNode) return;
      const text = typeNode.getText(sf);
      if (/ReturnType\s*<\s*typeof\s+use[A-Z]/.test(text)) {
        hookPropReasons.add('ReturnType<typeof use...>');
      }
      if (/UseMutationResult|UseQueryResult/.test(text)) {
        hookPropReasons.add('UseMutationResult/UseQueryResult');
      }
      function scanRefs(n) {
        if (ts.isTypeReferenceNode(n)) {
          const refName = n.typeName.getText(sf);
          if (hookReturnTypeAliases.get(rel)?.has(refName)) {
            hookPropReasons.add(refName);
          }
          const imp = importedFrom.get(refName);
          if (imp && hookReturnTypeAliases.get(imp.target)?.has(imp.origName)) {
            hookPropReasons.add(refName);
          }
        }
        ts.forEachChild(n, scanRefs);
      }
      scanRefs(typeNode);
    };

    // Component-level checks (Rules 2, 3, 5, 6)
    const components = collectTopLevelComponents(sf);
    for (const { name, fnNode } of components) {
      const compId = `${rel}::${name}`;
      const firstParam = fnNode.parameters?.[0];

      if (firstParam?.type) {
        checkTypeForHookBag(firstParam.type);
        if (ts.isTypeReferenceNode(firstParam.type)) {
          const refName = firstParam.type.typeName.getText(sf);
          sf.forEachChild((node) => {
            if (ts.isInterfaceDeclaration(node) && node.name.text === refName) {
              for (const m of node.members) {
                if (ts.isPropertySignature(m) && m.type) checkTypeForHookBag(m.type);
              }
            } else if (ts.isTypeAliasDeclaration(node) && node.name.text === refName) {
              checkTypeForHookBag(node.type);
            }
          });
        }
      }

      // Rule 2: Prop count
      let propNames = firstParam?.type
        ? countTypeMembers(firstParam.type, sf, resolveType)
        : null;
      if ((!propNames || propNames.size === 0) && firstParam && ts.isObjectBindingPattern(firstParam.name)) {
        propNames = new Set();
        for (const el of firstParam.name.elements) {
          if (!el.dotDotDotToken) {
            propNames.add((el.propertyName ?? el.name).getText(sf));
          }
        }
      }
      const propCount = propNames ? propNames.size : 0;
      const maxProps = layer === 'ui' ? LIMITS.maxPropsUi : LIMITS.maxPropsDefault;
      if (propCount > maxProps) {
        fail(
          `${compId}: ${propCount} props exceeds limit of ${maxProps}. Group cohesive props into a typed object or split responsibilities.`,
        );
      }

      // Rule 5: Calculation density in presentational components (domain + non-API feature views)
      if (layer === 'domain' || layer === 'feature') {
        let callsApiHook = false;
        let calcOps = 0;
        function scanCalc(node) {
          if (ts.isCallExpression(node)) {
            const callee = node.expression.getText(sf).split('.').pop();
            if (allApiHooks.has(callee)) callsApiHook = true;
            if (
              ts.isPropertyAccessExpression(node.expression) &&
              CALC_METHODS.has(node.expression.name.text)
            ) {
              calcOps++;
            }
          } else if (ts.isNewExpression(node)) {
            const ctor = node.expression.getText(sf);
            if (ctor === 'Map' || ctor === 'Set') calcOps++;
          }
          ts.forEachChild(node, scanCalc);
        }
        scanCalc(fnNode);

        if (!callsApiHook && calcOps > LIMITS.maxPresentationalCalcOps) {
          fail(
            `${compId}: ${calcOps} collection/map ops in presentational component (limit ${LIMITS.maxPresentationalCalcOps}). Extract data projection into a pure selector or hook.`,
          );
        }
      }

      // Rule 6: Render-time synchronous setState
      if (fnNode.body && ts.isBlock(fnNode.body)) {
        const renderSetStates = [];
        function scanRenderSync(node) {
          if (ts.isFunctionLike(node)) return;
          if (ts.isCallExpression(node)) {
            const callee = node.expression.getText(sf);
            if (/^set[A-Z]/.test(callee)) {
              const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
              renderSetStates.push(`${callee}() at line ${line}`);
            }
          }
          ts.forEachChild(node, scanRenderSync);
        }
        for (const stmt of fnNode.body.statements) scanRenderSync(stmt);
        if (renderSetStates.length > 0) {
          if (ALLOWED_RENDER_SET_STATE.has(compId)) {
            seenRenderSetState.add(compId);
          } else {
            fail(
              `${compId}: Synchronous setState during render (${renderSetStates.join(', ')}). Derive state instead of mutating during render.`,
            );
          }
        }
      }
    }

    if (hookPropReasons.size > 0) {
      fail(
        `${rel}: Component props couple to hook return/mutation type (${[...hookPropReasons].join(', ')}). Define an explicit narrow prop contract instead.`,
      );
    }
  }

  for (const key of ALLOWED_RENDER_SET_STATE) {
    if (!seenRenderSetState.has(key)) {
      fail(`Stale entry in ALLOWED_RENDER_SET_STATE: "${key}" no longer calls setState during render — remove it.`);
    }
  }
}
