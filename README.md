# napcat-plugin-echo

NapCat 原生插件，群聊复读机。

当群内连续多个**不同的人**发送相同的一句话时，机器人也跟着复读一次。每轮只复读一次，不会无限复读。

## 效果

```
用户A: 6
用户B: 6
用户C: 6
Bot:   6
```

## 工作原理

- 追踪每个群的最新消息文本
- 当连续 N 个**不同用户**发送完全相同的文本消息时触发复读
- 每轮只复读一次，避免无限循环
- 忽略空消息和 CQ 码消息（如图片）
- 新消息出现时重置追踪

## 安装

### 方法一：下载发行包（推荐）

1. 去 [Releases](https://github.com/DSword91/napcat-plugin-echo/releases) 页面下载最新的 `napcat-plugin-echo.zip`
2. 解压到 NapCat 的 `plugins` 目录下（保持文件夹名为 `napcat-plugin-echo`）
3. 在 NapCat WebUI 的插件管理页面启用该插件

目录结构应该长这样：

```
napcat/
└── plugins/
    └── napcat-plugin-echo/
        ├── index.mjs
        └── package.json
```

### 方法二：从源码构建

```bash
git clone https://github.com/DSword91/napcat-plugin-echo.git
cd napcat-plugin-echo
npm install
npm run build
```

构建后 `dist/` 目录下生成 `index.mjs` 和 `package.json`，把整个 `dist/` 目录的内容复制到 NapCat 的 `plugins/napcat-plugin-echo/` 下即可。

## 配置

在 NapCat WebUI 的插件配置面板可以修改这些选项：

| 配置项 | 默认值 | 说明 |
|--------|--------|------|
| 启用的群号 | （空） | 多个群号用逗号分隔 |
| 复读阈值 | `3` | 连续多少个不同的人发同一句话后复读 |

## 兼容性

- NapCat ≥ 4.14.0

## License

MIT
