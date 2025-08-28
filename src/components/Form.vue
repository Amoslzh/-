<template>
  <el-form ref="form" class="form" :model="formData" label-position="top">
    <!-- <el-form-item label="开发指南">
      <a
        href="https://bytedance.feishu.cn/docx/HazFdSHH9ofRGKx8424cwzLlnZc"
        target="_blank"
        rel="noopener noreferrer"
      >
        多维表格插件开发指南
      </a>
      、
      <a
        href="https://lark-technologies.larksuite.com/docx/HvCbdSzXNowzMmxWgXsuB2Ngs7d"
        target="_blank"
        rel="noopener noreferrer"
      >
        Base Extensions Guide
      </a>
    </el-form-item>
    <el-form-item label="API">
      <a
        href="https://bytedance.feishu.cn/docx/HjCEd1sPzoVnxIxF3LrcKnepnUf"
        target="_blank"
        rel="noopener noreferrer"
      >
        多维表格插件API
      </a>
      、
      <a
        href="https://lark-technologies.larksuite.com/docx/Y6IcdywRXoTYSOxKwWvuLK09sFe"
        target="_blank"
        rel="noopener noreferrer"
      >
        Base Extensions Front-end API
      </a>
    </el-form-item> -->
    <el-form-item label="选择数据表" size="large">
        <el-select v-model="formData.table" placeholder="请选择数据表" style="width: 100%">
          <el-option-group
            v-for="folder in foldersWithTables"
            :key="folder.id"
            :label="folder.name"
          >
            <el-option
              v-for="table in folder.tables"
              :key="table.id"
              :label="table.name"
              :value="table.id"
            />
          </el-option-group>
        </el-select>
    </el-form-item>
    <el-button type="primary" plain size="large" @click="addRecord">新增一行记录</el-button>
    <el-button 
      type="warning" 
      plain 
      size="large" 
      @click="openImportDialog" 
      :disabled="!formData.table"
      style="margin-left: 10px;"
    >
      <el-icon><Upload /></el-icon>
      导入多语言文件
    </el-button>
    
    <el-divider content-position="left">导出功能</el-divider>
    <el-button type="success" plain size="large" @click="exportTableToJson">
      生成所有表格的多语言文件 (按文件夹分组)
    </el-button>
  </el-form>

  <!-- 导入多语言文件弹窗 -->
  <el-dialog
    v-model="importDialog.visible"
    title="导入多语言文件"
    width="400px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <el-form :model="importDialog" label-position="top" label-width="100px">
      <el-form-item label="选择语言字段">
        <el-select v-model="importDialog.targetLanguage" placeholder="请选择要导入的语言字段" style="width: 100%;">
          <el-option label="中文字段" value="zh">
            <span>中文字段</span>
            <span style="float: right; color: var(--el-text-color-secondary);">导入到"中文"列</span>
          </el-option>
          <el-option label="英文字段" value="en">
            <span>英文字段</span>
            <span style="float: right; color: var(--el-text-color-secondary);">导入到"英文"列</span>
          </el-option>
        </el-select>
      </el-form-item>
      
      <el-form-item label="选择JSON文件">
        <el-upload
          ref="dialogUploadRef"
          class="upload-demo"
          :auto-upload="false"
          :on-change="handleDialogFileSelect"
          :before-remove="handleDialogFileRemove"
          accept=".json"
          :limit="1"
          :file-list="importDialog.fileList"
          drag
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">
            将JSON文件拖到此处，或<em>点击选择文件</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              支持标准JSON格式：{"key1": "value1", "key2": "value2"}
            </div>
          </template>
        </el-upload>
      </el-form-item>
      
      <!-- 文件信息预览 -->
      <el-form-item v-if="importDialog.jsonData">
        <el-alert
          :title="`文件解析成功，包含 ${Object.keys(importDialog.jsonData).length} 条翻译记录`"
          type="success"
          :closable="false"
          show-icon
        />
      </el-form-item>
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancelImport">取消</el-button>
        <el-popconfirm
          :title="getConfirmTitle()"
          confirm-button-text="确定"
          cancel-button-text="取消"
          confirm-button-type="primary"
          @confirm="executeImport"
          @cancel="handlePopconfirmCancel"
          :disabled="!canConfirmImport"
          width="200px"
        >
          <template #reference>
            <el-button type="primary" :disabled="!canConfirmImport">
              确定导入
            </el-button>
          </template>
        </el-popconfirm>
      </div>
    </template>
  </el-dialog>
