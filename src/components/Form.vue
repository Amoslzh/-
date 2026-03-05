<template>
  <el-form ref="form" class="form" :model="formData" label-position="top">
    <el-button 
      type="warning" 
      plain 
      size="large" 
      @click="test" 
      style="margin-left: 10px;"
    >
      fff
    </el-button>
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
    <!-- <el-button type="primary" plain size="large" @click="addRecord">新增一行记录</el-button> -->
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
    
    <el-button 
      type="info" 
      plain 
      size="large" 
      @click="openConfigDialog" 
      style="margin-left: 10px;"
    >
      <el-icon><Setting /></el-icon>
      语言字段配置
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
          <el-option 
            v-for="config in enabledLanguageConfigs" 
            :key="config.jsonKey"
            :label="`${config.fieldName}字段`" 
            :value="config.jsonKey"
          >
            <span>{{ config.fieldName }}字段</span>
            <span style="float: right; color: var(--el-text-color-secondary);">导入到"{{ config.fieldName }}"列</span>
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

  <!-- 语言字段配置弹窗 -->
  <el-dialog
    v-model="configDialog.visible"
    title="语言字段配置"
    width="400px"
    :close-on-click-modal="false"
  >
    <div class="config-description">
      <el-alert
        title="配置说明"
        description="配置多维表格中的语言字段名称及其对应的JSON文件命名。字段名称需要与多维表格中的列名完全一致。"
        type="info"
        :closable="false"
        show-icon
      />
    </div>
    
    <el-table :data="languageConfig" style="width: 100%; margin-top: 20px;">
      <el-table-column prop="enabled" label="启用" width="40">
        <template #default="scope">
          <el-checkbox v-model="scope.row.enabled" />
        </template>
      </el-table-column>
      <el-table-column prop="fieldName" label="表格字段名" >
        <template #default="scope">
          <el-input v-model="scope.row.fieldName" placeholder="如：中文" />
        </template>
      </el-table-column>
      <el-table-column prop="jsonKey" label="JSON文件标识" >
        <template #default="scope">
          <el-input v-model="scope.row.jsonKey" placeholder="如：zh" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="80">
        <template #default="scope">
          <el-button
            type="danger"
            link
            @click="removeLanguageConfig(scope.$index)"
            :disabled="languageConfig.length <= 1"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <div style="margin-top: 15px;">
      <el-button type="primary" @click="addLanguageConfig">
        <el-icon><Plus /></el-icon>
        添加语言字段
      </el-button>
    </div>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancelConfigDialog">取消</el-button>
        <el-button type="primary" @click="saveConfigDialog">
          保存配置
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>


<script setup>
import { bitable } from '@lark-base-open/js-sdk';
import { ref, onMounted, watch, computed, h } from 'vue';
import { ElMessage } from 'element-plus';
import { UploadFilled, Download, Upload, Setting, Plus } from '@element-plus/icons-vue';

// 响应式数据
const formData = ref({ table: '' });
const tableMetaList = ref([]);
const foldersWithTables = ref([]);

// 语言字段配置
const languageConfig = ref([
  { fieldName: '中文', jsonKey: 'zh', enabled: true },
  { fieldName: '英文', jsonKey: 'en', enabled: true }
]);

// 语言配置弹窗
const configDialog = ref({
  visible: false
});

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

// 计算属性：启用的语言配置
const enabledLanguageConfigs = computed(() => {
  return languageConfig.value.filter(config => config.enabled && config.fieldName && config.jsonKey);
});

// 添加记录功能
const addRecord = async () => {
  const tableId = formData.value.table;
  if (tableId) {
    const table = await bitable.base.getTableById(tableId);
    table.addRecord({ fields: {} });
  }
};

const test = async()=>{
  // 获取多维表格实例
  const table = await bitable.base.getTableById(formData.value.table);

  const recordIdList = await table.getRecordIdListByPage({});
  console.log(recordIdList);
  const recordIdList2 = await table.getRecordIdListByPage({pageToken: recordIdList.pageToken});
  console.log(recordIdList2);

  //返回示例
//   {
//     "total": 4,
//     "hasMore": true,
//     "recordIds": [
// 		....
//     ],
//     "pageToken": 200
// }



  return

  // 获取所有记录
  const recordList = await table.getRecordList()

  // 获取key字段实例
  const singleSelectField = await table.getFieldByName('key');


  for (const cordId of recordList.recordList) {
    
    //查看当前行key字段的值
    const cellstr = await singleSelectField.getCellString(cordId.recordId)
    //找到key值为test那一行
    if (cellstr === "test") {

      // 获取英文字段实例
      const changeField = await table.getFieldByName('英文');
      // 设置该行英文字段的值
      await changeField.setValue(cordId.recordId, "test_en")
    }
  }
  
  
}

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

