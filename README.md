# Card Studio · 3D 卡牌与周边编辑器

Card Studio 是一款在浏览器里制作和展示数字卡牌的工具。你可以把一张插画做成双面卡牌，拖动卡片观察闪箔随角度变化，翻到背面检查构图，再导出旋转 GIF 或 Windows 动态壁纸。

如果只有一张完整卡图，可以直接从「卡牌展示 → 卡片编辑」开始。想自己安排插画、边框和文字的位置，可以打开「多图层制卡」，把排版保存成模板，方便制作同系列的下一张卡。

[查看中文使用教程](使用教程.md) · [界面截图](#界面截图) · [本地运行](#本地运行) · [项目结构](#项目结构)

![卡牌展示界面，左侧为双面卡牌预览，右侧可切换场景、打光和底座](docs/screenshots/card.png)

## 主要功能

| 模式 | 可以做什么 |
| --- | --- |
| **卡牌展示** | 分别裁剪正反面，调整圆角与闪箔效果，切换灯光、底座和展示场景。支持快速套框、多图层排版、保存模板和导出 PNG、GIF 或动态壁纸。 |
| **吧唧工坊** | 用自己的图片制作圆形徽章预览，调整表面工艺和光照。上传黑白蒙版后，可以指定局部烫箔区域。 |
| **滚动抽卡** | 从卡池中单次或连续抽取卡牌，观看滚动动画，在右侧查看和清空抽取记录。 |
| **赛博色纸** | 上传插画，调整构图，预览作品装入边框后的展示效果。 |
| **杀戮尖塔** | 从图库选择插画，编辑卡名、费用、类型与效果描述，导出卡面 PNG 或 3D GIF。 |

## 界面截图

点击图片可查看原尺寸截图。

| 吧唧工坊 | 滚动抽卡 |
| --- | --- |
| [![圆形徽章的镭射效果与工艺调节面板](docs/screenshots/badge.png)](docs/screenshots/badge.png) | [![滚动卡池与抽取记录](docs/screenshots/draw.png)](docs/screenshots/draw.png) |
| **赛博色纸** | **杀戮尖塔** |
| [![横版插画装框预览](docs/screenshots/shikishi.png)](docs/screenshots/shikishi.png) | [![杀戮尖塔卡牌编辑器与插画图库](docs/screenshots/spire.png)](docs/screenshots/spire.png) |

## 本地运行

建议使用 Node.js 22.12 或更高版本。在仓库根目录执行以下命令。

~~~bash
npm ci
npm run dev
~~~

打开 [本地编辑器](http://localhost:5173/3djs/)。如果端口被占用，请使用终端显示的 Local 地址。

运行 `npm run build` 可执行 TypeScript 检查并生成 `dist/`，随后用 `npm run preview` 预览构建结果。

## 项目结构

项目使用 React 和 TypeScript 构建界面，通过 React Three Fiber 和 Three.js 渲染 3D 场景，由 Vite 启动开发服务和打包。

~~~text
3djs/
├── public/
│   ├── cards/             卡面、卡背和插画素材
│   ├── fonts/             字体
│   └── shikishi/          色纸素材
├── src/
│   ├── main.tsx           React 入口
│   ├── App.tsx            展示模式切换与页面布局
│   ├── components/        各模式界面、3D 预览、裁剪和控制面板
│   ├── designer/          多图层制卡、图层裁剪与模板管理
│   ├── data/              卡牌素材配置、效果预设、灯光和图库数据
│   ├── hooks/             拖动旋转与卡牌编辑状态
│   ├── shaders/           卡片顶点和片元着色器，控制光泽与闪箔
│   ├── utils/             图片处理、卡片几何体和 GIF 编码
│   ├── wallpaper/         动态壁纸配置、导出和运行逻辑
│   ├── audio/             交互音效
│   ├── styles/            全局样式与工作区布局
│   └── i18n.tsx           中英文切换
├── docs/screenshots/      README 界面截图
├── spireFiles.mjs         杀戮尖塔素材清单
├── vite.config.ts         Vite 配置与站点路径
└── 使用教程.md             制卡和导出步骤
~~~

修改默认卡图可从 [素材配置](src/data/cardAssets.ts) 入手。调整闪箔效果时，先看 [效果预设](src/data/cardPresets.ts)，再看 [片元着色器](src/shaders/cardFragment.ts) 中的光照和颜色计算。
