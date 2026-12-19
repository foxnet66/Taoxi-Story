# 桃溪物语 · Taoxi Story

一款国风 3D 田园小游戏。带着小狐狸在桃溪村走走，收菜、喂兔子、去溪边垂钓，入夜后放一盏河灯。

## 本地运行

只需静态文件服务器，无需打包或安装前端依赖。在项目根目录运行

```sh
python3 -m http.server 8080 --directory dist
```

打开 [http://localhost:8080/](http://localhost:8080/)。Windows 也可用 `py` 代替 `python3`。直接双击 HTML 可能导致浏览器阻止配乐加载。

## 怎么玩

- 拖动画面旋转视角，滚轮或双指缩放，按住 Shift 拖动或双指拖动平移。按 Home 回到全景，按 H 隐藏或恢复界面。
- 轻点空地让小狐狸移动。点击成熟作物收获，点击空地块选种，再点水滴浇水。
- 把收成喂给小动物，或去茶寮换铜钱。溪钓时等鱼漂进入绿色区域再收竿。
- 完成「今日手记」领取铜钱、点亮河灯。回到小院休息即可进入下一天。

游戏进度保存在当前浏览器的 localStorage 中，默认不跨设备同步。清除站点数据会移除存档。

## 音乐

点右上角喇叭打开声音，点曲名可手动换曲。

| 场景 | 乐曲 | 音频文件 |
| --- | --- | --- |
| 白天 | 桃花风 | breeze.mp3 |
| 溪边 | 溪石浅 | brook.mp3 |
| 茶寮 | 一盏春 | tea.mp3 |
| 夜晚 | 灯照水 | lantern.mp3 |

四首完整配乐都在 `dist/music/`，运行游戏无需重新生成。若要修改编曲，可编辑 `score.py`。安装 Python 3.10 或以上版本及 FFmpeg，确保命令行能找到 `ffmpeg`，然后在项目根目录执行

```sh
python3 -m pip install numpy scipy
python3 score.py
```

重新生成会覆盖原有 MP3。也可用 `python3 score.py breeze` 单独生成《桃花风》。

## 项目结构

- `dist/index.html` 和 `dist/style.css` 提供游戏入口与响应式界面。
- `dist/ink.js` 实现 WebGL 以及软件渲染回退。
- `dist/paint.js`、`dist/valley.js`、`dist/build.js`、`dist/life.js` 绘制山水、建筑、植物和动物。
- `dist/game.js`、`dist/icons.js`、`dist/music.js` 管理玩法、交互、存档和声音。
- `dist/vendor/` 包含 Ma Shan Zheng 和 Noto Serif SC 的字体子集及各自的 SIL Open Font License 文本。

部署时可直接将 `dist/` 作为静态站点根目录。