// 打开语言配置弹窗
const openConfigDialog = () => {
  configDialog.value.visible = true;
};

// 添加语言配置
const addLanguageConfig = () => {
  languageConfig.value.push({
    fieldName: '',
    jsonKey: '',
    enabled: true
  });
};

// 删除语言配置
const removeLanguageConfig = (index) => {
  if (languageConfig.value.length > 1) {
    languageConfig.value.splice(index, 1);
  }
};

// 取消配置弹窗
const cancelConfigDialog = () => {
  configDialog.value.visible = false;
  // 这里可以重置为原来的配置，暂时不做处理
};

// 保存配置
const saveConfigDialog = () => {
  // 验证配置
  const enabledConfigs = languageConfig.value.filter(config => config.enabled);
  
  if (enabledConfigs.length === 0) {
    ElMessage.error('至少需要启用一个语言字段');
    return;
  }
  
  // 检查是否有空的字段名或JSON标识
  const hasEmpty = enabledConfigs.some(config => !config.fieldName.trim() || !config.jsonKey.trim());
  if (hasEmpty) {
    ElMessage.error('启用的语言字段不能有空的字段名或JSON标识');
    return;
  }
  
  // 检查JSON标识是否重复
  const jsonKeys = enabledConfigs.map(config => config.jsonKey.trim());
  const uniqueKeys = new Set(jsonKeys);
  if (jsonKeys.length !== uniqueKeys.size) {
    ElMessage.error('JSON文件标识不能重复');
    return;
  }
  
  // 保存配置到本地存储
  localStorage.setItem('languageConfig', JSON.stringify(languageConfig.value));
  
  configDialog.value.visible = false;
  ElMessage.success('语言字段配置已保存');
};