</template>


<script setup>
import { bitable } from '@lark-base-open/js-sdk';
import { ref, onMounted, watch, computed, h } from 'vue';
import { ElMessage } from 'element-plus';
import { UploadFilled, Download, Upload } from '@element-plus/icons-vue';

// 响应式数据
const formData = ref({ table: '' });
const tableMetaList = ref([]);
const foldersWithTables = ref([]);

// 导入弹窗相关数据
const importDialog = ref({
  visible: false,
  targetLanguage: 'zh', // 默认导入到中文字段
  fileList: [],
  jsonData: null
});

const dialogUploadRef = ref(null);

// 计算属性：是否可以确认导入
const canConfirmImport = computed(() => {
  return importDialog.value.targetLanguage && 
         importDialog.value.fileList.length > 0 && 
         importDialog.value.jsonData;
});

// 添加记录功能
const addRecord = async () => {
  const tableId = formData.value.table;
  if (tableId) {
    const table = await bitable.base.getTableById(tableId);
    table.addRecord({ fields: {} });
  }
};

// 打开导入弹窗
const openImportDialog = () => {
  if (!formData.value.table) {
    ElMessage.warning('请先选择数据表');
    return;
  }
  importDialog.value.visible = true;
};

// 弹窗文件选择处理
const handleDialogFileSelect = (file) => {
  console.log('选择文件:', file);
  
  // 读取JSON文件内容
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const content = e.target.result;
      const jsonData = JSON.parse(content);
      
      if (typeof jsonData !== 'object' || Array.isArray(jsonData)) {
        throw new Error('JSON文件格式不正确，应该是对象格式');
      }
      
      importDialog.value.jsonData = jsonData;
      importDialog.value.fileList = [file];
      
      const entryCount = Object.keys(jsonData).length;
      ElMessage.success(`文件解析成功，包含 ${entryCount} 条翻译记录`);
      
      console.log('解析的JSON数据:', jsonData);
    } catch (error) {
      console.error('JSON文件解析失败:', error);
      ElMessage.error(`JSON文件解析失败: ${error.message}`);
      importDialog.value.jsonData = null;
      importDialog.value.fileList = [];
    }
  };
  
  reader.readAsText(file.raw);
};

// 弹窗文件移除处理
const handleDialogFileRemove = () => {
  importDialog.value.jsonData = null;
  importDialog.value.fileList = [];
  ElMessage.info('已移除文件');
};

// 取消导入
const cancelImport = () => {
  importDialog.value.visible = false;
  // 重置表单数据
  importDialog.value.targetLanguage = 'zh';
  importDialog.value.fileList = [];
  importDialog.value.jsonData = null;
};

// 获取确认标题
const getConfirmTitle = () => {
  if (!importDialog.value.jsonData) return '';
  const recordCount = Object.keys(importDialog.value.jsonData).length;
  const languageName = importDialog.value.targetLanguage === 'zh' ? '中文' : '英文';
  return `确定要将 ${recordCount} 条记录导入到${languageName}字段吗？`;
};

// Popconfirm 取消回调
const handlePopconfirmCancel = () => {
  ElMessage.info('已取消导入');
};

