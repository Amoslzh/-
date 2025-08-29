const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || 'development';

// 生产环境配置
const isProduction = NODE_ENV === 'production';

console.log(`🚀 启动模式: ${NODE_ENV}`);
console.log(`🌐 服务端口: ${PORT}`);

// 简化的CORS配置 - 允许所有域名访问（用于测试）
const corsOptions = {
  origin: true, // 允许所有域名
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  optionsSuccessStatus: 200 // 兼容一些老版本浏览器
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '50mb' }));

// 生产环境静态文件服务
if (isProduction) {
  // 服务静态文件（构建后的前端）
  app.use(express.static(path.join(__dirname, 'dist')));
  console.log('📁 静态文件服务: dist 目录');
}

// 保存JSON文件的API端点
app.post('/api/save-json', (req, res) => {
  try {
    const { data, filename } = req.body;
    
    if (!data || !filename) {
      return res.status(400).json({ 
        success: false, 
        message: '缺少必要的参数：data 和 filename' 
      });
    }

    // 确保文件名以.json结尾
    const jsonFilename = filename.endsWith('.json') ? filename : `${filename}.json`;
    
    // 保存到项目根目录
    const filePath = path.join(__dirname, jsonFilename);
    
    // 将数据转换为格式化的JSON字符串
    const jsonString = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    
    // 写入文件
    fs.writeFileSync(filePath, jsonString, 'utf8');
    
    console.log(`JSON文件已保存: ${filePath}`);
    
    res.json({ 
      success: true, 
      message: `文件已成功保存到项目根目录: ${jsonFilename}`,
      filePath: filePath
    });
    
  } catch (error) {
    console.error('保存文件时出错:', error);
    res.status(500).json({ 
      success: false, 
      message: '保存文件失败', 
      error: error.message 
    });
  }
});

// 保存i18n多语言文件的API端点
app.post('/api/save-i18n-files', (req, res) => {
  try {
    const { zhData, enData, tableName } = req.body;
    
    if (!zhData || !enData) {
      return res.status(400).json({ 
        success: false, 
        message: '缺少必要的参数：zhData 和 enData' 
      });
    }

    // 保存中文语言文件
    const zhFilePath = path.join(__dirname, 'zh.json');
    const zhJsonString = JSON.stringify(zhData, null, 2);
    fs.writeFileSync(zhFilePath, zhJsonString, 'utf8');
    
    // 保存英文语言文件
    const enFilePath = path.join(__dirname, 'en.json');
    const enJsonString = JSON.stringify(enData, null, 2);
    fs.writeFileSync(enFilePath, enJsonString, 'utf8');
    
    console.log(`多语言文件已保存:`);
    console.log(`  中文: ${zhFilePath}`);
    console.log(`  英文: ${enFilePath}`);
    
    res.json({ 
      success: true, 
      message: `成功生成多语言文件 zh.json 和 en.json`,
      files: {
        zh: zhFilePath,
        en: enFilePath
      },
      recordCount: {
        zh: Object.keys(zhData).length,
        en: Object.keys(enData).length
      }
    });
    
  } catch (error) {
    console.error('保存多语言文件时出错:', error);
    res.status(500).json({ 
      success: false, 
      message: '保存多语言文件失败', 
      error: error.message 
    });
  }
});

// 保存按文件夹分组的i18n多语言文件的API端点
app.post('/api/save-i18n-files-by-folder', (req, res) => {
  try {
    const { folderData } = req.body;
    
    if (!folderData || typeof folderData !== 'object') {
      return res.status(400).json({ 
        success: false, 
        message: '缺少必要的参数：folderData' 
      });
    }

    // 清理旧的多语言文件（以防之前生成的文件影响）
    const oldFiles = ['zh.json', 'en.json'];
    oldFiles.forEach(file => {
      const filePath = path.join(__dirname, file);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log(`已删除旧文件: ${filePath}`);
      }
    });

    // 清理旧的以文件夹名命名的语言文件
    const files = fs.readdirSync(__dirname);
    files.forEach(file => {
      if (file.match(/.*_(zh|en)\.json$/)) {
        const filePath = path.join(__dirname, file);
        fs.unlinkSync(filePath);
        console.log(`已删除旧文件: ${filePath}`);
      }
    });

    // 清理旧的语言文件夹（在项目根目录下的）
    const possibleOldFolders = ['videomart', 'basefream', '其他表格'];
    possibleOldFolders.forEach(folderName => {
      const folderPath = path.join(__dirname, folderName);
      if (fs.existsSync(folderPath) && fs.statSync(folderPath).isDirectory()) {
        try {
          // 递归删除文件夹
          fs.rmSync(folderPath, { recursive: true, force: true });
          console.log(`已删除旧文件夹: ${folderPath}`);
        } catch (error) {
          console.warn(`删除旧文件夹失败: ${folderPath}`, error.message);
        }
      }
    });

    const results = [];
    let totalFiles = 0;
    let totalRecords = 0;

    // 创建i18n主目录
    const i18nMainDir = path.join(__dirname, 'i18n');
    if (!fs.existsSync(i18nMainDir)) {
      fs.mkdirSync(i18nMainDir, { recursive: true });
      console.log(`创建i18n主目录: ${i18nMainDir}`);
    }

    // 遍历每个文件夹的数据
    Object.entries(folderData).forEach(([folderName, data]) => {
      const { recordCount, ...languageData } = data;
      
      // 生成文件夹安全的名称（移除特殊字符）
      const safeFolderName = folderName.replace(/[^\w\u4e00-\u9fa5-]/g, '_');
      
      // 创建文件夹目录（在i18n目录下）
      const folderPath = path.join(i18nMainDir, safeFolderName);
      if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
      }
      
      const savedFiles = {};
      const savedPaths = {};
      let folderFileCount = 0;
      
      // 动态保存所有语言文件
      Object.entries(languageData).forEach(([dataKey, langData]) => {
        // 从dataKey提取语言标识（如：zhData -> zh, enData -> en, jaData -> ja）
        const langKey = dataKey.endsWith('Data') ? dataKey.slice(0, -4) : dataKey;
        
        if (langData && typeof langData === 'object') {
          const langFilePath = path.join(folderPath, `${langKey}.json`);
          const langJsonString = JSON.stringify(langData, null, 2);
          fs.writeFileSync(langFilePath, langJsonString, 'utf8');
          
          savedFiles[langKey] = `${langKey}.json`;
          savedPaths[langKey] = langFilePath;
          folderFileCount++;
          
          console.log(`  ${langKey}: ${langFilePath} (${Object.keys(langData).length} 条)`);
        }
      });
      
      results.push({
        folderName: folderName,
        safeFolderName: safeFolderName,
        files: savedFiles,
        recordCount: recordCount,
        paths: {
          folder: folderPath,
          ...savedPaths
        }
      });
      
      totalFiles += folderFileCount;
      totalRecords += recordCount;
      
      console.log(`文件夹 "${folderName}" 的多语言文件已保存:`);
      console.log(`  目录: ${folderPath}`);
    });
    
    res.json({ 
      success: true, 
      message: `成功在 i18n 目录下生成 ${Object.keys(folderData).length} 个文件夹的多语言文件，共 ${totalFiles} 个文件`,
      results: results,
      summary: {
        folderCount: Object.keys(folderData).length,
        totalFiles: totalFiles,
        totalRecords: totalRecords
      }
    });
    
  } catch (error) {
    console.error('保存按文件夹分组的多语言文件时出错:', error);
    res.status(500).json({ 
      success: false, 
      message: '保存多语言文件失败', 
      error: error.message 
    });
  }
});

