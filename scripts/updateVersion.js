#!/usr/bin/env node
/**
 * 更新版本信息脚本
 * 在构建前自动更新 version.json 中的构建时间
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 版本文件路径
const versionFilePath = path.join(__dirname, '../public/version.json');

try {
  // 读取现有版本文件
  const versionData = JSON.parse(fs.readFileSync(versionFilePath, 'utf8'));
  
  // 获取当前时间
  const now = new Date();
  const buildTime = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).replace(/\//g, '-').replace(/,/g, '').replace(/(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})/, '$1-$2-$3 $4:$5:$6');
  
  // 更新构建时间
  versionData.buildTime = buildTime;
  
  // 写入文件
  fs.writeFileSync(
    versionFilePath,
    JSON.stringify(versionData, null, 2) + '\n',
    'utf8'
  );
  
  console.log('✅ 版本信息已更新');
  console.log(`📦 构建时间: ${buildTime}`);
} catch (error) {
  console.error('❌ 版本信息更新失败:', error);
  process.exit(1);
}
