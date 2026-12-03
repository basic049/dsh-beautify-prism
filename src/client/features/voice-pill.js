/* 46-voice-pill.js — Compact animated wave indicator for @deepseek-ai/dsh-experimental-client-ui-voice-input */
    const voicePill = {
      id: 'voice-pill',
      title: '紧凑语音收音',
      defaultOn: true,
      setup(env) {
        doc.documentElement.setAttribute('data-beautify-voice', '');
        env.dispose(() => {
          doc.documentElement.removeAttribute('data-beautify-voice');
          for (const el of doc.querySelectorAll('.beauty-voice-indicator')) el.remove();
        });

        env.style(
          [
            '@keyframes beauty-voice-wave {',
            '  0%, 100% { transform: scaleY(0.28); }',
            '  50% { transform: scaleY(1); }',
            '}',
            '@keyframes beauty-voice-pill-in {',
            '  from { opacity: 0; transform: translate3d(8px, 0, 0) scale(0.92); }',
            '  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }',
            '}',
            '@keyframes beauty-voice-halo {',
            '  0%, 100% { opacity: 0.45; transform: scale(1); }',
            '  50% { opacity: 0; transform: scale(1.06, 1.24); }',
            '}',
            'html[data-beautify-voice] [data-composer-card] > [class*="_row"]:has([data-voice-activity]) > [class*="_tools"][hidden],',
            'html[data-beautify-voice] [data-composer-card] > [class*="_row"]:has([data-voice-activity]) [class*="_standardControls"][hidden] {',
            '  display: contents !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] > [class*="_row"]:has([data-voice-activity]) [class*="_activityExpanded"],',
            'html[data-beautify-voice] [data-composer-card] > [class*="_row"]:has([data-voice-activity]) [class*="_activity"] {',
            '  flex: 0 0 auto !important;',
            '  width: auto !important;',
            '  min-width: 0 !important;',
            '  max-width: 100% !important;',
            '}',
            '@container (max-width: 620px) {',
            '  html[data-beautify-voice] [data-composer-card] > [class*="_row"]:has([data-voice-activity]) .beauty-bar {',
            '    display: none !important;',
            '  }',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity] {',
            '  position: relative !important;',
            '  width: auto !important;',
            '  min-width: 0 !important;',
            '  min-height: 28px !important;',
            '  height: 28px !important;',
            '  padding: 0 4px 0 9px !important;',
            '  gap: 5px !important;',
            '  border-radius: 999px !important;',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  box-sizing: border-box !important;',
            '  flex: 0 0 auto !important;',
            '  transform-origin: right center !important;',
            '  animation: beauty-voice-pill-in 220ms cubic-bezier(0.22, 1.12, 0.36, 1) both;',
            '  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="recording"]::before {',
            "  content: '';",
            '  position: absolute;',
            '  inset: -1px;',
            '  border-radius: inherit;',
            '  border: 1.5px solid currentColor;',
            '  pointer-events: none;',
            '  animation: beauty-voice-halo 1.8s cubic-bezier(0.23, 1, 0.32, 1) infinite;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="recording"] {',
            '  background: color-mix(in srgb, #e5484d 10%, var(--dsw-alias-bg-layer-2, #ffffff)) !important;',
            '  border: 1px solid color-mix(in srgb, #e5484d 28%, transparent) !important;',
            '  color: #b91c1c !important;',
            '}',
            'html[data-beautify-voice] body[data-ds-dark-theme] [data-composer-card] [data-voice-activity="recording"] {',
            '  background: color-mix(in srgb, #f87171 14%, var(--dsw-alias-bg-layer-2, #1b1e24)) !important;',
            '  border-color: color-mix(in srgb, #f87171 32%, transparent) !important;',
            '  color: #fca5a5 !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="requesting"],',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="transcribing"] {',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 10%, var(--dsw-alias-bg-layer-2, #ffffff)) !important;',
            '  border: 1px solid color-mix(in srgb, var(--b-accent, #4f8dff) 26%, transparent) !important;',
            '  color: var(--b-accent, #4f8dff) !important;',
            '}',
            'html[data-beautify-voice] body[data-ds-dark-theme] [data-composer-card] [data-voice-activity="requesting"],',
            'html[data-beautify-voice] body[data-ds-dark-theme] [data-composer-card] [data-voice-activity="transcribing"] {',
            '  background: color-mix(in srgb, var(--b-accent, #4f8dff) 14%, var(--dsw-alias-bg-layer-2, #1b1e24)) !important;',
            '  border-color: color-mix(in srgb, var(--b-accent, #4f8dff) 32%, transparent) !important;',
            '  color: #93c5fd !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="feedback"] {',
            '  max-width: min(220px, 52cqi) !important;',
            '  border: 1px solid var(--b-agy-line-strong, rgba(15, 23, 42, 0.14)) !important;',
            '  background: var(--dsw-alias-bg-layer-2, #ffffff) !important;',
            '  color: var(--dsw-alias-label-secondary) !important;',
            '}',
            'html[data-beautify-voice] body[data-ds-dark-theme] [data-composer-card] [data-voice-activity="feedback"] {',
            '  background: var(--dsw-alias-bg-layer-2, #1b1e24) !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity] [class*="_waveform"] {',
            '  display: none !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="requesting"] [class*="_activityMessage"],',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="transcribing"] [class*="_activityMessage"] {',
            '  display: none !important;',
            '}',
            'html[data-beautify-voice] .beauty-voice-indicator {',
            '  order: 1 !important;',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  gap: 6px !important;',
            '  cursor: pointer !important;',
            '  user-select: none !important;',
            '  min-width: 0 !important;',
            '}',
            'html[data-beautify-voice] .beauty-voice-bars {',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  gap: 2px !important;',
            '  height: 14px !important;',
            '  flex: none !important;',
            '}',
            'html[data-beautify-voice] .beauty-voice-bars > i {',
            '  display: block !important;',
            '  width: 2.25px !important;',
            '  height: 13px !important;',
            '  border-radius: 999px !important;',
            '  background: currentColor !important;',
            '  transform-origin: center !important;',
            '  will-change: transform;',
            '  animation: beauty-voice-wave 560ms ease-in-out infinite;',
            '}',
            'html[data-beautify-voice] .beauty-voice-bars > i:nth-child(1) { animation-duration: 560ms; animation-delay: -120ms; }',
            'html[data-beautify-voice] .beauty-voice-bars > i:nth-child(2) { animation-duration: 480ms; animation-delay: -340ms; }',
            'html[data-beautify-voice] .beauty-voice-bars > i:nth-child(3) { animation-duration: 640ms; animation-delay: -200ms; }',
            'html[data-beautify-voice] .beauty-voice-bars > i:nth-child(4) { animation-duration: 520ms; animation-delay: -440ms; }',
            'html[data-beautify-voice] [data-voice-activity="requesting"] .beauty-voice-bars > i,',
            'html[data-beautify-voice] [data-voice-activity="transcribing"] .beauty-voice-bars > i {',
            '  animation-duration: 820ms !important;',
            '  opacity: 0.88;',
            '}',
            'html[data-beautify-voice] .beauty-voice-label {',
            '  font-size: 12px !important;',
            '  font-weight: 500 !important;',
            '  line-height: 1 !important;',
            '  white-space: nowrap !important;',
            '  letter-spacing: -0.01em !important;',
            '}',
            '@container (max-width: 460px) {',
            '  html[data-beautify-voice] .beauty-voice-label,',
            '  html[data-beautify-voice] [data-voice-activity] [class*="_activityMessage"] {',
            '    display: none !important;',
            '  }',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity] [class*="_roundButton"] {',
            '  width: 20px !important;',
            '  height: 20px !important;',
            '  min-width: 20px !important;',
            '  min-height: 20px !important;',
            '  padding: 0 !important;',
            '  border-radius: 999px !important;',
            '  border: 0 !important;',
            '  background: transparent !important;',
            '  color: inherit !important;',
            '  display: inline-flex !important;',
            '  align-items: center !important;',
            '  justify-content: center !important;',
            '  flex: none !important;',
            '  transition: background-color 140ms ease, opacity 140ms ease, transform 120ms cubic-bezier(0.23, 1, 0.32, 1) !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity] [class*="_roundButton"]:first-child {',
            '  order: 3 !important;',
            '  opacity: 0.72;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity="recording"] [class*="_roundButton"]:last-of-type {',
            '  order: 2 !important;',
            '  background: color-mix(in srgb, currentColor 14%, transparent) !important;',
            '}',
            '@media (hover: hover) and (pointer: fine) {',
            '  html[data-beautify-voice] [data-composer-card] [data-voice-activity] [class*="_roundButton"]:first-child:hover:not(:disabled) {',
            '    opacity: 1;',
            '    background: color-mix(in srgb, currentColor 12%, transparent) !important;',
            '  }',
            '  html[data-beautify-voice] [data-composer-card] [data-voice-activity="recording"] [class*="_roundButton"]:last-of-type:hover:not(:disabled) {',
            '    background: color-mix(in srgb, currentColor 22%, transparent) !important;',
            '  }',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity] [class*="_roundButton"] svg {',
            '  width: 11px !important;',
            '  height: 11px !important;',
            '}',
            'html[data-beautify-voice] [data-composer-card] [data-voice-activity] [class*="_activityMessage"] {',
            '  order: 1 !important;',
            '  flex: 0 1 auto !important;',
            '  max-width: 120px !important;',
            '  font-size: 12px !important;',
            '  font-weight: 500 !important;',
            '  color: inherit !important;',
            '  gap: 5px !important;',
            '}',
            '@media (prefers-reduced-motion: reduce) {',
            '  html[data-beautify-voice] [data-composer-card] [data-voice-activity] {',
            '    animation: beauty-voice-pill-in 150ms ease both !important;',
            '    transform: none !important;',
            '  }',
            '  html[data-beautify-voice] [data-composer-card] [data-voice-activity="recording"]::before {',
            '    animation: none !important;',
            '    opacity: 0 !important;',
            '  }',
            '  html[data-beautify-voice] .beauty-voice-bars > i {',
            '    animation: none !important;',
            '  }',
            '  html[data-beautify-voice] .beauty-voice-bars > i:nth-child(1) { transform: scaleY(0.45); }',
            '  html[data-beautify-voice] .beauty-voice-bars > i:nth-child(2) { transform: scaleY(0.9); }',
            '  html[data-beautify-voice] .beauty-voice-bars > i:nth-child(3) { transform: scaleY(0.65); }',
            '  html[data-beautify-voice] .beauty-voice-bars > i:nth-child(4) { transform: scaleY(0.4); }',
            '}',
          ].join('\n'),
          'beauty-voice-pill-style',
        );

        const syncVoiceNodes = () => {
          const nodes = doc.querySelectorAll('[data-composer-card] [data-voice-activity]');
          for (const el of nodes) {
            const phase = el.getAttribute('data-voice-activity');
            let ind = el.querySelector(':scope > .beauty-voice-indicator');
            if (phase === 'recording' || phase === 'requesting' || phase === 'transcribing') {
              if (!ind) {
                ind = doc.createElement('span');
                ind.className = 'beauty-voice-indicator';
                ind.setAttribute('data-beautify-owned', '');
                ind.innerHTML =
                  '<span class="beauty-voice-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
                  '<span class="beauty-voice-label"></span>';
                ind.addEventListener('click', (ev) => {
                  if (el.getAttribute('data-voice-activity') !== 'recording') return;
                  ev.preventDefault();
                  ev.stopPropagation();
                  const btns = el.querySelectorAll('button[class*="_roundButton"]');
                  const stopBtn = btns.length > 1 ? btns[btns.length - 1] : null;
                  if (stopBtn) stopBtn.click();
                });
                el.insertBefore(ind, el.firstChild);
              }
              const lbl = ind.querySelector('.beauty-voice-label');
              const text =
                phase === 'recording' ? '正在收音' : phase === 'requesting' ? '准备中…' : '转写中…';
              if (lbl && lbl.textContent !== text) lbl.textContent = text;
              ind.title = phase === 'recording' ? '正在收音，点击完成' : text;
            } else if (ind) {
              ind.remove();
            }
          }
        };

        let rafId = 0;
        const syncSoon = () => {
          if (rafId) return;
          rafId = raf(() => {
            rafId = 0;
            syncVoiceNodes();
          });
        };

        const mo = new MutationObserver(syncSoon);
        mo.observe(doc.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-voice-activity'],
        });
        env.dispose(() => {
          mo.disconnect();
          if (rafId) cancelRaf(rafId);
        });
        syncVoiceNodes();
      },
    };
