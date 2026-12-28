《社会学一天速通》iOS 使用与打包说明
====================================

方式一：免安装 / PWA 离线版（最简单，推荐）
--------------------------------------------
1. 解压后把文件夹拖进 https://app.netlify.com/drop（或 GitHub Pages / Cloudflare Pages）生成网址。
2. 用 iPhone Safari 打开 → 点底部「分享 ↑」→ 选「添加到主屏幕」。
3. 打开桌面图标即可全屏离线复习，64 张原版 PPT 照片全部直出并支持放大！

方式二：GitHub Actions 云端打包原生 .ipa（Windows 可用）
--------------------------------------------------------
1. 在 GitHub 新建一个仓库（公开或私有均可），把本文件夹全部内容推送到 main 分支：
   git init
   git add .
   git commit -m "init sociology ios app"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/<你的仓库名>.git
   git push -u origin main
   （若打版本标签如 git tag v2.0.0 && git push origin v2.0.0，还会自动发布到 GitHub Releases。）
2. 打开仓库页面的「Actions」标签页，等待「Build iOS IPA」工作流运行完成（也可点 Run workflow 手动触发）。
3. 在运行结果页面底部的 Artifacts 中下载 `Sociology1Day-unsigned-ipa`，解压得到 `Sociology1Day-unsigned.ipa`。
4. 侧载安装到 iPhone（未签名 IPA，无付费开发者证书需使用以下任一工具签名安装）：
   - Sideloadly（Windows / macOS，用免费 Apple ID 签名，每 7 天续签一次）
   - AltStore / SideStore（无线续签）
   - 爱思助手 / 牛蛙助手 / TrollStore（TrollStore 支持免签永久安装，需兼容系统版本）

方式三：本地 macOS 打包原生 .ipa（需要 Mac + Xcode）
----------------------------------------------------
1. 确认已安装 Node.js 22+、Xcode 与 CocoaPods（如工程生成 Podfile）。
2. 在项目根目录执行：
   npm install
   npm run ios:ipa
3. 构建完成后可在 `dist/Sociology1Day-unsigned.ipa` 获取未签名安装包。
