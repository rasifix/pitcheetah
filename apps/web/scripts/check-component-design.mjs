// Deterministic React component-design & hygiene checks for apps/web/src.
// Invoked by check-architecture.mjs during `npm run lint`.
// Never add new entries or raise numbers in LEGACY_* tables for new code;
// lower ceilings as you refactor and remove entries once compliant.
import path from 'node:path';
import ts from 'typescript';

const LIMITS = {
  maxPropsUi: 8,
  maxPropsDefault: 5,
  maxPageStateHooks: 2,
  maxPresentationalCalcOps: 4,
};

// Ratcheted legacy ceilings & allowlists (exact existing baselines; shrink to 0).
const LEGACY_MAX_PROPS = {
  'components/domain/GroupAssignmentBoard.tsx::GroupAssignmentBoard': 7,
  'components/domain/StandingsTable.tsx::StandingsTable': 6,
  'components/domain/SwissClubAutocomplete.tsx::SwissClubAutocomplete': 8,
  'components/domain/TournamentFormFields.tsx::TournamentFormFields': 9,
  'components/ui/ConfirmDialog.tsx::ConfirmDialog': 10,
  'components/ui/NavigationBar.tsx::NavigationBar': 9,
  'components/ui/PageHeader.tsx::PageHeader': 9,
  'features/account-deletion/DeletionImpactCard.tsx::DeletionImpactCard': 7,
  'features/account-deletion/PendingDeletionCard.tsx::PendingDeletionCard': 8,
  'features/auth/VerifyEmailModal.tsx::VerifyEmailModal': 6,
  'features/event-wizard/EventDetailsStep.tsx::EventDetailsStep': 6,
  'features/event-workspace/planner/DayColumn.tsx::DayColumn': 7,
  'features/event-workspace/planner/EventSchedulePlanner.tsx::EventSchedulePlanner': 11,
  'features/event-workspace/planner/PlannerEditModal.tsx::PlannerEditModal': 9,
  'features/event-workspace/planner/PlannerToolbar.tsx::PlannerToolbar': 9,
  'features/public-directory/DirectoryFilters.tsx::DirectoryFilters': 17,
  'features/public-directory/DirectoryResults.tsx::DirectoryResults': 7,
  'features/public-event/EventTournamentActions.tsx::EventTournamentActions': 6,
  'features/scorekeeper/ScorekeeperMatchGrid.tsx::ScorekeeperMatchGrid': 10,
  'features/scorekeeper/ScorekeeperRoundControls.tsx::ScorekeeperRoundControls': 10,
  'features/scorekeeper/ScorekeeperView.tsx::ScorekeeperView': 11,
  'features/speaker/SpeakerConsoleBar.tsx::SpeakerConsoleBar': 12,
  'features/speaker/SpeakerView.tsx::SpeakerView': 8,
  'features/team-registration/TeamRow.tsx::TeamRow': 6,
  'features/tournament-manage/ManualRegistrationModal.tsx::ManualRegistrationModal': 8,
  'features/tournament-manage/MatchdayTab.tsx::MatchdayTab': 9,
  'features/tournament-manage/PlayerListsTab.tsx::PlayerListsTab': 7,
  'features/tournament-manage/RegistrationCard.tsx::RegistrationCard': 7,
  'features/tournament-manage/RegistrationsTab.tsx::RegistrationsTab': 10,
  'features/tournament-manage/ScheduleTab.tsx::ScheduleTab': 8,
  'features/tournament-wizard/TournamentWizard.tsx::TournamentWizard': 11,
  'features/trainer/SquadPicker.tsx::SquadPicker': 7,
  'features/tv/TvDisplayView.tsx::TvDisplayView': 6,
};

