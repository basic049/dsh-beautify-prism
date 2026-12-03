/* settings/tabs/about.js — About & open-source credits tab */
    function buildAboutTab(pane, ui) {
      const { addEl, group, row } = ui;
      const gInfo = group(pane, '关于 dsh-beautify', '面向 DeepSeek Harness 的 Antigravity + obsidian-prism 复刻美化插件。');
      const infoRow = row(gInfo, '版本与快捷键', 'Ctrl + Alt + B 打开设置页 · Ctrl + K 打开 Omni 命令面板');
      addEl('span', { class: 'beauty-page-ver', text: 'v' + VERSION }, infoRow);

      const gCredits = group(pane, '开源代码与项目鸣谢', '本项目在额度查询、安全架构与图标规范上参考并使用了以下开源项目：');
      const CREDITS = [
        {
          name: 'obsidian-prism',
          author: 'Antigravity 生态参照',
          desc: '提供材质层级、平滑光标、Omni 命令面板与整体视觉交互参考',
          url: '',
        },
        {
          name: 'dsh-codex-effort-slider',
          author: 'Microqian2th (MIT License)',
          desc: 'Codex 风格连续推理滑杆、紫罗兰星云能量层、22 颗黄金比星尘粒子与连续运动引擎源码移植与致谢',
          url: 'https://github.com/Microqian2th/dsh-codex-effort-slider',
        },
        {
          name: 'dsh-plugin-balance',
          author: 'Andrew111888',
          desc: '多渠道余额/额度查询、会话用量统计与峰谷计费设计参考',
          url: 'https://github.com/Andrew111888/dsh-plugin-balance',
        },
        {
          name: 'dsh-plugin-deepseek-balance',
          author: 'wzy816',
          desc: 'Host 侧密钥隔离安全快照架构与 DeepSeek 峰谷时段倒计时逻辑参考',
          url: 'https://github.com/wzy816/dsh-plugin-deepseek-balance',
        },
        {
          name: 'dsh-balance-widget',
          author: 'LL-cmyk-so',
          desc: '余额低额分级预警与消费明细展示思路参考',
          url: 'https://github.com/LL-cmyk-so/dsh-balance-widget',
        },
        {
          name: 'dsh-our-free-model',
          author: 'DeepSeek Harness 社区',
          desc: 'webServer 路由挂载与 Cordis 非阻塞子 Fiber 接入模式参考',
          url: '',
        },
        {
          name: 'Lucide Icons',
          author: 'Lucide Contributors (ISC License)',
          desc: '全部界面线性图标几何规范',
          url: 'https://lucide.dev',
        },
      ];
      for (const c of CREDITS) {
        const line = row(gCredits, c.name + ' · ' + c.author, c.desc);
        if (c.url) {
          addEl('a', {
            class: 'beauty-credit-link',
            href: c.url,
            target: '_blank',
            rel: 'noopener noreferrer',
            text: 'GitHub / 主页',
          }, line);
        }
      }

    }
