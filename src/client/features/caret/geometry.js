/* features/caret/geometry.js — caret & mirror measurement */
    function createCaretGeometry(doc, mirror) {
        function contentOrigin(field) {
          const cs = window.getComputedStyle(field);
          const box = field.getBoundingClientRect();
          return {
            x: box.left + num(cs.borderLeftWidth) + num(cs.paddingLeft),
            y: box.top + num(cs.borderTopWidth) + num(cs.paddingTop),
            lineHeight: num(cs.lineHeight) || num(cs.fontSize) * 1.4 || 18,
          };
        }

        /**
         * The caret is sized to the *glyph box*, never to the line box.
         * 1.28em is the ascender→descender span of the editor face; centring that span inside
         * the line box is what makes the caret read as part of the text instead of as a bar
         * that is visibly taller than the characters next to it.
         */
        function metricsFor(field) {
          const cs = window.getComputedStyle(field);
          const fs = num(cs.fontSize) || 14;
          const lh = num(cs.lineHeight) || fs * 1.45;
          const gh = clamp(Math.round(fs * 1.28), 12, 32);
          return { fs, lh, gh };
        }

        function rectInField(field) {
          const cs = window.getComputedStyle(field);
          const box = field.getBoundingClientRect();
          const props = [
            'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing',
            'textTransform', 'lineHeight', 'paddingTop', 'paddingRight', 'paddingBottom',
            'paddingLeft', 'borderTopWidth', 'borderLeftWidth', 'boxSizing', 'textIndent',
          ];
          for (const p of props) mirror.style[p] = cs[p];
          mirror.style.width = box.width + 'px';
          mirror.style.height = 'auto';

          const value = field.value != null ? String(field.value) : '';
          const pos = field.selectionStart != null ? field.selectionStart : value.length;
          mirror.textContent = '';
          mirror.appendChild(doc.createTextNode(value.slice(0, pos)));
          const marker = doc.createElement('span');
          marker.textContent = value.slice(pos, pos + 1) || '\u200b';
          mirror.appendChild(marker);

          const mRect = marker.getBoundingClientRect();
          const mBox = mirror.getBoundingClientRect();
          const lineHeight = num(cs.lineHeight) || num(cs.fontSize) * 1.4 || 18;
          return {
            x: box.left + (mRect.left - mBox.left) - field.scrollLeft,
            y: box.top + (mRect.top - mBox.top) - field.scrollTop,
            h: Math.min(Math.max(lineHeight, 10), box.height),
          };
        }

        const isBr = (n) => !!n && n.nodeType === 1 && n.nodeName === 'BR';

        /** A rect is only usable if it could plausibly belong to a glyph inside this editor. */
        function okRect(r, edR) {
          if (!r || r.height <= 0) return false;
          if (r.top < edR.top - 6 || r.bottom > edR.bottom + 8) return false;
          if (r.right < edR.left - 6 || r.left > edR.right + 6) return false;
          return true;
        }

        /** Nearest block-level ancestor inside the editor (a Lexical paragraph, list item — . */
        function blockOf(node, field) {
          let n = node && node.nodeType === 1 ? node : node ? node.parentElement : null;
          while (n && n !== field) {
            const d = window.getComputedStyle(n).display;
            if (d && d !== 'inline' && d !== 'contents' && d !== 'inline-block') return n;
            n = n.parentElement;
          }
          return null;
        }

        /**
         * Caret rect for a contenteditable.
         *
         * Returns null when the position cannot be measured at all — the caller hides the
         * caret instead of guessing. Guessing is what produced the two classic artefacts:
         * a caret pinned to the top-left of the box, and a caret sitting on the wrong line.
         */
        function rectInRich(field) {
          const edR = field.getBoundingClientRect();
          const sel = doc.getSelection();
          if (!sel || sel.rangeCount === 0 || !sel.anchorNode) return null;
          if (!field.contains(sel.anchorNode)) return null;

          const range = sel.getRangeAt(0);
          if (!range.collapsed) return null; // native selection paint is visible; a bar adds noise

          // 1. The range's own boxes. A wrapped caret yields one box per line — take the last.
          const rects = range.getClientRects();
          for (let i = rects.length - 1; i >= 0; i--) {
            if (okRect(rects[i], edR)) {
              return { x: rects[i].left, y: rects[i].top, h: rects[i].height };
            }
          }

          // 2. A caret parked on a line break. Lexical paints <br> nodes, and a collapsed
          //    range next to one reports a zero-size box. The <br> itself is measurable:
          //      路 data-lexical-managed-linebreak — it IS the empty line, the caret sits on it
          //      路 any other <br> — it closes the previous line, the caret opens the next one
          const sc = range.startContainer;
          const so = range.startOffset;
          const near = [];
          if (sc.nodeType === 1) {
            near.push(sc.childNodes[so], sc.childNodes[so - 1]);
            if (sc !== field) near.push(sc.nextSibling);
          } else {
            near.push(sc.nextSibling, sc.previousSibling);
            if (sc.parentNode) near.push(sc.parentNode.nextSibling);
          }
          for (const n of near) {
            if (!isBr(n)) continue;
            const r = n.getBoundingClientRect();
            if (!r || r.height <= 0 || r.top < edR.top - 6) continue;
            const managed = n.hasAttribute && n.hasAttribute('data-lexical-managed-linebreak');
            if (managed) return { x: r.left, y: r.top, h: r.height };
            const block = blockOf(n, field);
            const left = block ? block.getBoundingClientRect().left : edR.left;
            return { x: Math.max(left, edR.left + 1), y: r.bottom, h: r.height };
          }

          // 3. Block fallback: an empty paragraph, or a selection anchored on the editor root,
          //    gives a degenerate rect but the paragraph itself still has a line box.
          let block = blockOf(sc, field);
          if (!block && sc === field) {
            const c = sc.childNodes[so] || sc.childNodes[so - 1] || sc.firstElementChild;
            if (c && c.nodeType === 1) block = c;
          }
          if (block) {
            const br = block.getBoundingClientRect();
            if (br.height > 0 && br.top >= edR.top - 6) {
              const padL = num(window.getComputedStyle(block).paddingLeft);
              return { x: br.left + padL, y: br.top, h: br.height };
            }
          }

          // 4. A completely empty editor: the caret belongs at the start of the first line.
          //    That is a fact, not a guess — an empty contenteditable has exactly one empty
          //    paragraph and the caret cannot be anywhere else.
          const bare = (field.innerText || field.textContent || '').replace(/[\u200b\s]/g, '');
          if (!bare) {
            const o = contentOrigin(field);
            return { x: o.x, y: o.y, h: metricsFor(field).lh };
          }

          return null;
        }

        /** Intersection of every clipping ancestor — the area the caret is allowed in. */
        function clipBox(field) {
          let top = -Infinity;
          let bottom = Infinity;
          let left = -Infinity;
          let right = Infinity;
          let n = field;
          while (n && n !== doc.body && n !== doc.documentElement) {
            const cs = window.getComputedStyle(n);
            const vy = cs.overflowY && cs.overflowY !== 'visible';
            const vx = cs.overflowX && cs.overflowX !== 'visible';
            if (vy || vx) {
              const r = n.getBoundingClientRect();
              if (vy) {
                top = Math.max(top, r.top);
                bottom = Math.min(bottom, r.bottom);
              }
              if (vx) {
                left = Math.max(left, r.left);
                right = Math.min(right, r.right);
              }
            }
            n = n.parentElement;
          }
          return { top, bottom, left, right };
        }

      return { contentOrigin, metricsFor, rectInField, okRect, blockOf, rectInRich, clipBox };
    }