const LEGACY_MAX_CALC_OPS = {
  'components/domain/GroupAssignmentBoard.tsx::GroupAssignmentBoard': 5,
  'components/domain/SwissAssociationMapFilter.tsx::SwissAssociationMapFilter': 5,
  'features/public-tournament/PublicTournamentSchedule.tsx::PublicTournamentSchedule': 8,
  'features/scorekeeper/ScorekeeperView.tsx::ScorekeeperView': 6,
  'features/speaker/SpeakerView.tsx::SpeakerView': 11,
  'features/tournament-manage/RegistrationsTab.tsx::RegistrationsTab': 8,
  'features/trainer/SquadPicker.tsx::SquadPicker': 5,
  'features/trainer/TrainerRegistrations.tsx::TrainerRegistrations': 8,
};

const LEGACY_PAGE_STATE = {
  'pages/AccountDeletionPage.tsx': 6,
  'pages/DeskLoginPage.tsx': 3,
  'pages/LoginPage.tsx': 5,
  'pages/RegisterPage.tsx': 8,
};

const LEGACY_PAGE_MUTATIONS = new Set([
  'pages/AccountDeletionPage.tsx',
  'pages/AddTournamentWizardPage.tsx',
  'pages/DeskLoginPage.tsx',
  'pages/InvitationPage.tsx',
  'pages/LoginPage.tsx',
  'pages/PilotInvitationPage.tsx',
  'pages/RegisterPage.tsx',
  'pages/ResetPasswordPage.tsx',
  'pages/VerifyEmailPage.tsx',
]);

const LEGACY_HOOK_RETURN_PROPS = new Set([
  'features/event-workspace/DeskAccess.tsx',
  'features/event-workspace/EventBasicsCard.tsx',
  'features/event-workspace/OrganizerAccess.tsx',
  'features/event-workspace/planner/DayColumn.tsx',
  'features/event-workspace/planner/TournamentBlock.tsx',
  'features/event-workspace/planner/UnscheduledTray.tsx',
  'features/public-directory/DirectoryFilters.tsx',
  'features/public-directory/DirectoryResults.tsx',
  'features/public-directory/LiveSection.tsx',
  'features/scorekeeper/ScorekeeperMatchGrid.tsx',
  'features/tournament-manage/CoachModal.tsx',
  'features/tournament-manage/FormatTab.tsx',
  'features/tournament-manage/ManualRegistrationModal.tsx',
  'features/tournament-manage/MatchOverrideCard.tsx',
  'features/tournament-manage/MatchdayTab.tsx',
  'features/tournament-manage/PlayerListsTab.tsx',
  'features/tournament-manage/PurgePlayerListsModal.tsx',
  'features/tournament-manage/RegistrationCard.tsx',
  'features/tournament-manage/RegistrationsTab.tsx',
  'features/tournament-manage/RulesTab.tsx',
  'features/tournament-manage/ScheduleFormatCard.tsx',
  'features/tournament-manage/ScheduleLinks.tsx',
  'features/tournament-manage/ScheduleTab.tsx',
  'features/tournament-manage/TournamentRulesCard.tsx',
  'features/tournament-wizard/CategoryStep.tsx',
  'features/tournament-wizard/FieldsStep.tsx',
  'features/tournament-wizard/GroupsStep.tsx',
  'features/tournament-wizard/ModeStep.tsx',
  'features/tournament-wizard/PlayTimeStep.tsx',
  'features/tournament-wizard/ReviewRulesFields.tsx',
  'features/tournament-wizard/ReviewScheduleFields.tsx',
  'features/tournament-wizard/ReviewStep.tsx',
  'features/tournament-wizard/SchedulePreview.tsx',
  'features/tournament-wizard/StrengthStep.tsx',
  'features/tournament-wizard/TeamsStep.tsx',
  'features/tournament-wizard/TemplateConfirmStep.tsx',
  'features/trainer/PlayerFields.tsx',
]);

const LEGACY_UI_HARDCODED_ROUTES = new Set([
  'components/ui/NavUserStatus.tsx',
]);