// 执行导入
const executeImport = async () => {
  if (!canConfirmImport.value) {
    ElMessage.warning('请先选择语言字段和JSON文件');
    return;
  }

  try {
    ElMessage.info('开始导入数据...');
    
    // 获取当前选中的表格
    const table = await bitable.base.getTableById(formData.value.table);
    
    // 获取字段信息
    const fieldMetaList = await table.getFieldMetaList();
    console.log('当前表格字段:', fieldMetaList);
    
    // 查找目标字段
    const keyField = fieldMetaList.find(field => field.name === 'key');
    const targetLanguageField = fieldMetaList.find(field => 
      field.name === (importDialog.value.targetLanguage === 'zh' ? '中文' : '英文')
    );
    
    if (!keyField) {
      ElMessage.error('表格中未找到"key"字段，请先创建该字段');
      return;
    }
    
    if (!targetLanguageField) {
      const fieldName = importDialog.value.targetLanguage === 'zh' ? '中文' : '英文';
      ElMessage.error(`表格中未找到"${fieldName}"字段，请先创建该字段`);
      return;
    }
    
    console.log('找到字段:', { keyField, targetLanguageField });
    
    // 准备要导入的记录数组
    const recordsToAdd = [];
    const jsonData = importDialog.value.jsonData;
    
    for (const [key, value] of Object.entries(jsonData)) {
      const record = {
        fields: {
          [keyField.id]: key,
          [targetLanguageField.id]: value
        }
      };
      recordsToAdd.push(record);
    }
    
    console.log('准备导入的记录:', recordsToAdd);
    
    // 批量添加记录 (API限制单次最多5000条)
    const batchSize = 1000; // 为了稳定性，使用较小的批次
    let importedCount = 0;
    
    for (let i = 0; i < recordsToAdd.length; i += batchSize) {
      const batch = recordsToAdd.slice(i, i + batchSize);
      console.log(`导入第 ${Math.floor(i / batchSize) + 1} 批，${batch.length} 条记录`);
      
      try {
        await table.addRecords(batch);
        importedCount += batch.length;
        
        // 显示进度
        ElMessage.info(`已导入 ${importedCount}/${recordsToAdd.length} 条记录`);
      } catch (error) {
        console.error(`第 ${Math.floor(i / batchSize) + 1} 批导入失败:`, error);
        ElMessage.error(`部分记录导入失败: ${error.message}`);
      }
    }
    
    ElMessage.success(`导入完成！成功导入 ${importedCount} 条记录到 ${importDialog.value.targetLanguage === 'zh' ? '中文' : '英文'} 字段`);
    
    // 关闭弹窗并清理数据
    importDialog.value.visible = false;
    importDialog.value.jsonData = null;
    importDialog.value.fileList = [];
    importDialog.value.targetLanguage = 'zh';
    
  } catch (error) {
    console.error('导入过程中发生错误:', error);
    ElMessage.error(`导入失败: ${error.message}`);
  }
};

