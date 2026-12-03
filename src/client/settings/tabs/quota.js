/* settings/tabs/quota.js — Quota & balance configuration tab */
    function buildQuotaTab(pane, ui) {
      const { addEl, listen, group, row } = ui;
      const gQuotaLive = group(pane, '实时额度状态', 'API Key 仅保存在宿主本地 ~/.dsh/dsh-beautify-quota.json，不会暴露到前端。');
      const qStatusRow = addEl('div', { class: 'beauty-quota-status' }, gQuotaLive);
      const qKpiWrap = addEl('div', { class: 'beauty-quota-kpi' }, qStatusRow);
      const qValEl = addEl('b', { class: 'beauty-quota-big', text: '—' }, qKpiWrap);
      const qMetaEl = addEl('span', { class: 'beauty-quota-meta', text: '正在读取…' }, qKpiWrap);
      const qRefreshBtn = addEl('button', { class: 'beauty-page-reset', type: 'button', text: '立即刷新' }, qStatusRow);

      const gQuotaCfg = group(pane, '数据源配置', '支持 DeepSeek 官方 /user/balance 及 OpenAI 兼容接口。');
      let curMode = 'auto';
      const modeRow = row(gQuotaCfg, '查询模式', '自动检测会优先读取已保存的 Key 或系统环境变量');
      const modeSeg = addEl('div', { class: 'beauty-seg', role: 'radiogroup' }, modeRow);
      const modeBtns = [];
      for (const m of [
        { value: 'auto', label: '自动' },
        { value: 'deepseek', label: 'DeepSeek 官方' },
        { value: 'openai', label: 'OpenAI 兼容' },
      ]) {
        const b = addEl('button', { class: 'beauty-seg-btn', type: 'button', role: 'radio', 'data-value': m.value, text: m.label }, modeSeg);
        listen(b, 'click', () => {
          curMode = m.value;
          paintMode();
        });
        modeBtns.push(b);
      }

      const urlRow = row(gQuotaCfg, '接口 Base URL', 'OpenAI 兼容接口必填，例如 https://api.example.com/v1');
      const urlInput = addEl('input', {
        class: 'beauty-text-input',
        type: 'url',
        placeholder: 'https://api.deepseek.com',
        'aria-label': '接口 Base URL',
      }, urlRow);

      const keyRow = row(gQuotaCfg, 'API Key', '留空则保留已保存的密钥');
      const keyWrap = addEl('div', { class: 'beauty-key-wrap' }, keyRow);
      const keyInput = addEl('input', {
        class: 'beauty-text-input',
        type: 'password',
        placeholder: 'sk-...',
        'aria-label': 'API Key',
      }, keyWrap);
      const keyMaskBadge = addEl('span', { class: 'beauty-key-mask', hidden: 'true' }, keyWrap);

      const actionRow = addEl('div', { class: 'beauty-form-actions' }, gQuotaCfg);
      const saveMsg = addEl('span', { class: 'beauty-save-msg' }, actionRow);
      const clearKeyBtn = addEl('button', { class: 'beauty-page-reset', type: 'button', text: '清除密钥' }, actionRow);
      const saveBtn = addEl('button', { class: 'beauty-primary-btn', type: 'button', text: '保存并测试' }, actionRow);

      const paintMode = () => {
        for (const b of modeBtns) {
          const on = b.getAttribute('data-value') === curMode;
          b.setAttribute('data-on', on ? '1' : '0');
          b.setAttribute('aria-checked', on ? 'true' : 'false');
        }
        urlRow.hidden = curMode === 'deepseek';
      };

      const loadQuotaView = async (force) => {
        try {
          const [cfgRes, balRes] = await Promise.all([
            fetch('/api/dsh-beautify/balance-config').then((r) => (r.ok ? r.json() : null)),
            fetch('/api/dsh-beautify/balance' + (force ? '?force=1' : '')).then((r) => (r.ok ? r.json() : null)),
          ]);
          if (cfgRes && cfgRes.ok) {
            curMode = cfgRes.mode || 'auto';
            urlInput.value = cfgRes.baseUrl || '';
            if (cfgRes.hasKey && cfgRes.keyMask) {
              keyMaskBadge.textContent = '已保存 ' + cfgRes.keyMask;
              keyMaskBadge.hidden = false;
            } else {
              keyMaskBadge.hidden = true;
            }
            paintMode();
          }
          if (balRes) {
            const cur = balRes.currency || '¥';
            qValEl.textContent =
              balRes.configured && typeof balRes.total === 'number' ? cur + balRes.total.toFixed(2) : '未配置';
            const parts = [balRes.source || '未配置'];
            if (balRes.pricing) parts.push(balRes.pricing.label + ' · 剩 ' + balRes.pricing.nextIn);
            if (balRes.error) parts.push('错误: ' + balRes.error);
            qMetaEl.textContent = parts.join('  ·  ');
          }
        } catch (_) {
          qMetaEl.textContent = '无法连接宿主额度服务';
        }
      };

      listen(qRefreshBtn, 'click', () => {
        qMetaEl.textContent = '正在刷新…';
        loadQuotaView(true);
        window.dispatchEvent(new CustomEvent('dsh-beautify:quota-refresh'));
      });

      listen(clearKeyBtn, 'click', async () => {
        try {
          await fetch('/api/dsh-beautify/balance-config', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ clearKey: true }),
          });
          keyInput.value = '';
          saveMsg.textContent = '已清除密钥';
          loadQuotaView(true);
          window.dispatchEvent(new CustomEvent('dsh-beautify:quota-refresh'));
        } catch (_) {}
      });

      listen(saveBtn, 'click', async () => {
        saveMsg.textContent = '正在保存并测试…';
        try {
          const res = await fetch('/api/dsh-beautify/balance-config', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              mode: curMode,
              baseUrl: urlInput.value.trim(),
              apiKey: keyInput.value.trim(),
            }),
          });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          keyInput.value = '';
          await loadQuotaView(true);
          window.dispatchEvent(new CustomEvent('dsh-beautify:quota-refresh'));
          saveMsg.textContent = '已保存';
        } catch (err) {
          saveMsg.textContent = '保存失败: ' + (err?.message || '未知错误');
        }
      });

      paintMode();
      loadQuotaView(false);

    }