const LEGACY_RENDER_SET_STATE = new Set([
  'features/event-workspace/planner/EventSchedulePlanner.tsx::EventSchedulePlanner',
]);

const LEGACY_SYNC_EFFECT_SET_STATE = new Set([
  'components/domain/SwissClubAutocomplete.tsx',
  'features/event-wizard/useEventWizard.ts',
  'features/public-directory/useDirectory.ts',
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

export function checkComponentDesign(root, fail, { printBaselines = false } = {}) {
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
  const typeCatalog = new Map(); // file -> Map<typeName, Set<propName>>
  const hookReturnTypeAliases = new Map(); // file -> Set<typeName>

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

  // Track baseline usage to detect stale legacy exemptions.
  const seen = {
    maxProps: new Set(),
    maxCalc: new Set(),
    pageState: new Set(),
    pageMutations: new Set(),
    hookReturnProps: new Set(),
    uiHardcodedRoutes: new Set(),
    renderSetState: new Set(),
    syncEffectSetState: new Set(),
  };

  const discovered = {
    maxProps: {},
    maxCalc: {},
    pageState: {},
    pageMutations: [],
    hookReturnProps: [],
    uiHardcodedRoutes: [],
    renderSetState: [],
    syncEffectSetState: [],
  };

  for (const rel of files) {
    const entry = parsed.get(rel);
    if (!entry) continue;
    const { sf } = entry;
    const layer = getLayer(rel);

    // Map imported symbol names -> resolved source file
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
      discovered.syncEffectSetState.push(rel);
      if (LEGACY_SYNC_EFFECT_SET_STATE.has(rel)) {
        seen.syncEffectSetState.add(rel);
      } else if (!printBaselines) {
        fail(
          `${rel}: Synchronous setState in useEffect (${syncEffectHits.join(', ')}). Derive state during render or use an explicit override state instead.`,
        );
      }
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
        discovered.uiHardcodedRoutes.push(rel);
        if (LEGACY_UI_HARDCODED_ROUTES.has(rel)) {
          seen.uiHardcodedRoutes.add(rel);
        } else if (!printBaselines) {
          fail(
            `${rel}: UI primitive hardcodes app route (${hardcodedRoutes.join(', ')}). Accept the target path via a prop.`,
          );
        }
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
        discovered.pageState[rel] = stateCount;
        const ceiling = LEGACY_PAGE_STATE[rel];
        if (ceiling !== undefined) {
          seen.pageState.add(rel);
          if (!printBaselines && stateCount > ceiling) {
            fail(
              `${rel}: Page has ${stateCount} state hooks (legacy ceiling ${ceiling}, target <= ${LIMITS.maxPageStateHooks}). Extract workflow state into features/.`,
            );
          }
        } else if (!printBaselines) {
          fail(
            `${rel}: Page has ${stateCount} state hooks (limit ${LIMITS.maxPageStateHooks}). Keep routes thin and move workflow state into features/.`,
          );
        }
      }

      if (usedMutations.size > 0) {
        discovered.pageMutations.push(rel);
        if (LEGACY_PAGE_MUTATIONS.has(rel)) {
          seen.pageMutations.add(rel);
        } else if (!printBaselines) {
          fail(
            `${rel}: Page calls mutation hooks directly (${[...usedMutations].join(', ')}). Move mutations into features/.`,
          );
        }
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

      // Check prop type for hook-return / mutation-bag coupling
      if (firstParam?.type) {
        checkTypeForHookBag(firstParam.type);
        // Also inspect local interface/type definition referenced by firstParam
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
        discovered.maxProps[compId] = propCount;
        const ceiling = LEGACY_MAX_PROPS[compId];
        if (ceiling !== undefined) {
          seen.maxProps.add(compId);
          if (!printBaselines && propCount > ceiling) {
            fail(
              `${compId}: ${propCount} props exceeds legacy ceiling ${ceiling} (target <= ${maxProps}). Group cohesive props or split the component.`,
            );
          }
        } else if (!printBaselines) {
          fail(
            `${compId}: ${propCount} props exceeds limit of ${maxProps}. Group cohesive props into a typed object or split responsibilities.`,
          );
        }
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
          discovered.maxCalc[compId] = calcOps;
          const ceiling = LEGACY_MAX_CALC_OPS[compId];
          if (ceiling !== undefined) {
            seen.maxCalc.add(compId);
            if (!printBaselines && calcOps > ceiling) {
              fail(
                `${compId}: ${calcOps} collection/map ops exceeds legacy ceiling ${ceiling} (target <= ${LIMITS.maxPresentationalCalcOps}). Move projections to a pure selector or hook.`,
              );
            }
          } else if (!printBaselines) {
            fail(
              `${compId}: ${calcOps} collection/map ops in presentational component (limit ${LIMITS.maxPresentationalCalcOps}). Extract data projection into a pure selector or hook.`,
            );
          }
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
          discovered.renderSetState.push(compId);
          if (LEGACY_RENDER_SET_STATE.has(compId)) {
            seen.renderSetState.add(compId);
          } else if (!printBaselines) {
            fail(
              `${compId}: Synchronous setState during render (${renderSetStates.join(', ')}). Derive state instead of mutating during render.`,
            );
          }
        }
      }
    }

    if (hookPropReasons.size > 0) {
      discovered.hookReturnProps.push(rel);
      if (LEGACY_HOOK_RETURN_PROPS.has(rel)) {
        seen.hookReturnProps.add(rel);
      } else if (!printBaselines) {
        fail(
          `${rel}: Component props couple to hook return/mutation type (${[...hookPropReasons].join(', ')}). Define an explicit narrow prop contract instead.`,
        );
      }
    }
  }

  if (printBaselines) {
    console.log(JSON.stringify(discovered, null, 2));
    return;
  }

  // Self-tightening ratchet: fail when a legacy exemption is no longer needed.
  const checkStaleMap = (tableName, mapObj, seenSet) => {
    for (const key of Object.keys(mapObj)) {
      if (!seenSet.has(key)) {
        fail(`Stale legacy ceiling in ${tableName}: "${key}" is now compliant — remove it.`);
      }
    }
  };
  const checkStaleSet = (tableName, setObj, seenSet) => {
    for (const key of setObj) {
      if (!seenSet.has(key)) {
        fail(`Stale legacy allowlist entry in ${tableName}: "${key}" is now compliant — remove it.`);
      }
    }
  };

  checkStaleMap('LEGACY_MAX_PROPS', LEGACY_MAX_PROPS, seen.maxProps);
  checkStaleMap('LEGACY_MAX_CALC_OPS', LEGACY_MAX_CALC_OPS, seen.maxCalc);
  checkStaleMap('LEGACY_PAGE_STATE', LEGACY_PAGE_STATE, seen.pageState);
  checkStaleSet('LEGACY_PAGE_MUTATIONS', LEGACY_PAGE_MUTATIONS, seen.pageMutations);
  checkStaleSet('LEGACY_HOOK_RETURN_PROPS', LEGACY_HOOK_RETURN_PROPS, seen.hookReturnProps);
  checkStaleSet('LEGACY_UI_HARDCODED_ROUTES', LEGACY_UI_HARDCODED_ROUTES, seen.uiHardcodedRoutes);
  checkStaleSet('LEGACY_RENDER_SET_STATE', LEGACY_RENDER_SET_STATE, seen.renderSetState);
  checkStaleSet('LEGACY_SYNC_EFFECT_SET_STATE', LEGACY_SYNC_EFFECT_SET_STATE, seen.syncEffectSetState);
}

if (process.argv.includes('--print-baselines')) {
  checkComponentDesign(path.resolve('src'), () => {}, { printBaselines: true });
}
