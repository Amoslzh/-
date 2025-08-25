#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

/**
 * 多语言文件拉取脚本
 * 用法: node pull-i18n.js [项目名] [选项]
 * 例如: node pull-i18n.js videomart
 * 或者: npm run pull-i18n videomart
 */

// 配置
const CONFIG = {
  // 多语言文件服务器地址
  SERVER_URL: process.env.API_BASE_URL || 'http://localhost:3001',
  // 本地i18n文件夹路径
  LOCAL_I18N_DIR: './src/i18n',
  // 平铺结构：true=直接保存到目标目录，false=创建项目子文件夹
  FLAT_STRUCTURE: true,
  // 默认强制覆盖已存在的文件
  DEFAULT_FORCE: true
};

// 解析命令行参数
const args = process.argv.slice(2);
const projectName = args[0];
const options = {
  force: args.includes('--force') || args.includes('-f'),
  noForce: args.includes('--no-force'),
  verbose: args.includes('--verbose') || args.includes('-v'),
  help: args.includes('--help') || args.includes('-h'),
  nested: args.includes('--nested') || args.includes('-n'),
  flat: args.includes('--flat')
};

// 显示帮助信息
function showHelp() {
  console.log(`
多语言文件拉取工具

用法:
  node pull-i18n.js <项目名> [选项]
  npm run pull-i18n <项目名> [选项]

参数:
  <项目名>        要拉取的项目名称 (如: videomart, basefream)

选项:
  -f, --force     强制覆盖本地文件 (默认行为)
  --no-force      跳过已存在的文件，不覆盖
  -v, --verbose   显示详细输出
  -n, --nested    使用嵌套结构 (创建项目子文件夹)
  --flat          使用平铺结构 (直接保存到目标目录)
  -h, --help      显示此帮助信息

文件覆盖:
  默认行为: 自动覆盖已存在的文件
  使用 --no-force 可以跳过已存在的文件

文件结构:
  平铺结构 (默认): src/i18n/zh.json, src/i18n/en.json
  嵌套结构:        src/i18n/projectName/zh.json, src/i18n/projectName/en.json

示例:
  node pull-i18n.js videomart                    # 平铺结构，默认覆盖
  node pull-i18n.js basefream --nested           # 嵌套结构，默认覆盖
  node pull-i18n.js videomart --no-force         # 平铺结构，跳过已存在文件
  node pull-i18n.js videomart --nested --verbose # 嵌套结构，显示详细信息
`);
}

// 日志函数
function log(message, type = 'info') {
  const timestamp = new Date().toLocaleTimeString();
  const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';
  console.log(`[${timestamp}] ${prefix} ${message}`);
}

function verbose(message) {
  if (options.verbose) {
    log(message, 'verbose');
  }
}

// 创建目录
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    verbose(`创建目录: ${dirPath}`);
  }
}

