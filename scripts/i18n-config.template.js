/**
 * i18n 拉取配置文件
 * 将此文件复制到你的项目根目录，并重命名为 i18n-config.js
 */

module.exports = {
  // 多语言文件服务器地址
  serverUrl: 'http://localhost:3001',
  
  // 本地i18n文件夹路径（相对于项目根目录）
  localI18nDir: './src/locales',
  
  // 文件结构模式
  // true: 平铺结构 - 文件直接保存到 localI18nDir (如: zh.json, en.json)
  // false: 嵌套结构 - 创建项目子文件夹 (如: projectName/zh.json)
  flatStructure: true,
  
  // 默认覆盖行为
  // true: 默认覆盖已存在的文件
  // false: 默认跳过已存在的文件
  defaultForce: true,
  
  // 项目映射（可选）
  // 用于将本地项目名映射到远程项目名
  projectMapping: {
    // 'local-project-name': 'remote-project-name'
    // 例如：
    // 'frontend': 'videomart',
    // 'admin': 'basefream'
  },
  
  // 默认行为配置
  defaults: {
    // 是否默认强制覆盖本地文件
    force: false,
    // 是否显示详细输出
    verbose: false,
    // 下载超时时间（毫秒）
    timeout: 10000
  }
};