// 导出所有表格为按文件夹分组的多语言JSON文件
const exportTableToJson = async () => {
  try {
    ElMessage.info('开始处理所有表格的多语言数据...');
    
    // 按文件夹分组的语言数据
    const folderLanguageData = new Map();
    
    let totalProcessedTables = 0;
    let totalRecords = 0;

    // 遍历所有文件夹和表格
    for (const folder of foldersWithTables.value) {
      console.log(`处理文件夹: ${folder.name}`);
      
      // 初始化当前文件夹的语言数据
      const folderZhData = {};
      const folderEnData = {};
      
      // 处理文件夹内的所有表格
      for (const tableInfo of folder.tables) {
        try {
          console.log(`  处理表格: ${tableInfo.name}`);
          
          // 获取表格实例
          const table = await bitable.base.getTableById(tableInfo.id);
          
          // 获取字段列表
          const fieldMetaList = await table.getFieldMetaList();
          
          // 查找语言相关字段
          const keyField = fieldMetaList.find(field => field.name === 'key');
          const chineseField = fieldMetaList.find(field => field.name === '中文');
          const englishField = fieldMetaList.find(field => field.name === '英文');


          if (!keyField) {
            console.warn(`    跳过表格 "${tableInfo.name}": 缺少必要的key字段`);
            continue;
          }

          // 检查语言字段的可用性
          const hasChineseField = !!chineseField;
          const hasEnglishField = !!englishField;
          
          if (!hasChineseField && !hasEnglishField) {
            console.warn(`    跳过表格 "${tableInfo.name}": 缺少中文和英文字段`);
            continue;
          }
          
          if (!hasChineseField) {
            console.warn(`    表格 "${tableInfo.name}": 缺少中文字段，将只处理英文数据`);
          }
          
          if (!hasEnglishField) {
            console.warn(`    表格 "${tableInfo.name}": 缺少英文字段，将只处理中文数据`);
          }

          // 获取所有记录
          const recordList = await table.getRecords({
            pageSize: 5000
          });

          // 处理记录并合并到文件夹数据中
          let validRecords = 0;
          let skippedRecords = 0;
          let partialRecords = 0;
          
          recordList.records.forEach(record => {
            const keyValue = record.fields[keyField.id]?.[0]?.text;
            const chineseValue = hasChineseField ? record.fields[chineseField.id]?.[0]?.text : null;
            const englishValue = hasEnglishField ? record.fields[englishField.id]?.[0]?.text : null;

            // 必须有key字段，否则跳过
            if (!keyValue) {
              skippedRecords++;
              return;
            }

            // 处理中文数据
            if (hasChineseField && chineseValue) {
              folderZhData[keyValue] = chineseValue;
            }
            
            // 处理英文数据
            if (hasEnglishField && englishValue) {
              folderEnData[keyValue] = englishValue;
            }

            // 统计记录类型
            const hasValidChinese = hasChineseField && chineseValue;
            const hasValidEnglish = hasEnglishField && englishValue;
            
            if (hasValidChinese && hasValidEnglish) {
              validRecords++; // 完整记录
            } else if (hasValidChinese || hasValidEnglish) {
              partialRecords++; // 部分记录
            } else {
              skippedRecords++; // 跳过的记录（只有key没有翻译）
            }
          });

          // 打印详细统计信息
          console.log(`    完成表格 "${tableInfo.name}": 总计 ${recordList.total} 条记录`);
          console.log(`      - 完整记录: ${validRecords} 条`);
          if (partialRecords > 0) {
            console.log(`      - 部分记录: ${partialRecords} 条 (缺少部分语言翻译)`);
          }
          if (skippedRecords > 0) {
            console.log(`      - 跳过记录: ${skippedRecords} 条 (缺少key或所有翻译)`);
          }

          totalRecords += recordList.total;
          totalProcessedTables++;
          
        } catch (error) {
          console.error(`    处理表格 "${tableInfo.name}" 失败:`, error);
          continue;
        }
      }

      // 如果当前文件夹有数据，保存到结果中
      const zhCount = Object.keys(folderZhData).length;
      const enCount = Object.keys(folderEnData).length;
      
      if (zhCount > 0 || enCount > 0) {
        folderLanguageData.set(folder.name, {
          zhData: folderZhData,
          enData: folderEnData,
          recordCount: Math.max(zhCount, enCount) // 使用较大的数量作为记录数
        });
        console.log(`文件夹 "${folder.name}" 完成:`);
        console.log(`  - 中文记录: ${zhCount} 条`);
        console.log(`  - 英文记录: ${enCount} 条`);
        if (zhCount !== enCount) {
          console.log(`  ⚠️  中英文记录数量不一致，可能存在部分翻译缺失`);
        }
      }
    }

    if (folderLanguageData.size === 0) {
      ElMessage.warning('没有找到包含有效多语言数据的表格');
      return;
    }

    // 转换为后端API需要的格式
    const exportData = {};
    folderLanguageData.forEach((data, folderName) => {
      exportData[folderName] = data;
    });

    console.log('最终导出数据:', exportData);

    // 获取API基础地址
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
    
    // 调用后端API保存多个文件夹的语言文件
    const response = await fetch(`${apiBaseUrl}/api/save-i18n-files-by-folder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        folderData: exportData
      })
    });

    const result = await response.json();
    
    if (result.success) {
      // 计算总的中英文记录数
      let totalZhRecords = 0;
      let totalEnRecords = 0;
      folderLanguageData.forEach((data) => {
        totalZhRecords += Object.keys(data.zhData).length;
        totalEnRecords += Object.keys(data.enData).length;
      });
      
      // 构建消息内容数组
      const messageLines = [
        h('div', { style: 'font-weight: bold; color: #67C23A; margin-bottom: 8px;' }, '✅ 成功生成多语言文件！'),
        h('div', { style: 'margin-bottom: 4px;' }, `📊 处理统计：${totalProcessedTables} 个表格，${totalRecords} 条总记录`),
        h('div', { style: 'margin-bottom: 4px;' }, `📁 生成文件：${folderLanguageData.size} 个文件夹`),
        h('div', { style: 'margin-bottom: 4px;' }, `🇨🇳 中文记录：${totalZhRecords} 条`),
        h('div', { style: 'margin-bottom: 4px;' }, `🇺🇸 英文记录：${totalEnRecords} 条`)
      ];
      
      // 如果中英文记录数量不一致，添加警告信息
      if (totalZhRecords !== totalEnRecords) {
        messageLines.push(
          h('div', { 
            style: 'margin-top: 8px; padding: 6px; background-color: #FDF6EC; border-left: 4px solid #E6A23C; color: #E6A23C; font-size: 13px;' 
          }, '⚠️ 注意：中英文记录数量不一致，部分翻译可能缺失')
        );
      }
      
      ElMessage({
        message: h('div', { style: 'line-height: 1.4; font-size: 14px;' }, messageLines),
        type: 'success',
        duration: 6000, // 增加显示时间，因为内容较多
        showClose: true,
        customClass: 'export-success-message'
      });
    } else {
      throw new Error(result.message || '保存文件失败');
    }
  } catch (error) {
    console.error('导出失败:', error);
    ElMessage.error('导出失败，请检查控制台错误信息');
  }
};

// 切换到选中的数据表
const switchToSelectedTable = async (tableId) => {
  if (!tableId) return;
  
  try {
    console.log('切换到表格:', tableId);
    const success = await bitable.ui.switchToTable(tableId);
    
    if (success) {
      // 获取表格名称用于提示
      const table = await bitable.base.getTableById(tableId);
      const tableMeta = await table.getMeta();
      ElMessage.success(`已切换到表格 "${tableMeta.name}"`);
      console.log('成功切换到表格:', tableMeta.name);
    } else {
      ElMessage.warning('切换表格失败，请重试');
      console.warn('切换表格失败:', tableId);
    }
  } catch (error) {
    console.error('切换表格时出错:', error);
    ElMessage.error('切换表格时出错，请检查控制台');
  }
};

// 加载文件夹和表格信息
const loadFoldersAndTables = async () => {
  try {
    // 获取所有表格
    const tableList = await bitable.base.getTableMetaList();
    console.log('表格列表:', tableList);

    // 检查表格元数据中是否包含文件夹信息
    const foldersMap = new Map();

    // 分析表格数据，尝试按名称前缀或其他规律分组
    tableList.forEach(table => {
      let folderName = '其他表格'; // 默认分组
      
      // 检查表格名称是否包含分组信息（如：前缀、括号等）
      if (table.name.includes('_')) {
        // 使用下划线前的部分作为分组
        const parts = table.name.split('_');
        if (parts.length > 1) {
          folderName = parts[0];
        }
      } else if (table.name.includes('-')) {
        // 使用连字符前的部分作为分组
        const parts = table.name.split('-');
        if (parts.length > 1) {
          folderName = parts[0];
        }
      } else if (table.name.match(/^\[(.+?)\]/)) {
        // 使用方括号内的内容作为分组
        const match = table.name.match(/^\[(.+?)\]/);
        if (match) {
          folderName = match[1];
        }
      } else if (table.name.match(/^(.+?):/)) {
        // 使用冒号前的部分作为分组
        const match = table.name.match(/^(.+?):/);
        if (match) {
          folderName = match[1];
        }
      }

      // 如果文件夹不存在，创建它
      if (!foldersMap.has(folderName)) {
        foldersMap.set(folderName, {
          id: folderName.toLowerCase().replace(/\s+/g, '_'),
          name: folderName,
          tables: []
        });
      }

      // 将表格添加到对应分组
      foldersMap.get(folderName).tables.push(table);
    });

    // 转换为数组
    foldersWithTables.value = Array.from(foldersMap.values());
    
    console.log('按规则分组的表格:', foldersWithTables.value);
    
    // 如果只有一个分组且是"其他表格"，提示用户可以使用命名规则
    if (foldersWithTables.value.length === 1 && foldersWithTables.value[0].name === '其他表格') {
      console.log('💡 提示：您可以使用以下命名规则来自动分组表格：');
      console.log('  - 使用下划线：项目A_需求表、项目A_任务表');
      console.log('  - 使用连字符：项目A-需求表、项目A-任务表');
      console.log('  - 使用方括号：[项目A]需求表、[项目A]任务表');
      console.log('  - 使用冒号：项目A:需求表、项目A:任务表');
    }
  } catch (error) {
    console.error('处理表格分组失败:', error);
    // 如果处理失败，回退到原来的显示方式
    foldersWithTables.value = [{
      id: 'all',
      name: '所有表格',
      tables: tableMetaList.value
    }];
  }
};

// 监听表格选择变化
watch(() => formData.value.table, async (newTableId, oldTableId) => {
  if (newTableId && newTableId !== oldTableId) {
    console.log('检测到表格选择变化:', { from: oldTableId, to: newTableId });
    await switchToSelectedTable(newTableId);
  }
});

// 组件挂载时的初始化
onMounted(async () => {
  try {
    const [tableList, selection] = await Promise.all([bitable.base.getTableMetaList(), bitable.base.getSelection()]);
    formData.value.table = selection.tableId;
    tableMetaList.value = tableList;

    // 获取文件夹信息
    await loadFoldersAndTables();
  } catch (error) {
    console.error('初始化失败:', error);
    ElMessage.error('初始化失败，请重试');
  }
});
</script>

<style scoped>
  .form :deep(.el-form-item__label) {
    font-size: 16px;
    color: var(--el-text-color-primary);
    margin-bottom: 0;
  }
  .form :deep(.el-form-item__content) {
    font-size: 16px;
  }
  
  /* 导入功能样式 */
  .upload-demo {
    width: 100%;
  }
  
  .upload-demo :deep(.el-upload-list) {
    margin-top: 10px;
  }
  
  .el-divider {
    margin: 20px 0;
  }
  
  .el-upload__tip {
    color: var(--el-text-color-regular);
    font-size: 12px;
    margin-top: 8px;
  }
  
  /* 弹窗样式 */
  .dialog-footer {
    text-align: right;
  }
  
  .dialog-footer .el-button {
    margin-left: 10px;
  }
  
  :deep(.el-dialog__body) {
    padding: 20px;
  }
  
  :deep(.el-upload-dragger) {
    width: 100%;
  }
  
  :deep(.el-upload__text) {
    font-size: 14px;
  }
  
  :deep(.el-upload__text em) {
    color: var(--el-color-primary);
    font-style: normal;
    text-decoration: underline;
  }
  
  :deep(.el-icon--upload) {
    font-size: 40px;
    margin-bottom: 16px;
    color: var(--el-color-primary);
  }
</style>

<style>
/* 导出成功消息的全局样式 */
.export-success-message {
  min-width: 250px !important;
  max-width: 300px !important;
  width: auto !important;
}

.export-success-message .el-message__content {
  line-height: 1.5;
  padding: 4px 0;
}

/* 确保多行文字正常显示 */
.export-success-message .el-message__content > div {
  word-wrap: break-word;
  white-space: normal;
}
</style>