# 一城影视 4K 解析 · 选播放器 Loon 插件

适用站点：`https://mh.yichengwlkj.com`（人人视频 / 一城影视）

## 原理

不破解接口签名，直接在播放页 `</body>` 前注入一段 JS：监听页面里真实的 `<video src>`（服务端签发的 mp4 直链，带 `auth_key`），点右下角「4K解析」浮球弹出播放器列表，一键把当前直链交给对应播放器打开，或复制到剪贴板。

> 关于 4K：页面上的「AI 4K」开关属于 VIP 功能，点了会跳 VIP 页。本插件抓取的是**当前页面实际播放的画质直链**；你若是 VIP、页面已切到 4K 源，插件抓到的就是 4K 地址。浮层会显示当前识别到的画质（4K/高清/标清）。

## 文件

| 文件 | 用途 |
|---|---|
| `yicheng-4k-rewrite.lpx` | **推荐**，新版 Loon 单文件版（3.5.1 build 983+），用 `[Rewrite]` 直接改 response body，无需外部脚本 |
| `yicheng-4k-script.lpx` + `inject-response.js` | 兼容版（老 Loon），Script 方式，两个文件需放在同一目录 |
| `payload.js` / `payload.min.js` | 注入浮层的 JS 源码与压缩版 |
| `gen.py` | 生成器：从 payload 生成两个插件（改了 payload 后重跑 `python3 gen.py`） |

## 安装（推荐 Rewrite 单文件版）

1. Loon → 插件 → 导入 `yicheng-4k-rewrite.lpx`。
2. 确认已安装并信任 MITM 证书（Loon → 配置 → MITM → 安装证书，并在 iOS 设置里信任）。
3. 打开 `https://mh.yichengwlkj.com/drama/任意剧集`，进入播放页。
4. 右下角出现蓝色「4K解析」浮球 → 点开 → 选择播放器或复制直链。

## 播放器支持

系统播放器 / Safari、VLC、nPlayer、Infuse、OutPlayer、IINA(Mac)、复制直链。

如果某个播放器没装，点它的按钮不会有效果；装了对应 App 即可通过 URL Scheme 唤起。需要新增播放器时，编辑 `payload.js` 里的 `PLAYERS` 数组，重跑 `python3 gen.py`。

## 排障

- 浮球没出现：检查 MITM 证书是否信任、插件是否启用、`[MitM] hostname` 是否含 `mh.yichengwlkj.com`。
- 点播放器提示「还没抓到地址」：先在页面点一下播放，等 video 出现后浮层会自动抓到地址（每 0.8 秒轮询）。
- 地址过期：mp4 直链带 `auth_key` 时效，过期后回到播放页重新点「🔄 重新获取」。
