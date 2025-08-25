<template>
  <el-form ref="form" class="form" :model="formData" label-position="top">
    <el-form-item label="开发指南">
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
    </el-form-item>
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
    <el-button type="success" plain size="large" @click="exportTableToJson" style="margin-left: 10px;">
      生成所有表格的多语言文件 (按文件夹分组)
    </el-button>
  </el-form>
</template>


<script setup>
import { bitable } from '@lark-base-open/js-sdk';
import { ref, onMounted, watch } from 'vue';
import { ElMessage } from 'element-plus';

// 响应式数据
const formData = ref({ table: '' });
const tableMetaList = ref([]);
const foldersWithTables = ref([]);

// 添加记录功能
const addRecord = async () => {
  const tableId = formData.value.table;
  if (tableId) {
    const table = await bitable.base.getTableById(tableId);
    table.addRecord({ fields: {} });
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
          const textField = fieldMetaList.find(field => field.name === '文本');
          const chineseField = fieldMetaList.find(field => field.name === '中文');
          const englishField = fieldMetaList.find(field => field.name === '英文');

          console.log('fieldMetaList', fieldMetaList);
          console.log('textField', textField);
          console.log('chineseField', chineseField);
          console.log('englishField', englishField);

          if (!textField || !chineseField || !englishField) {
            console.warn(`    跳过表格 "${tableInfo.name}": 缺少必要的字段（文本、中文、英语）`);
            continue;
          }

          // 获取所有记录
          const recordList = await table.getRecords({
            pageSize: 5000
          });

          // 处理记录并合并到文件夹数据中
          recordList.records.forEach(record => {
            const textValue = record.fields[textField.id]?.[0]?.text;
            const chineseValue = record.fields[chineseField.id]?.[0]?.text;
            const englishValue = record.fields[englishField.id]?.[0]?.text;

            if (textValue && chineseValue && englishValue) {
              folderZhData[textValue] = chineseValue;
              folderEnData[textValue] = englishValue;
            }
          });

          totalRecords += recordList.total;
          totalProcessedTables++;
          console.log(`    完成表格 "${tableInfo.name}": ${recordList.total} 条记录`);
          
        } catch (error) {
          console.error(`    处理表格 "${tableInfo.name}" 失败:`, error);
          continue;
        }
      }

      // 如果当前文件夹有数据，保存到结果中
      if (Object.keys(folderZhData).length > 0) {
        folderLanguageData.set(folder.name, {
          zhData: folderZhData,
          enData: folderEnData,
          recordCount: Object.keys(folderZhData).length
        });
        console.log(`文件夹 "${folder.name}" 完成: ${Object.keys(folderZhData).length} 条翻译记录`);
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
      ElMessage.success(`成功生成多语言文件！处理了 ${totalProcessedTables} 个表格，共 ${totalRecords} 条记录，生成了 ${folderLanguageData.size} 个文件夹的语言文件`);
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
</style>