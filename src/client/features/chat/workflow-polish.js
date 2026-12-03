/* features/chat/workflow-polish.js — ui-pro Operate surfaces & true-accordion continuity motion */
    const workflowPolish = {
      id: 'workflow-polish',
      title: '工作步骤美化与展开动画',
      defaultOn: true,
      setup(env) {
        const doc = document;
        doc.documentElement.setAttribute('data-beautify-workflow', '1');
        env.dispose(() => doc.documentElement.removeAttribute('data-beautify-workflow'));

        env.style(
          [
            '@keyframes beauty-wf-mount {',
            '  from { opacity: 0; transform: translate3d(0, 4px, 0); }',
            '  to   { opacity: 1; transform: translate3d(0, 0, 0); }',
            '}',
            '@keyframes beauty-wf-sweep {',
            '  0%   { transform: translate3d(-100%, 0, 0); }',
            '  100% { transform: translate3d(260%, 0, 0); }',
            '}',
            /* ---- Standalone non-accordion mounts ---- */
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"],',
            'html[data-beautify-workflow="1"] [class*="DXuOLW_root"] {',
            '  animation: beauty-wf-mount calc(var(--b-dur-fade, 140ms) * 1.4) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] > * {',
            '  animation: beauty-wf-mount calc(var(--b-dur-fade, 140ms) * 1.15) cubic-bezier(0.23, 1, 0.32, 1) both;',
            '}',
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] > :nth-child(2) { animation-delay: 12ms; }',
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] > :nth-child(3) { animation-delay: 24ms; }',
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] > :nth-child(4) { animation-delay: 36ms; }',
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] > :nth-child(n+5) { animation-delay: 48ms; }',
            /* ---- Immediate chevron return on Frame 0 of close ---- */
            'html[data-beautify-workflow="1"] [data-beauty-closing-chev="1"] {',
            '  transform: none !important;',
            '}',
            /* ---- Smooth 200ms chevron & icon-swap transitions ---- */
            'html[data-beautify-workflow="1"] [class*="hE4tRW_chevron"],',
            'html[data-beautify-workflow="1"] [class*="hSzSIW_chevron"],',
            'html[data-beautify-workflow="1"] [class*="hSzSIW_openChevron"],',
            'html[data-beautify-workflow="1"] [data-disclosure-row] svg,',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_chevron"] {',
            '  transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1), opacity 160ms ease, color 150ms ease !important;',
            '}',
            'html[data-beautify-workflow="1"] [class*="BE0jCW_activityIcon"],',
            'html[data-beautify-workflow="1"] [class*="BE0jCW_chevron"],',
            'html[data-beautify-workflow="1"] [class*="_iconIdle_l4nv8_"],',
            'html[data-beautify-workflow="1"] [class*="_chevronHover_l4nv8_"],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_iconIdle"],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_chevronHover"] {',
            '  transition: opacity 160ms ease, transform 200ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            /* ---- TurnProcess & ChatGroupSeat header polish ---- */
            'html[data-beautify-workflow="1"] [class*="hE4tRW_root"] {',
            '  border-radius: 8px;',
            '  padding: 3px 10px;',
            '  margin: 0 -10px 4px;',
            '  height: auto;',
            '  min-height: calc(32px + var(--dsh-content-font-delta, 0px));',
            '  border-bottom-color: var(--b-agy-line, rgba(15, 23, 42, 0.08));',
            '  transition: background-color 150ms ease, color 150ms ease, transform 130ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            'html[data-beautify-workflow="1"] [class*="BE0jCW_title"] {',
            '  border-radius: 8px;',
            '  padding: 2px 8px;',
            '  margin: 0 -8px;',
            '  transition: background-color 150ms ease, color 150ms ease, transform 130ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            'html[data-beautify-workflow="1"] [data-disclosure-row],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_root"],',
            'html[data-beautify-workflow="1"] [class*="pDft-q_callRow"] {',
            '  border-radius: 7px;',
            '  padding: 1px 7px;',
            '  margin: 0 -7px;',
            '  transition: background-color 140ms ease, color 140ms ease, transform 130ms cubic-bezier(0.23, 1, 0.32, 1);',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  html[data-beautify-workflow="1"] [class*="hE4tRW_root"]:not(:disabled):hover,',
            '  html[data-beautify-workflow="1"] [class*="BE0jCW_title"]:hover,',
            '  html[data-beautify-workflow="1"] [data-disclosure-row]:hover,',
            '  html[data-beautify-workflow="1"] [class*="cr4P6W_root"]:hover {',
            '    background: color-mix(in srgb, var(--dsw-alias-label-primary) 4.2%, transparent);',
            '  }',
            '}',
            'html[data-beautify-workflow="1"] [class*="hE4tRW_root"]:not(:disabled):active,',
            'html[data-beautify-workflow="1"] [class*="BE0jCW_title"]:active,',
            'html[data-beautify-workflow="1"] [data-disclosure-row][data-expandable]:active,',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_root"][data-expandable]:active {',
            '  transform: scale(0.992);',
            '}',
            'html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] {',
            '  border-left: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.09));',
            '  margin: 4px 0 4px 14px;',
            '  padding-left: 12px;',
            '}',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_fileLink"] {',
            '  transition: color 140ms ease, text-decoration-color 140ms ease;',
            '}',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_inspectButton"],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_inspectButton"] {',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.1)) !important;',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff) !important;',
            '  transition: opacity 150ms ease, background-color 140ms ease, border-color 140ms ease, transform 130ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="hKdVjq_inspectButton"],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="cr4P6W_inspectButton"] {',
            '  background: var(--dsw-alias-bg-layer-2, #1b1e24) !important;',
            '}',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_inspectButton"]:active,',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_inspectButton"]:active {',
            '  transform: scale(0.96);',
            '}',
            /* ---- Terminal / Command execution card ---- */
            'html[data-beautify-workflow="1"] [data-terminal],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_terminal"],',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_terminalBody"] {',
            '  border-radius: 12px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.09)) !important;',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 2.2%, var(--dsw-alias-bg-layer-2, #ffffff)) !important;',
            '  position: relative;',
            '}',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [data-terminal],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="cr4P6W_terminal"],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="hKdVjq_terminalBody"] {',
            '  background: #15181f !important;',
            '}',
            'html[data-beautify-workflow="1"] [data-terminal] [class*="_header_"] {',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 2.8%, transparent) !important;',
            '}',
            'html[data-beautify-workflow="1"] [data-terminal][data-body] [class*="_header_"] {',
            '  border-bottom: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08)) !important;',
            '}',
            'html[data-beautify-workflow="1"] [data-terminal] [class*="_output_"] {',
            '  font-variant-numeric: tabular-nums;',
            '}',
            'html[data-beautify-workflow="1"] [data-terminal][data-running]::after {',
            '  content: "";',
            '  position: absolute;',
            '  top: 0;',
            '  left: 0;',
            '  width: 38%;',
            '  height: 1.5px;',
            '  pointer-events: none;',
            '  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--b-accent, #4f8dff) 65%, transparent), transparent);',
            '  animation: beauty-wf-sweep 1.4s cubic-bezier(0.23, 1, 0.32, 1) infinite;',
            '}',
            /* ---- Read, Search, GenericCommand, IO, Trigger & TodoPanel cards ---- */
            'html[data-beautify-workflow="1"] [data-read],',
            'html[data-beautify-workflow="1"] [data-search],',
            'html[data-beautify-workflow="1"] [class*="EqXNNG_body"],',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_ioCard"],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_ioCard"],',
            'html[data-beautify-workflow="1"] [class*="hSzSIW_root"],',
            'html[data-beautify-workflow="1"] [class*="DXuOLW_root"] {',
            '  border-radius: 12px !important;',
            '  border: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.09)) !important;',
            '}',
            'html[data-beautify-workflow="1"] [data-read],',
            'html[data-beautify-workflow="1"] [data-search],',
            'html[data-beautify-workflow="1"] [class*="EqXNNG_body"],',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_ioCard"],',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_ioCard"] {',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 2.2%, var(--dsw-alias-bg-layer-2, #ffffff)) !important;',
            '  overflow: hidden;',
            '}',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [data-read],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [data-search],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="EqXNNG_body"],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="hKdVjq_ioCard"],',
            'html[data-beautify-workflow="1"] body[data-ds-dark-theme] [class*="cr4P6W_ioCard"] {',
            '  background: #15181f !important;',
            '}',
            'html[data-beautify-workflow="1"] [data-read] > [class*="_header_"],',
            'html[data-beautify-workflow="1"] [data-search] > [class*="_header_"] {',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 2.8%, transparent) !important;',
            '  border-bottom: 1px solid var(--b-agy-line, rgba(15, 23, 42, 0.08)) !important;',
            '}',
            /* ---- Thin scrollbars across workflow scroll containers ---- */
            'html[data-beautify-workflow="1"] [data-terminal] [class*="_output_"]::-webkit-scrollbar,',
            'html[data-beautify-workflow="1"] [data-read] [class*="_body_"]::-webkit-scrollbar,',
            'html[data-beautify-workflow="1"] [data-diff] [class*="_body_"]::-webkit-scrollbar,',
            'html[data-beautify-workflow="1"] [class*="EqXNNG_body"]::-webkit-scrollbar,',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_ioSection"]::-webkit-scrollbar,',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_ioSection"]::-webkit-scrollbar,',
            'html[data-beautify-workflow="1"] [class*="BE0jCW_body"]::-webkit-scrollbar {',
            '  width: 6px;',
            '  height: 6px;',
            '}',
            'html[data-beautify-workflow="1"] [data-terminal] [class*="_output_"]::-webkit-scrollbar-thumb,',
            'html[data-beautify-workflow="1"] [data-read] [class*="_body_"]::-webkit-scrollbar-thumb,',
            'html[data-beautify-workflow="1"] [data-diff] [class*="_body_"]::-webkit-scrollbar-thumb,',
            'html[data-beautify-workflow="1"] [class*="EqXNNG_body"]::-webkit-scrollbar-thumb,',
            'html[data-beautify-workflow="1"] [class*="hKdVjq_ioSection"]::-webkit-scrollbar-thumb,',
            'html[data-beautify-workflow="1"] [class*="cr4P6W_ioSection"]::-webkit-scrollbar-thumb,',
            'html[data-beautify-workflow="1"] [class*="BE0jCW_body"]::-webkit-scrollbar-thumb {',
            '  background: color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);',
            '  border-radius: 999px;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"],',
            '  html[data-beautify-workflow="1"] [class*="DXuOLW_root"],',
            '  html[data-beautify-workflow="1"] [class*="pDft-q_subCalls"] > * {',
            '    animation: none !important;',
            '    transform: none !important;',
            '  }',
            '  html[data-beautify-workflow="1"] [data-terminal][data-running]::after {',
            '    animation: none !important;',
            '    display: none !important;',
            '  }',
            '  html[data-beautify-workflow="1"] [class*="hE4tRW_chevron"],',
            '  html[data-beautify-workflow="1"] [class*="hSzSIW_chevron"],',
            '  html[data-beautify-workflow="1"] [data-disclosure-row] svg,',
            '  html[data-beautify-workflow="1"] [class*="hE4tRW_root"],',
            '  html[data-beautify-workflow="1"] [class*="BE0jCW_title"],',
            '  html[data-beautify-workflow="1"] [data-disclosure-row],',
            '  html[data-beautify-workflow="1"] [class*="cr4P6W_root"] {',
            '    transition-duration: 1ms !important;',
            '  }',
            '}',
          ].join('\n'),
          'beauty-workflow-polish-style',
        );

        const DRAWER_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
        const UI_EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

        const computeDurs = (totalHeight) => {
          if (prefersReducedMotion() || configApi.get('motion', 'balanced') === 'off') return null;
          const raw = getComputedStyle(doc.documentElement).getPropertyValue('--b-dur-fade');
          const fade = parseFloat(raw) || 140;
          const scale = Math.max(0.65, Math.min(1.35, fade / 140));
          const baseOpen = Math.max(210, Math.min(285, 205 + Math.sqrt(Math.max(0, totalHeight)) * 3.4));
          const openDur = clamp(Math.round(baseOpen * scale), 150, 300);
          const closeDur = clamp(Math.round(openDur * 0.74), 120, 225);
          return { openDur, closeDur };
        };

        const isVisibleEl = (el) =>
          !!el &&
          el.isConnected &&
          !el.hasAttribute('hidden') &&
          !el.hasAttribute('data-turn-process-hidden') &&
          el.getBoundingClientRect().height > 0;

        const afterCommit = (checkFn, onReady) => {
          let tries = 0;
          const poll = () => {
            if (checkFn()) {
              onReady();
              return;
            }
            if (++tries <= 4) requestAnimationFrame(poll);
          };
          Promise.resolve().then(poll);
        };

        const getParentRowGap = (el) => {
          const p = el.parentElement;
          if (!p) return 0;
          const pcs = getComputedStyle(p);
          const disp = pcs.display || '';
          const isVerticalFlex = disp.includes('flex') && (pcs.flexDirection || '').startsWith('column');
          const isGrid = disp.includes('grid');
          if (!isVerticalFlex && !isGrid) return 0;
          return parseFloat(pcs.rowGap) || 0;
        };

        const measureBox = (el) => {
          const cs = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          const pt = parseFloat(cs.paddingTop) || 0;
          const pb = parseFloat(cs.paddingBottom) || 0;
          const mt = parseFloat(cs.marginTop) || 0;
          const mb = parseFloat(cs.marginBottom) || 0;
          const bt = parseFloat(cs.borderTopWidth) || 0;
          const bb = parseFloat(cs.borderBottomWidth) || 0;
          const minH = parseFloat(cs.minHeight) || 0;
          const isBorderBox = cs.boxSizing === 'border-box';
          const h = isBorderBox ? Math.max(0, rect.height) : Math.max(0, rect.height - pt - pb - bt - bb);
          const rowGap = getParentRowGap(el);
          return {
            rectH: rect.height,
            h,
            pt,
            pb,
            mt,
            mb,
            bt,
            bb,
            minH,
            collapsedMb: rowGap > 0 ? -rowGap : 0,
            prevOverflow: el.style.overflow,
          };
        };

        const toOpenFrame = (box, opacity = 1, y = 0) => {
          const f = {
            height: box.h.toFixed(2) + 'px',
            paddingTop: box.pt.toFixed(2) + 'px',
            paddingBottom: box.pb.toFixed(2) + 'px',
            marginTop: box.mt.toFixed(2) + 'px',
            marginBottom: box.mb.toFixed(2) + 'px',
            opacity,
            transform: 'translate3d(0, ' + y + 'px, 0)',
          };
          if (box.minH > 0) f.minHeight = box.minH.toFixed(2) + 'px';
          if (box.bt > 0) f.borderTopWidth = box.bt.toFixed(2) + 'px';
          if (box.bb > 0) f.borderBottomWidth = box.bb.toFixed(2) + 'px';
          return f;
        };

        const toClosedFrame = (box, opacity = 0, y = -4) => {
          const f = {
            height: '0px',
            paddingTop: '0px',
            paddingBottom: '0px',
            marginTop: '0px',
            marginBottom: box.collapsedMb.toFixed(2) + 'px',
            opacity,
            transform: 'translate3d(0, ' + y + 'px, 0)',
          };
          if (box.minH > 0) f.minHeight = '0px';
          if (box.bt > 0) f.borderTopWidth = '0px';
          if (box.bb > 0) f.borderBottomWidth = '0px';
          return f;
        };

        const measureCurrentFrame = (el, box) => {
          const cs = getComputedStyle(el);
          const f = {
            height: cs.height,
            paddingTop: cs.paddingTop,
            paddingBottom: cs.paddingBottom,
            marginTop: cs.marginTop,
            marginBottom: cs.marginBottom,
            opacity: parseFloat(cs.opacity),
            transform: cs.transform === 'none' ? 'translate3d(0, 0, 0)' : cs.transform,
          };
          if (Number.isNaN(f.opacity)) f.opacity = 1;
          if (box.minH > 0) f.minHeight = cs.minHeight;
          if (box.bt > 0) f.borderTopWidth = cs.borderTopWidth;
          if (box.bb > 0) f.borderBottomWidth = cs.borderBottomWidth;
          return f;
        };

        const resolveDisclosure = (target) => {
          if (!target || !target.closest) return null;
          if (target.closest('button[class*="hKdVjq_fileLink"], a, .beauty-open-sidebar-btn')) return null;

          let trigger = target.closest('button[data-turn-process], button[class*="hE4tRW_root"]');
          if (trigger) {
            if (trigger.disabled) return null;
            const turn = trigger.getAttribute('data-turn-process');
            const flow =
              trigger.closest('[data-chat-flow], [class*="V4vHZW_column"]') ||
              (trigger.parentElement && trigger.parentElement.parentElement);
            const btnFlowItem = trigger.closest('[class*="V4vHZW_flowItem"]') || trigger.parentElement;
            const getTargets = () => {
              if (!flow) return [];
              if (turn !== null) {
                return Array.from(
                  flow.querySelectorAll(
                    '[data-chat-turn="' + turn + '"][data-turn-process-member], [data-chat-turn="' + turn + '"][data-step-process]',
                  ),
                );
              }
              const out = [];
              let cur = btnFlowItem ? btnFlowItem.nextElementSibling : null;
              while (cur && (cur.hasAttribute('data-turn-process-member') || cur.hasAttribute('data-step-process'))) {
                out.push(cur);
                cur = cur.nextElementSibling;
              }
              return out;
            };
            return {
              trigger,
              kind: 'turn-process',
              isOpen: () => trigger.hasAttribute('data-open') || trigger.getAttribute('aria-expanded') === 'true',
              getTargets,
            };
          }

          trigger = target.closest('[class*="BE0jCW_root"] [class*="BE0jCW_title"]');
          if (trigger) {
            const container = trigger.closest('[class*="BE0jCW_root"]');
            return {
              trigger,
              kind: 'group',
              isOpen: () =>
                trigger.getAttribute('aria-expanded') === 'true' ||
                isVisibleEl(container && container.querySelector(':scope > [class*="BE0jCW_body"]')),
              getTargets: () => {
                const b = container && container.querySelector(':scope > [class*="BE0jCW_body"]');
                return b ? [b] : [];
              },
            };
          }

          const row = target.closest('[data-disclosure-row]');
          if (row) {
            trigger = row.hasAttribute('data-expandable') ? row : target.closest('[data-disclosure-row] button[aria-expanded]');
            if (!trigger) return null;
            const header = trigger.closest('[data-disclosure-header]');
            const discRoot = header ? header.parentElement : null;
            if (header && discRoot) {
              const getTargets = () => {
                const out = [];
                let cur = header.nextElementSibling;
                while (cur) {
                  out.push(cur);
                  cur = cur.nextElementSibling;
                }
                return out;
              };
              return {
                trigger,
                kind: 'disclosure-row',
                isOpen: () =>
                  discRoot.hasAttribute('data-open') ||
                  trigger.getAttribute('aria-expanded') === 'true' ||
                  getTargets().some(isVisibleEl),
                getTargets,
              };
            }
            const toolRoot = trigger.closest('[class*="hKdVjq_root"]');
            if (toolRoot) {
              return {
                trigger,
                kind: 'tool',
                isOpen: () => trigger.getAttribute('aria-expanded') === 'true',
                getTargets: () => {
                  const b = toolRoot.querySelector('[class*="hKdVjq_bodyWrap"]');
                  return b ? [b] : [];
                },
              };
            }
            const eqRoot = trigger.closest('[class*="EqXNNG_root"]');
            if (eqRoot) {
              return {
                trigger,
                kind: 'generic-cmd',
                isOpen: () => trigger.getAttribute('aria-expanded') === 'true',
                getTargets: () => {
                  const b = eqRoot.querySelector('[class*="EqXNNG_body"]');
                  return b ? [b] : [];
                },
              };
            }
          }

          trigger = target.closest('[class*="cr4P6W_card"] [class*="cr4P6W_root"][data-expandable]');
          if (trigger) {
            const container = trigger.closest('[class*="cr4P6W_card"]');
            return {
              trigger,
              kind: 'bash',
              isOpen: () => trigger.getAttribute('aria-expanded') === 'true',
              getTargets: () => {
                const b = container && container.querySelector('[class*="cr4P6W_bodyWrap"]');
                return b ? [b] : [];
              },
            };
          }

          trigger = target.closest('[data-variant="think"] [class*="_row"]');
          if (trigger) {
            const container = trigger.closest('[data-variant="think"]');
            return {
              trigger,
              kind: 'think',
              isOpen: () => !!container && container.hasAttribute('data-expanded'),
              getTargets: () => {
                const b = container && container.querySelector('[class*="_thinkBody"]');
                return b ? [b] : [];
              },
            };
          }

          trigger = target.closest('[class*="hSzSIW_root"] [class*="hSzSIW_header"]');
          if (trigger) {
            const container = trigger.closest('[class*="hSzSIW_root"]');
            return {
              trigger,
              kind: 'trigger-card',
              isOpen: () => isVisibleEl(container && container.querySelector('[class*="hSzSIW_body"]')),
              getTargets: () => {
                const b = container && container.querySelector('[class*="hSzSIW_body"]');
                return b ? [b] : [];
              },
            };
          }

          return null;
        };

        const activeControllers = new Set();

        const markClosingChevrons = (trigger) => {
          const chevs = [];
          const candidates = trigger.querySelectorAll(
            '[class*="hE4tRW_chevron"], [class*="BE0jCW_chevron"], [class*="hSzSIW_chevron"], [class*="cr4P6W_chevron"], [data-disclosure-row] svg, [class*="_leading"] svg',
          );
          for (const c of candidates) {
            if (getComputedStyle(c).transform !== 'none') {
              c.setAttribute('data-beauty-closing-chev', '1');
              chevs.push(c);
            }
          }
          return chevs;
        };

        const clearClosingChevrons = (chevs) => {
          for (const c of chevs) {
            if (c.isConnected) c.removeAttribute('data-beauty-closing-chev');
          }
        };

        const startOpen = (trigger, kind, targets, fromFrames, savedBoxes) => {
          const vis = targets.filter(isVisibleEl).slice(0, 24);
          if (vis.length === 0) return;

          const boxes = savedBoxes && savedBoxes.length === vis.length ? savedBoxes : vis.map(measureBox);
          let totalH = 0;
          for (const b of boxes) totalH += b.rectH;
          const durs = computeDurs(totalH);
          if (!durs) return;

          for (const el of vis) el.style.overflow = 'hidden';

          const anims = [];
          for (let i = 0; i < vis.length; i++) {
            const el = vis[i];
            if (typeof el.animate !== 'function') continue;
            const box = boxes[i];
            const startF = fromFrames && fromFrames[i] ? fromFrames[i] : toClosedFrame(box, 0, -4);
            const midOffset = Math.min(0.84, 0.68 + Math.min(i, 6) * 0.025);
            const anim = el.animate(
              [startF, { offset: midOffset, opacity: 1 }, toOpenFrame(box, 1, 0)],
              { duration: durs.openDur, easing: DRAWER_EASE },
            );
            anims.push(anim);
          }

          if (kind === 'group' && !fromFrames && vis[0]) {
            const items = vis[0].querySelectorAll('[class*="BE0jCW_content"] > *');
            let idx = 0;
            for (const child of items) {
              if (idx >= 8 || typeof child.animate !== 'function') break;
              if (!isVisibleEl(child)) continue;
              child.animate(
                [
                  { opacity: 0, transform: 'translate3d(0, -3px, 0)' },
                  { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                ],
                {
                  duration: Math.max(140, durs.openDur - 30),
                  delay: Math.min(idx * 12, 48),
                  easing: UI_EASE,
                  fill: 'backwards',
                },
              );
              idx++;
            }
          }

          let cleaned = false;
          const cleanup = (cancelAnims) => {
            if (cleaned) return;
            cleaned = true;
            activeControllers.delete(ctrl);
            if (trigger.__beautyCtrl === ctrl) trigger.__beautyCtrl = null;
            if (ctrl.timer) clearTimeout(ctrl.timer);
            if (cancelAnims) {
              for (const a of anims) {
                try {
                  a.cancel();
                } catch (_) {}
              }
            }
            for (let i = 0; i < vis.length; i++) {
              if (vis[i].isConnected) vis[i].style.overflow = boxes[i].prevOverflow;
            }
          };

          const ctrl = {
            mode: 'open',
            targets: vis,
            boxes,
            anims,
            timer: setTimeout(() => cleanup(false), durs.openDur + 60),
            cleanup,
          };
          trigger.__beautyCtrl = ctrl;
          activeControllers.add(ctrl);

          if (anims.length > 0) {
            anims[0].onfinish = () => cleanup(false);
            anims[0].oncancel = () => cleanup(false);
          } else {
            cleanup(false);
          }
        };

        const startClose = (trigger, kind, isOpen, targets, fromFrames, savedBoxes) => {
          const vis = targets.filter(isVisibleEl).slice(0, 24);
          if (vis.length === 0) return false;

          const boxes = savedBoxes && savedBoxes.length === vis.length ? savedBoxes : vis.map(measureBox);
          let totalH = 0;
          for (const b of boxes) totalH += b.rectH;
          const durs = computeDurs(totalH);
          if (!durs) return false;

          const chevs = markClosingChevrons(trigger);
          for (const el of vis) el.style.overflow = 'hidden';

          const anims = [];
          for (let i = 0; i < vis.length; i++) {
            const el = vis[i];
            if (typeof el.animate !== 'function') continue;
            const box = boxes[i];
            const startF = fromFrames && fromFrames[i] ? fromFrames[i] : toOpenFrame(box, 1, 0);
            const anim = el.animate(
              [startF, { offset: 0.38, opacity: 0 }, toClosedFrame(box, 0, -3)],
              { duration: durs.closeDur, easing: DRAWER_EASE, fill: 'forwards' },
            );
            anims.push(anim);
          }

          let committed = false;
          let cleaned = false;

          const cleanup = (cancelAnims) => {
            if (cleaned) return;
            cleaned = true;
            activeControllers.delete(ctrl);
            if (trigger.__beautyCtrl === ctrl) trigger.__beautyCtrl = null;
            if (ctrl.timer) clearTimeout(ctrl.timer);
            if (ctrl.postTimer) clearTimeout(ctrl.postTimer);
            if (cancelAnims) {
              for (const a of anims) {
                try {
                  a.cancel();
                } catch (_) {}
              }
            }
            for (let i = 0; i < vis.length; i++) {
              if (vis[i].isConnected) vis[i].style.overflow = boxes[i].prevOverflow;
            }
            clearClosingChevrons(chevs);
          };

          const commitClose = () => {
            if (committed || cleaned) return;
            committed = true;
            trigger.__beautyClosePass = true;
            try {
              if (trigger.isConnected) trigger.click();
            } finally {
              trigger.__beautyClosePass = false;
            }
            ctrl.postTimer = setTimeout(() => cleanup(true), 120);
            afterCommit(() => !isOpen(), () => cleanup(true));
          };

          const ctrl = {
            mode: 'close',
            targets: vis,
            boxes,
            anims,
            timer: setTimeout(commitClose, durs.closeDur + 45),
            postTimer: 0,
            cleanup,
          };
          trigger.__beautyCtrl = ctrl;
          activeControllers.add(ctrl);

          if (anims.length > 0) {
            anims[0].onfinish = commitClose;
          } else {
            commitClose();
          }
          return true;
        };

        const handleToggle = (e, target) => {
          const info = resolveDisclosure(target);
          if (!info) return;
          const { trigger, kind, isOpen, getTargets } = info;
          if (trigger.__beautyClosePass) return;

          const existing = trigger.__beautyCtrl;
          if (existing) {
            e.preventDefault();
            e.stopImmediatePropagation();
            e.stopPropagation();
            const currentFrames = existing.targets.map((el, i) => measureCurrentFrame(el, existing.boxes[i]));
            const savedTargets = existing.targets;
            const savedBoxes = existing.boxes;
            const prevMode = existing.mode;
            existing.cleanup(true);
            if (prevMode === 'close') {
              startOpen(trigger, kind, savedTargets, currentFrames, savedBoxes);
            } else {
              startClose(trigger, kind, isOpen, savedTargets, currentFrames, savedBoxes);
            }
            return;
          }

          if (isOpen()) {
            const started = startClose(trigger, kind, isOpen, getTargets());
            if (started) {
              e.preventDefault();
              e.stopImmediatePropagation();
              e.stopPropagation();
            }
            return;
          }

          afterCommit(() => isOpen() && getTargets().some(isVisibleEl), () => {
            startOpen(trigger, kind, getTargets());
          });
        };

        env.on(doc, 'click', (e) => handleToggle(e, e.target), true);
        env.on(
          doc,
          'keydown',
          (e) => {
            if (e.key === 'Enter' || e.key === ' ') handleToggle(e, e.target);
          },
          true,
        );
        env.dispose(() => {
          for (const ctrl of Array.from(activeControllers)) {
            ctrl.cleanup(true);
          }
          activeControllers.clear();
          for (const c of doc.querySelectorAll('[data-beauty-closing-chev]')) {
            c.removeAttribute('data-beauty-closing-chev');
          }
        });
      },
    };