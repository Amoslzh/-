#!/usr/bin/env node

/**
 * 测试 pull-i18n 脚本的功能
 * 这个脚本模拟了在其他项目中使用 pull-i18n.js 的情况
 */

const fs = require('fs');
const path = require('path');

// 模拟测试环境
const testDir = path.join(__dirname, 'test-project');
const testLocalesDir = path.join(testDir, 'src', 'locales');

// 创建测试目录
function setupTestEnvironment() {
  console.log('🔧 设置测试环境...');
  
  if (fs.existsSync(testDir)) {
    fs.rmSync(testDir, { recursive: true, force: true });
  }
  
  fs.mkdirSync(testDir, { recursive: true });
  fs.mkdirSync(testLocalesDir, { recursive: true });
  
  console.log(`✅ 测试目录创建完成: ${testDir}`);
}

// 复制脚本到测试项目
function copyScript() {
  console.log('📁 复制脚本文件...');
  
  const scriptsDir = path.join(testDir, 'scripts');
  fs.mkdirSync(scriptsDir, { recursive: true });
  
  // 复制 pull-i18n.js
  const sourceScript = path.join(__dirname, 'pull-i18n.js');
  const targetScript = path.join(scriptsDir, 'pull-i18n.js');
  fs.copyFileSync(sourceScript, targetScript);
  
  console.log('✅ 脚本文件复制完成');
}

// 创建测试的 package.json
function createPackageJson() {
  console.log('📦 创建 package.json...');
  
  const packageJson = {
    name: 'test-i18n-project',
    version: '1.0.0',
    scripts: {
      'pull-i18n': 'node scripts/pull-i18n.js',
      'pull-i18n:videomart': 'node scripts/pull-i18n.js videomart',
      'pull-i18n:basefream': 'node scripts/pull-i18n.js basefream',
      'test-help': 'node scripts/pull-i18n.js --help'
    }
  };
  
  const packageJsonPath = path.join(testDir, 'package.json');
  fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
  
  console.log('✅ package.json 创建完成');
}

// 测试帮助功能
function testHelp() {
  console.log('\n🧪 测试帮助功能...');
  
  const { spawn } = require('child_process');
  const scriptPath = path.join(testDir, 'scripts', 'pull-i18n.js');
  
  return new Promise((resolve) => {
    const child = spawn('node', [scriptPath, '--help'], {
      cwd: testDir,
      stdio: 'pipe'
    });
    
    let output = '';
    child.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    child.on('close', (code) => {
      console.log('📄 帮助输出:');
      console.log(output);
      console.log(`✅ 帮助功能测试完成 (退出码: ${code})`);
      resolve();
    });
  });
}

// 创建使用说明
function createUsageGuide() {
  console.log('\n📖 创建使用说明...');
  
  const guide = `
# i18n 拉取工具测试项目

这是一个测试项目，演示如何在其他项目中使用 i18n 拉取工具。

## 使用方法

### 1. 确保多语言服务器正在运行
\`\`\`bash
# 在原项目中启动服务器
npm run server
# 或
npm run dev:full
\`\`\`

### 2. 使用脚本拉取多语言文件

\`\`\`bash
# 查看帮助
npm run test-help

# 拉取 videomart 项目的多语言文件
npm run pull-i18n:videomart

# 拉取 basefream 项目的多语言文件  
npm run pull-i18n:basefream

# 或者直接使用项目名作为参数
npm run pull-i18n videomart
npm run pull-i18n basefream --force --verbose
\`\`\`

### 3. 查看结果

拉取成功后，文件会保存在 \`src/locales/\` 目录下：

\`\`\`
src/
└── locales/
    ├── videomart/
    │   ├── zh.json
    │   └── en.json
    └── basefream/
        ├── zh.json
        └── en.json
\`\`\`

## 文件结构

\`\`\`
test-project/
├── package.json
├── scripts/
│   └── pull-i18n.js
└── src/
    └── locales/
        └── (拉取的多语言文件会保存在这里)
\`\`\`
`;
  
  const guidePath = path.join(testDir, 'README.md');
  fs.writeFileSync(guidePath, guide);
  
  console.log('✅ 使用说明创建完成');
}

// 清理测试环境
function cleanup() {
  console.log('\n🧹 清理测试环境...');
  
  const choice = process.argv.includes('--keep') ? 'keep' : 'clean';
  
  if (choice === 'clean') {
    // fs.rmSync(testDir, { recursive: true, force: true });
    console.log('💡 测试项目保留在:', testDir);
    console.log('💡 使用 --keep 参数可以保留测试项目进行手动测试');
  } else {
    console.log('✅ 测试项目保留在:', testDir);
  }
}

// 主测试函数
async function runTests() {
  console.log('🚀 开始测试 i18n 拉取工具...\n');
  
  try {
    setupTestEnvironment();
    copyScript();
    createPackageJson();
    createUsageGuide();
    
    await testHelp();
    
    console.log('\n🎉 所有测试完成!');
    console.log(`📁 测试项目位置: ${testDir}`);
    console.log('📖 查看 README.md 了解如何使用');
    console.log('\n⚠️  注意: 要测试实际的文件拉取功能，需要先启动多语言服务器');
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
  } finally {
    cleanup();
  }
}

// 执行测试
if (require.main === module) {
  runTests();
}
