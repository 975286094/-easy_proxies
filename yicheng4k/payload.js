/* ============================================================
 * 一城影视 4K 解析 · 播放器选择浮层（注入到页面的 JS）
 * 由 Loon 插件通过 response.body.replace 注入到 </body> 前
 * 原理：抓取页面内真实 <video src>（服务端签发的 mp4 直链，
 *       含 auth_key 签名），弹出播放器列表，点击用 scheme 唤起。
 * ============================================================ */
(function () {
  if (window.__YC4K_INJECTED__) return;
  window.__YC4K_INJECTED__ = true;

  var currentUrl = '';
  var root = null;

  function b64(s) {
    try { return btoa(unescape(encodeURIComponent(s))); } catch (e) { return btoa(s); }
  }
  function enc(s) { return encodeURIComponent(s); }
  function copyText(t) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t); return; }
    } catch (e) {}
    var ta = document.createElement('textarea');
    ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  // 换取不带签名过期的可用 4K 地址：直接抓页面上当前 video 的 src
  function grab() {
    var v = document.querySelector('video');
    if (!v) return;
    var u = v.getAttribute('src') || v.src || v.currentSrc || '';
    if (u && u.indexOf('http') === 0 && u !== currentUrl) {
      currentUrl = u; render();
    }
  }

  var PLAYERS = [
    { name: '系统播放器 / Safari', icon: '▶️', open: function (u) { location.href = u; } },
    { name: 'VLC', icon: '🔺', open: function (u) { location.href = 'vlc://' + u; } },
    { name: 'nPlayer', icon: '🎧', open: function (u) { location.href = 'nplayer-' + b64(u); } },
    { name: 'Infuse', icon: '🎬', open: function (u) { location.href = 'infuse://x-callback-url/play?url=' + enc(u); } },
    { name: 'OutPlayer', icon: '🖥️', open: function (u) { location.href = 'outplayer://x-callback-url/play?url=' + enc(u); } },
    { name: 'IINA (Mac)', icon: '🟦', open: function (u) { location.href = 'iina://weblink?url=' + enc(u); } },
    { name: '复制直链到剪贴板', icon: '📋', open: function (u) { copyText(u); } }
  ];

  function quality(u) {
    if (/4k|uhd/i.test(u)) return '4K / 超清';
    if (/-hd\.mp4/i.test(u)) return '高清';
    return '标清/默认';
  }
  function title() {
    var el = document.querySelector('.one-line') || document.querySelector('h1');
    return (el && el.textContent.trim()) || (document.title || '').replace(/-.*$/, '').trim() || '一城影视';
  }
  function render() {
    var info = document.getElementById('__YC4K_INFO__');
    if (!info) return;
    if (!currentUrl) { info.textContent = '等待视频地址…点击播放后出现'; return; }
    var short = currentUrl.split('?')[0].split('/').pop();
    info.textContent = '[' + quality(currentUrl) + '] ' + title() + '\n' + short;
    info.style.whiteSpace = 'pre-line';
  }

  function build() {
    root = document.createElement('div');
    root.id = '__YC4K_ROOT__';
    root.innerHTML = [
      '<style>',
      '#__YC4K_ROOT__{position:fixed;z-index:2147483647;right:14px;bottom:88px;font-family:-apple-system,system-ui,sans-serif;}',
      '#__YC4K_FAB__{width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,#00A3FF,#0066FF);color:#fff;',
      'display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;letter-spacing:.5px;',
      'box-shadow:0 6px 20px rgba(0,102,255,.45);cursor:pointer;user-select:none;border:2px solid rgba(255,255,255,.85);}',
      '#__YC4K_PANEL__{position:absolute;right:0;bottom:72px;width:248px;background:rgba(20,22,28,.96);color:#fff;',
      'border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:12px;box-shadow:0 10px 34px rgba(0,0,0,.5);',
      'display:none;}',
      '#__YC4K_PANEL__.on{display:block;}',
      '#__YC4K_PANEL__ h4{margin:0 0 4px;font-size:14px;}',
      '#__YC4K_INFO__{font-size:11px;color:#8ad4ff;margin-bottom:10px;word-break:break-all;line-height:1.45;}',
      '#__YC4K_PANEL__ button{display:flex;align-items:center;gap:8px;width:100%;margin:4px 0;padding:9px 10px;',
      'border:0;border-radius:9px;background:rgba(255,255,255,.09);color:#fff;font-size:13px;cursor:pointer;text-align:left;}',
      '#__YC4K_PANEL__ button:active{background:rgba(0,163,255,.35);}',
      '#__YC4K_PANEL__ .tools{display:flex;gap:6px;margin-top:8px;}',
      '#__YC4K_PANEL__ .tools button{justify-content:center;font-size:12px;padding:7px 4px;margin:0;}',
      '</style>',
      '<div id="__YC4K_PANEL__">',
      '<h4>🎞️ 一城 4K 解析 · 选播放器</h4>',
      '<div id="__YC4K_INFO__">等待视频地址…点击播放后出现</div>',
      '<div id="__YC4K_LIST__"></div>',
      '<div class="tools">',
      '<button id="__YC4K_REGRAB__">🔄 重新获取</button>',
      '<button id="__YC4K_COPY__">📋 复制</button>',
      '<button id="__YC4K_CLOSE__">✕ 关闭</button>',
      '</div></div>',
      '<div id="__YC4K_FAB__">4K<br>解析</div>'
    ].join('');
    document.body.appendChild(root);

    var fab = document.getElementById('__YC4K_FAB__');
    var panel = document.getElementById('__YC4K_PANEL__');
    fab.addEventListener('click', function (e) { e.stopPropagation(); grab(); panel.classList.toggle('on'); });
    document.addEventListener('click', function (e) { if (!root.contains(e.target)) panel.classList.remove('on'); });
    document.getElementById('__YC4K_CLOSE__').addEventListener('click', function () { panel.classList.remove('on'); });
    document.getElementById('__YC4K_COPY__').addEventListener('click', function () { copyText(currentUrl); });
    document.getElementById('__YC4K_REGRAB__').addEventListener('click', function () { grab(); });

    var list = document.getElementById('__YC4K_LIST__');
    PLAYERS.forEach(function (p) {
      var b = document.createElement('button');
      b.innerHTML = '<span>' + p.icon + '</span><span>' + p.name + '</span>';
      b.addEventListener('click', function () {
        if (!currentUrl) { grab(); if (!currentUrl) { alert('还没抓到视频地址，请先点播放'); return; } }
        p.open(currentUrl);
      });
      list.appendChild(b);
    });
  }

  function init() {
    build(); grab();
    var mo = new MutationObserver(function () { grab(); });
    mo.observe(document.documentElement || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    setInterval(grab, 800);
  }
  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init);
})();
