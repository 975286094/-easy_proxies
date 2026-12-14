import base64, os

os.chdir('/var/minis/workspace/yicheng4k')
payload = open('payload.min.js', encoding='utf-8').read()
assert '</script' not in payload.lower(), 'payload needs escaping'
b64 = base64.b64encode(payload.encode('utf-8')).decode('ascii')
assert not any(c in b64 for c in ['"', "'", '\\', '$', '\n', '\r']), 'b64 has unsafe chars'
# HTML 属性无引号；atob 用单引号；整个 tag 内绝不含双引号 -> 可被 Loon 双引号字符串安全包裹
tag = "<script data-yc4k=1>eval(decodeURIComponent(escape(atob('" + b64 + "'))))</script>"
assert '"' not in tag and '\n' not in tag, 'tag has unsafe chars'

# ---- Rewrite 单文件版：外层字符串用双引号 ----
L = []
L.append("#!name = 一城影视 4K解析·选播放器")
L.append("#!desc = 一城影视(mh.yichengwlkj.com)播放页注入4K解析浮层：抓取页面真实mp4直链，可选系统/VLC/nPlayer/Infuse/OutPlayer/IINA打开或复制直链。页面的AI 4K开关属VIP功能，本插件抓取当前实际播放画质直链。")
L.append("#!author = Pike")
L.append("#!system = iOS,iPadOS")
L.append("#!loon_version = 3.5.1(983)")
L.append("")
L.append("[Rewrite]")
prefix = 'response if ${url} ~= /^https?:\\/\\/mh\\.yichengwlkj\\.com\\/drama\\//i and ${response.status} == 200 then response.body.replace(/<\\/body\\s*>/i, "'
L.append(prefix + tag + '</body>")')
L.append("")
L.append("[MitM]")
L.append("hostname = mh.yichengwlkj.com")
rewrite = "\n".join(L) + "\n"
open('yicheng-4k-rewrite.lpx', 'w', encoding='utf-8').write(rewrite)

# ---- Script 兼容版 response.js ----
rs = """(function () {
  var headers = $response.headers || {};
  var ct = headers["Content-Type"] || headers["content-type"] || "";
  if ($response.status !== 200 || !/text\\/html/i.test(ct)) { $done({}); return; }
  var body = $response.body;
  if (!body || typeof body !== "string" || body.indexOf("data-yc4k") !== -1) { $done({}); return; }
  var tag = "__TAG__";
  if (/(<\\/body\\s*>)/i.test(body)) {
    body = body.replace(/(<\\/body\\s*>)/i, tag + "$1");
  } else if (/(<\\/html\\s*>)/i.test(body)) {
    body = body.replace(/(<\\/html\\s*>)/i, tag + "</html>");
  } else { body += tag; }
  var h = Object.assign({}, headers);
  h["Cache-Control"] = "no-store";
  $done({ status: $response.status, headers: h, body: body });
})();
""".replace('__TAG__', tag)
open('inject-response.js', 'w', encoding='utf-8').write(rs)

open('inject.tag.txt', 'w', encoding='utf-8').write(tag)
print('payload bytes:', len(payload.encode('utf-8')))
print('b64 len:', len(b64))
print('tag len:', len(tag))
print('rewrite len:', len(rewrite))
print('rs len:', len(rs))
print('rewrite rewrite-line tail:', [l for l in L if l.startswith('response if')][0][-40:])
print('OK')
