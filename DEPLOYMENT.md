# 部署指南

这个项目包含一个 Vue 前端应用和一个 Node.js 后端服务，支持多语言文件管理功能。

## 🚀 快速部署

### 1. 构建项目

```bash
# 安装依赖
npm install

# 构建前端并准备生产环境
npm run build

# 启动生产环境服务器
npm start
```

### 2. 环境变量配置

创建 `.env` 文件：

```bash
# 开发环境
VITE_API_BASE_URL=http://localhost:3001

# 生产环境（前后端同一服务器）
# VITE_API_BASE_URL=

# 生产环境（API服务器地址）
# VITE_API_BASE_URL=https://api.yourdomain.com
```

### 3. 生产环境端口配置

```bash
# 设置生产环境端口
export PORT=3001
npm start

# 或者直接指定
PORT=8080 npm start
```

## 📦 部署脚本

### 开发模式
```bash
npm run dev:full    # 同时启动前端和后端
npm run dev         # 只启动前端开发服务器
npm run server      # 只启动后端服务器
```

### 生产模式
```bash
npm run deploy      # 构建 + 启动生产服务器
npm run build       # 只构建
npm start           # 只启动生产服务器
```

## 🌐 跨域配置

后端服务器已配置 CORS 支持：

### 开发环境
- 允许所有域名访问

### 生产环境
- 需要在 `server.js` 中的 `allowedOrigins` 数组添加你的域名：

```javascript
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  // 添加你的生产域名
  'https://yourdomain.com',
  'https://www.yourdomain.com'
];
```

## 🗂️ 目录结构

```
project/
├── dist/                 # 构建后的前端文件
├── i18n/                 # 多语言文件存储
│   ├── videomart/
│   └── basefream/
├── scripts/              # 多语言拉取脚本
├── src/                  # Vue 前端源码
├── server.js             # Node.js 后端服务器
└── package.json
```

## 🔧 服务器配置

### Nginx 反向代理示例

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # 前端静态文件
    location / {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # API 请求
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### Docker 部署

创建 `Dockerfile`：

\`\`\`dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3001

CMD ["npm", "start"]
\`\`\`

构建和运行：

```bash
docker build -t vue-i18n-app .
docker run -p 3001:3001 vue-i18n-app
```

## 🔍 健康检查

部署后访问以下端点验证服务：

- **健康检查**: `GET /api/health`
- **项目列表**: `GET /api/i18n/projects`
- **前端应用**: `GET /`

## 🛠️ 故障排除

### 1. 跨域问题
- 检查 `server.js` 中的 `allowedOrigins` 配置
- 确保 `VITE_API_BASE_URL` 环境变量正确设置

### 2. 静态文件 404
- 确保运行了 `npm run build`
- 检查 `dist/` 目录是否存在

### 3. API 请求失败
- 检查后端服务是否正常启动
- 验证端口是否正确配置
- 查看浏览器网络面板的请求详情

## 📝 环境变量参考

| 变量名 | 描述 | 默认值 | 示例 |
|--------|------|--------|------|
| `PORT` | 服务器端口 | 3001 | 8080 |
| `NODE_ENV` | 运行环境 | development | production |
| `VITE_API_BASE_URL` | API基础地址 | http://localhost:3001 | https://api.example.com |

## 🔐 安全建议

1. **生产环境**：
   - 使用 HTTPS
   - 配置防火墙
   - 限制 CORS 域名

2. **文件权限**：
   - 确保 `i18n/` 目录有写入权限
   - 保护敏感配置文件

3. **监控**：
   - 设置日志记录
   - 监控服务器资源使用

## 📞 支持

如果遇到部署问题，请检查：
1. Node.js 版本 >= 16
2. 所有依赖是否正确安装
3. 环境变量是否正确设置
4. 服务器端口是否被占用
