# i18n 多语言文件拉取工具

这个工具可以让其他项目轻松地从中央多语言服务拉取指定项目的翻译文件。

## 快速开始

### 1. 复制脚本到你的项目

将以下文件复制到你的项目的 `scripts/` 目录下：
- `pull-i18n.js` - 主脚本文件
- `i18n-config.template.js` - 配置文件模板（可选）

### 2. 在 package.json 中添加脚本

```json
{
  "scripts": {
    "pull-i18n": "node scripts/pull-i18n.js",
    "pull-i18n:videomart": "node scripts/pull-i18n.js videomart",
    "pull-i18n:basefream": "node scripts/pull-i18n.js basefream"
  }
}
```

### 3. 使用脚本

```bash
# 拉取 videomart 项目的多语言文件 (默认使用平铺结构)
npm run pull-i18n videomart

# 拉取 basefream 项目的多语言文件 (嵌套结构)
npm run pull-i18n basefream --nested

# 强制覆盖本地文件
npm run pull-i18n videomart --force

# 显示详细输出
npm run pull-i18n videomart --verbose
```

## 命令行用法

```bash
node scripts/pull-i18n.js <项目名> [选项]
```

### 参数

- `<项目名>` - 要拉取的项目名称（必需）

### 选项

- `-f, --force` - 强制覆盖本地已存在的文件
- `-v, --verbose` - 显示详细的执行过程
- `-n, --nested` - 使用嵌套结构 (创建项目子文件夹)
- `--flat` - 使用平铺结构 (直接保存到目标目录)
- `-h, --help` - 显示帮助信息

### 示例

```bash
# 基本用法 (默认平铺结构)
node scripts/pull-i18n.js videomart

# 使用嵌套结构
node scripts/pull-i18n.js basefream --nested

# 强制覆盖本地文件
node scripts/pull-i18n.js videomart --force

# 显示详细信息
node scripts/pull-i18n.js basefream --verbose

# 组合选项
node scripts/pull-i18n.js videomart --nested --force --verbose
```

## 配置

脚本默认配置如下：

- **服务器地址**: `http://localhost:3001`
- **本地目录**: `./src/locales`
- **支持语言**: `['zh', 'en']`

### 自定义配置

1. 复制 `i18n-config.template.js` 到项目根目录
2. 重命名为 `i18n-config.js`
3. 根据需要修改配置

```javascript
module.exports = {
  serverUrl: 'http://your-server:3001',
  localI18nDir: './src/i18n',
  languages: ['zh', 'en', 'ja'],
  // ... 其他配置
};
```

## 文件结构

### 平铺结构 (默认)

文件直接保存到目标目录，使用项目前缀：

```
your-project/
└── src/
    └── locales/
        ├── videomart_zh.json
        ├── videomart_en.json
        ├── basefream_zh.json
        └── basefream_en.json
```

### 嵌套结构 (使用 --nested)

为每个项目创建子文件夹：

```
your-project/
└── src/
    └── locales/
        ├── videomart/
        │   ├── zh.json
        │   └── en.json
        └── basefream/
            ├── zh.json
            └── en.json
```

## API 接口

脚本依赖以下 API 接口：

- `GET /api/i18n/check/:projectName` - 检查项目是否存在
- `GET /api/i18n/download/:projectName/:language` - 下载语言文件
- `GET /api/i18n/projects` - 获取所有可用项目列表

## 错误处理

脚本包含完整的错误处理：

- 网络连接错误
- 项目不存在
- 文件权限问题
- 服务器错误

## 集成到 CI/CD

可以在构建流程中自动拉取最新的翻译文件：

```yaml
# GitHub Actions 示例
- name: Pull i18n files
  run: |
    npm run pull-i18n videomart --force
    npm run pull-i18n basefream --force
```

## 故障排除

### 常见问题

1. **连接错误**: 确保多语言服务器正在运行
2. **项目不存在**: 检查项目名称是否正确
3. **权限错误**: 确保有写入本地目录的权限
4. **文件已存在**: 使用 `--force` 选项强制覆盖

### 调试

使用 `--verbose` 选项查看详细的执行过程：

```bash
npm run pull-i18n videomart --verbose
```

## 许可证

此工具遵循 MIT 许可证。