// HTTP请求函数
function makeRequest(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    
    protocol.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          if (res.statusCode === 200) {
            resolve(JSON.parse(data));
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${data}`));
          }
        } catch (error) {
          reject(new Error(`解析响应失败: ${error.message}`));
        }
      });
    }).on('error', (error) => {
      reject(error);
    });
  });
}

// 下载文件
function downloadFile(url, filePath) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    
    protocol.get(url, (res) => {
      if (res.statusCode === 200) {
        const fileStream = fs.createWriteStream(filePath);
        res.pipe(fileStream);
        
        fileStream.on('finish', () => {
          fileStream.close();
          resolve();
        });
        
        fileStream.on('error', reject);
      } else {
        reject(new Error(`HTTP ${res.statusCode}`));
      }
    }).on('error', reject);
  });
}

// 检查文件是否存在
function checkFileExists(filePath) {
  return fs.existsSync(filePath);
}

// 主要拉取函数
async function pullI18nFiles(projectName) {
  try {
    log(`开始拉取项目 "${projectName}" 的多语言文件...`);
    
    // 1. 确定文件结构模式
    const useFlatStructure = options.flat || (!options.nested && CONFIG.FLAT_STRUCTURE);
    const structureType = useFlatStructure ? '平铺结构' : '嵌套结构';
    verbose(`使用${structureType}保存文件`);
    
    // 2. 检查项目是否存在
    const checkUrl = `${CONFIG.SERVER_URL}/api/i18n/check/${projectName}`;
    verbose(`检查项目存在性: ${checkUrl}`);
    
    let projectInfo;
    try {
      projectInfo = await makeRequest(checkUrl);
    } catch (error) {
      throw new Error(`项目 "${projectName}" 不存在或服务器无法访问: ${error.message}`);
    }
    
    if (!projectInfo.exists) {
      throw new Error(`项目 "${projectName}" 不存在`);
    }
    
    log(`找到项目 "${projectName}"，包含 ${projectInfo.languages.length} 个语言文件`);
    
    // 3. 创建本地目录
    ensureDir(CONFIG.LOCAL_I18N_DIR);
    let localProjectDir;
    
    if (useFlatStructure) {
      // 平铺结构：直接保存到 LOCAL_I18N_DIR
      localProjectDir = CONFIG.LOCAL_I18N_DIR;
      log(`文件将保存到: ${localProjectDir} (平铺结构)`);
    } else {
      // 嵌套结构：创建项目子文件夹
      localProjectDir = path.join(CONFIG.LOCAL_I18N_DIR, projectName);
      ensureDir(localProjectDir);
      log(`文件将保存到: ${localProjectDir} (嵌套结构)`);
    }
    
    // 4. 下载每个语言文件
    let downloadedCount = 0;
    let skippedCount = 0;
    
    for (const lang of projectInfo.languages) {
      let fileName, localFilePath;
      
      if (useFlatStructure) {
        // 平铺结构：直接使用语言文件名
        fileName = `${lang}.json`;
        localFilePath = path.join(localProjectDir, fileName);
      } else {
        // 嵌套结构：在项目子文件夹下使用语言文件名
        fileName = `${lang}.json`;
        localFilePath = path.join(localProjectDir, fileName);
      }
      
      const downloadUrl = `${CONFIG.SERVER_URL}/api/i18n/download/${projectName}/${lang}`;
      
      // 确定是否应该覆盖文件
      const shouldForce = options.force || (!options.noForce && CONFIG.DEFAULT_FORCE);
      
      // 检查本地文件是否存在
      if (checkFileExists(localFilePath) && !shouldForce) {
        log(`跳过 ${fileName} (文件已存在，使用 --force 强制覆盖)`, 'info');
        skippedCount++;
        continue;
      }
      
      // 如果文件存在且将要覆盖，给出提示
      if (checkFileExists(localFilePath) && shouldForce) {
        verbose(`覆盖已存在的文件: ${fileName}`);
      }
      
      try {
        verbose(`下载: ${downloadUrl} -> ${localFilePath}`);
        await downloadFile(downloadUrl, localFilePath);
        log(`下载成功: ${fileName}`, 'success');
        downloadedCount++;
      } catch (error) {
        log(`下载失败 ${fileName}: ${error.message}`, 'error');
      }
    }
    
    // 4. 总结
    log(`拉取完成! 下载: ${downloadedCount} 个文件, 跳过: ${skippedCount} 个文件`, 'success');
    log(`文件保存在: ${localProjectDir}`);
    
  } catch (error) {
    log(`拉取失败: ${error.message}`, 'error');
    process.exit(1);
  }
}

// 主函数
async function main() {
  if (options.help) {
    showHelp();
    return;
  }
  
  if (!projectName) {
    log('错误: 请指定项目名称', 'error');
    log('使用 --help 查看用法');
    process.exit(1);
  }
  
  await pullI18nFiles(projectName);
}

// 执行
if (require.main === module) {
  main().catch((error) => {
    log(`未预期的错误: ${error.message}`, 'error');
    process.exit(1);
  });
}

module.exports = { pullI18nFiles, CONFIG };
