
# i18n 拉取工具测试项目

这是一个测试项目，演示如何在其他项目中使用 i18n 拉取工具。

## 使用方法

### 1. 确保多语言服务器正在运行
```bash
# 在原项目中启动服务器
npm run server
# 或
npm run dev:full
```

### 2. 使用脚本拉取多语言文件

```bash
# 查看帮助
npm run test-help

# 拉取 videomart 项目的多语言文件
npm run pull-i18n:videomart

# 拉取 basefream 项目的多语言文件  
npm run pull-i18n:basefream

# 或者直接使用项目名作为参数
npm run pull-i18n videomart
npm run pull-i18n basefream --force --verbose
```

### 3. 查看结果

拉取成功后，文件会保存在 `src/locales/` 目录下：

```
src/
└── locales/
    ├── videomart/
    │   ├── zh.json
    │   └── en.json
    └── basefream/
        ├── zh.json
        └── en.json
```

## 文件结构

```
test-project/
├── package.json
├── scripts/
│   └── pull-i18n.js
└── src/
    └── locales/
        └── (拉取的多语言文件会保存在这里)
```