// 检查i18n项目是否存在
app.get('/api/i18n/check/:projectName', (req, res) => {
  try {
    const { projectName } = req.params;
    const i18nDir = path.join(__dirname, 'i18n');
    const projectDir = path.join(i18nDir, projectName);
    
    if (!fs.existsSync(projectDir)) {
      return res.json({
        exists: false,
        message: `项目 "${projectName}" 不存在`
      });
    }
    
    // 获取可用的语言文件
    const files = fs.readdirSync(projectDir);
    const languages = files
      .filter(file => file.endsWith('.json'))
      .map(file => file.replace('.json', ''));
    
    res.json({
      exists: true,
      projectName: projectName,
      languages: languages,
      path: projectDir
    });
    
  } catch (error) {
    console.error('检查i18n项目失败:', error);
    res.status(500).json({
      exists: false,
      error: error.message
    });
  }
});

// 下载指定项目的语言文件
app.get('/api/i18n/download/:projectName/:language', (req, res) => {
  try {
    const { projectName, language } = req.params;
    const i18nDir = path.join(__dirname, 'i18n');
    const filePath = path.join(i18nDir, projectName, `${language}.json`);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: `文件不存在: ${projectName}/${language}.json`
      });
    }
    
    // 设置响应头
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${projectName}_${language}.json"`);
    
    // 发送文件
    const fileContent = fs.readFileSync(filePath, 'utf8');
    res.send(fileContent);
    
    console.log(`下载文件: ${projectName}/${language}.json`);
    
  } catch (error) {
    console.error('下载i18n文件失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取所有可用的i18n项目列表
app.get('/api/i18n/projects', (req, res) => {
  try {
    const i18nDir = path.join(__dirname, 'i18n');
    
    if (!fs.existsSync(i18nDir)) {
      return res.json({
        projects: [],
        message: 'i18n目录不存在'
      });
    }
    
    const projects = fs.readdirSync(i18nDir)
      .filter(item => {
        const itemPath = path.join(i18nDir, item);
        return fs.statSync(itemPath).isDirectory();
      })
      .map(projectName => {
        const projectDir = path.join(i18nDir, projectName);
        const files = fs.readdirSync(projectDir);
        const languages = files
          .filter(file => file.endsWith('.json'))
          .map(file => file.replace('.json', ''));
        
        return {
          name: projectName,
          languages: languages,
          fileCount: languages.length
        };
      });
    
    res.json({
      projects: projects,
      total: projects.length
    });
    
  } catch (error) {
    console.error('获取i18n项目列表失败:', error);
    res.status(500).json({
      projects: [],
      error: error.message
    });
  }
});

// 健康检查端点
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: '后端服务运行正常',
    environment: NODE_ENV,
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

// 生产环境前端路由处理（SPA支持）
if (isProduction) {
  app.get('*', (req, res) => {
    // 排除API路由
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API endpoint not found' });
    }
    
    // 服务前端应用
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🎉 后端服务已启动！`);
  console.log(`📍 端口: ${PORT}`);
  console.log(`🌍 环境: ${NODE_ENV}`);
  console.log(`🔗 健康检查: http://localhost:${PORT}/api/health`);
  console.log(`🌐 跨域配置: 允许所有域名访问 (测试模式)`);
  
  if (isProduction) {
    console.log(`🌐 前端应用: http://localhost:${PORT}`);
  }
  
  console.log(`📡 可用的API端点:`);
  console.log(`   GET  /api/health - 健康检查`);
  console.log(`   GET  /api/i18n/projects - 获取项目列表`);
  console.log(`   GET  /api/i18n/check/:project - 检查项目`);
  console.log(`   GET  /api/i18n/download/:project/:lang - 下载语言文件`);
  console.log(`   POST /api/save-i18n-files-by-folder - 保存多语言文件`);
});