// 获取确认标题
const getConfirmTitle = () => {
  if (!importDialog.value.jsonData) return '';
  const recordCount = Object.keys(importDialog.value.jsonData).length;
  const targetConfig = enabledLanguageConfigs.value.find(config => 
    config.jsonKey === importDialog.value.targetLanguage
  );
  const languageName = targetConfig?.fieldName || '目标语言';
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
    const keyFieldMeta = fieldMetaList.find(field => field.name === 'key');
    
    // 根据配置查找目标语言字段
    const targetLanguageConfig = enabledLanguageConfigs.value.find(config => 
      config.jsonKey === importDialog.value.targetLanguage
    );
    const targetLanguageFieldMeta = fieldMetaList.find(field => 
      field.name === targetLanguageConfig?.fieldName
    );
    
    if (!keyFieldMeta) {
      ElMessage.error('表格中未找到"key"字段，请先创建该字段');
      return;
    }
    
    if (!targetLanguageFieldMeta) {
      const fieldName = targetLanguageConfig?.fieldName || '目标语言';
      ElMessage.error(`表格中未找到"${fieldName}"字段，请先创建该字段`);
      return;
    }
    
    console.log('找到字段:', { keyFieldMeta, targetLanguageFieldMeta });
    
    // 获取字段实例（用于读取和设置值）
    const keyField = await table.getFieldByName('key');
    const targetLanguageField = await table.getFieldByName(targetLanguageConfig.fieldName);
    
    // 获取所有记录ID（使用getRecordIdListByPage分页获取）
    const allRecordIds = [];
    let pageToken = undefined;
    let hasMore = true;
    
    while (hasMore) {
      const result = await table.getRecordIdListByPage({
        pageSize: 200,
        pageToken: pageToken
      });
      allRecordIds.push(...result.recordIds);
      hasMore = result.hasMore;
      pageToken = result.pageToken;
    }
    
    console.log('当前表格记录数:', allRecordIds.length);
    
    // 构建 key -> recordId 的映射
    const keyToRecordMap = new Map();
    for (const recordId of allRecordIds) {
      try {
        const keyValue = await keyField.getCellString(recordId);
        if (keyValue) {
          keyToRecordMap.set(keyValue, recordId);
        }
      } catch (error) {
        console.warn(`读取recordId=${recordId}的key值失败:`, error);
      }
    }
    console.log('已存在的key数量:', keyToRecordMap.size);
    
    const jsonData = importDialog.value.jsonData;
    const jsonKeys = Object.keys(jsonData);
    
    // 分离需要更新的记录和需要新增的记录
    const recordsToUpdate = [];
    const recordsToAdd = [];
    
    for (const key of jsonKeys) {
      const value = jsonData[key];
      if (keyToRecordMap.has(key)) {
        recordsToUpdate.push({
          recordId: keyToRecordMap.get(key),
          value: value
        });
      } else {
        recordsToAdd.push({
          key: key,
          value: value
        });
      }
    }
    
    console.log('需要更新的记录数:', recordsToUpdate.length);
    console.log('需要新增的记录数:', recordsToAdd.length);
    
    let importedCount = 0;
    let updatedCount = 0;
    
    // 先处理更新（使用setRecords批量更新，每次最多200条）
    if (recordsToUpdate.length > 0) {
      console.log(`开始更新 ${recordsToUpdate.length} 条记录...`);
      
      const batchSize = 200;
      for (let i = 0; i < recordsToUpdate.length; i += batchSize) {
        const batch = recordsToUpdate.slice(i, i + batchSize);
        console.log(`更新第 ${Math.floor(i / batchSize) + 1} 批，${batch.length} 条记录`);
        
        const records = batch.map(r => ({
          recordId: r.recordId,
          fields: {
            [targetLanguageFieldMeta.id]: r.value
          }
        }));
        
        try {
          await table.setRecords(records);
          updatedCount += batch.length;
        } catch (error) {
          console.error(`第 ${Math.floor(i / batchSize) + 1} 批更新失败:`, error);
        }
        
        ElMessage.info(`已更新 ${updatedCount}/${recordsToUpdate.length} 条记录`);
      }
    }
    
    // 再处理新增（使用addRecords批量新增，每次最多200条）
    if (recordsToAdd.length > 0) {
      const batchSize = 200;
      for (let i = 0; i < recordsToAdd.length; i += batchSize) {
        const batch = recordsToAdd.slice(i, i + batchSize);
        console.log(`新增第 ${Math.floor(i / batchSize) + 1} 批，${batch.length} 条记录`);
        
        const records = batch.map(r => ({
          fields: {
            [keyFieldMeta.id]: r.key,
            [targetLanguageFieldMeta.id]: r.value
          }
        }));
        
        try {
          await table.addRecords(records);
          importedCount += batch.length;
          
          ElMessage.info(`已新增 ${importedCount}/${recordsToAdd.length} 条记录`);
        } catch (error) {
          console.error(`第 ${Math.floor(i / batchSize) + 1} 批新增失败:`, error);
          ElMessage.error(`部分记录新增失败: ${error.message}`);
        }
      }
    }
    
    const targetConfig = enabledLanguageConfigs.value.find(config => 
      config.jsonKey === importDialog.value.targetLanguage
    );
    const languageName = targetConfig?.fieldName || '目标语言';
    ElMessage.success(`导入完成！更新 ${updatedCount} 条记录，新增 ${importedCount} 条记录到 ${languageName} 字段`);
    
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
    const allFoldersLanguageData = new Map();
    
    let totalProcessedTables = 0;
    let totalRecords = 0;

    // 遍历所有文件夹和表格
    for (const folder of foldersWithTables.value) {
      console.log(`处理文件夹: ${folder.name}`);
      
      // 初始化当前文件夹的语言数据（动态支持多语言）
      const currentFolderLanguageData = {};
      enabledLanguageConfigs.value.forEach(config => {
        currentFolderLanguageData[config.jsonKey] = {};
      });
      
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
          
          // 根据配置查找所有语言字段
          const languageFields = {};
          enabledLanguageConfigs.value.forEach(config => {
            const field = fieldMetaList.find(field => field.name === config.fieldName);
            if (field) {
              languageFields[config.jsonKey] = {
                field: field,
                config: config
              };
            }
          });


          if (!keyField) {
            console.warn(`    跳过表格 "${tableInfo.name}": 缺少必要的key字段`);
            continue;
          }

          // 检查语言字段的可用性
          const availableLanguages = Object.keys(languageFields);
          
          if (availableLanguages.length === 0) {
            console.warn(`    跳过表格 "${tableInfo.name}": 缺少配置的语言字段`);
            continue;
          }
          
          // 报告缺失的语言字段
          enabledLanguageConfigs.value.forEach(config => {
            if (!languageFields[config.jsonKey]) {
              console.warn(`    表格 "${tableInfo.name}": 缺少${config.fieldName}字段，将跳过该语言`);
            }
          });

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

            // 必须有key字段，否则跳过
            if (!keyValue) {
              skippedRecords++;
              return;
            }

            // 处理各种语言数据
            const languageValues = {};
            availableLanguages.forEach(langKey => {
              const fieldInfo = languageFields[langKey];
              const value = record.fields[fieldInfo.field.id]?.[0]?.text;
              if (value) {
                currentFolderLanguageData[langKey][keyValue] = value;
                languageValues[langKey] = value;
              }
            });

            // 统计记录类型
            const validLanguageCount = Object.keys(languageValues).length;
            const totalLanguageCount = availableLanguages.length;
            
            if (validLanguageCount === totalLanguageCount) {
              validRecords++; // 完整记录
            } else if (validLanguageCount > 0) {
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
      const languageCounts = {};
      let maxCount = 0;
      let hasData = false;
      
      enabledLanguageConfigs.value.forEach(config => {
        const count = Object.keys(currentFolderLanguageData[config.jsonKey] || {}).length;
        languageCounts[config.jsonKey] = count;
        maxCount = Math.max(maxCount, count);
        if (count > 0) hasData = true;
      });
      
      if (hasData) {
        // 构建要保存的数据对象
        const saveData = {
          recordCount: maxCount
        };
        
        // 添加所有语言数据
        enabledLanguageConfigs.value.forEach(config => {
          const dataKey = config.jsonKey === 'zh' ? 'zhData' : 
                         config.jsonKey === 'en' ? 'enData' : 
                         `${config.jsonKey}Data`;
          saveData[dataKey] = currentFolderLanguageData[config.jsonKey] || {};
        });
        
        allFoldersLanguageData.set(folder.name, saveData);
        
        console.log(`文件夹 "${folder.name}" 完成:`);
        enabledLanguageConfigs.value.forEach(config => {
          const count = languageCounts[config.jsonKey];
          console.log(`  - ${config.fieldName}记录: ${count} 条`);
        });
        
        // 检查是否有记录数量不一致的情况
        const counts = Object.values(languageCounts);
        const minCount = Math.min(...counts);
        if (minCount !== maxCount) {
          console.log(`  ⚠️  各语言记录数量不一致，可能存在部分翻译缺失`);
        }
      }
    }

    if (allFoldersLanguageData.size === 0) {
      ElMessage.warning('没有找到包含有效多语言数据的表格');
      return;
    }

    // 转换为后端API需要的格式
    const exportData = {};
    allFoldersLanguageData.forEach((data, folderName) => {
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
      // 计算总的各语言记录数
      const totalLanguageRecords = {};
      enabledLanguageConfigs.value.forEach(config => {
        totalLanguageRecords[config.jsonKey] = 0;
      });
      
      allFoldersLanguageData.forEach((data) => {
        enabledLanguageConfigs.value.forEach(config => {
          const dataKey = config.jsonKey === 'zh' ? 'zhData' : 
                         config.jsonKey === 'en' ? 'enData' : 
                         `${config.jsonKey}Data`;
          const records = data[dataKey] || {};
          totalLanguageRecords[config.jsonKey] += Object.keys(records).length;
        });
      });
      
      // 构建消息内容数组
      const messageLines = [
        h('div', { style: 'font-weight: bold; color: #67C23A; margin-bottom: 8px;' }, '✅ 成功生成多语言文件！'),
        h('div', { style: 'margin-bottom: 4px;' }, `📊 处理统计：${totalProcessedTables} 个表格，${totalRecords} 条总记录`),
        h('div', { style: 'margin-bottom: 4px;' }, `📁 生成文件：${allFoldersLanguageData.size} 个文件夹`)
      ];
      
      // 动态添加各语言记录统计
      enabledLanguageConfigs.value.forEach(config => {
        const count = totalLanguageRecords[config.jsonKey];
        const emoji = config.jsonKey === 'zh' ? '🇨🇳' : 
                     config.jsonKey === 'en' ? '🇺🇸' : 
                     config.jsonKey === 'ja' ? '🇯🇵' : 
                     config.jsonKey === 'fr' ? '🇫🇷' : 
                     config.jsonKey === 'de' ? '🇩🇪' : '🌐';
        messageLines.push(
          h('div', { style: 'margin-bottom: 4px;' }, `${emoji} ${config.fieldName}记录：${count} 条`)
        );
      });
      
      // 检查各语言记录数量是否一致
      const recordCounts = Object.values(totalLanguageRecords);
      const maxRecordCount = Math.max(...recordCounts);
      const minRecordCount = Math.min(...recordCounts);
      
      if (minRecordCount !== maxRecordCount) {
        messageLines.push(
          h('div', { 
            style: 'margin-top: 8px; padding: 6px; background-color: #FDF6EC; border-left: 4px solid #E6A23C; color: #E6A23C; font-size: 13px;' 
          }, '⚠️ 注意：各语言记录数量不一致，部分翻译可能缺失')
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

// 加载语言配置
const loadLanguageConfig = () => {
  try {
    const savedConfig = localStorage.getItem('languageConfig');
    if (savedConfig) {
      languageConfig.value = JSON.parse(savedConfig);
    }
  } catch (error) {
    console.error('加载语言配置失败:', error);
    // 使用默认配置
    languageConfig.value = [
      { fieldName: '中文', jsonKey: 'zh', enabled: true },
      { fieldName: '英文', jsonKey: 'en', enabled: true }
    ];
  }
};

// 组件挂载时的初始化
onMounted(async () => {
  try {
    // 加载语言配置
    loadLanguageConfig();
    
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
  
  /* 语言配置弹窗样式 */
  .config-description {
    margin-bottom: 15px;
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