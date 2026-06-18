/**
 * 版本检查和强制刷新管理
 * 功能：在每次调接口时检查应用版本，如果版本有变化就强制刷新
 */

// 存储当前版本
let currentVersion = null;

/**
 * 初始化版本检查 - 获取初始版本
 */
export const initVersionCheck = async () => {
  try {
    // 获取初始版本
    const response = await fetch(`/version.json?t=${Date.now()}`);
    const data = await response.json();
    currentVersion = data.version;
    
    console.log('📦 应用当前版本:', currentVersion);
  } catch (error) {
    console.error('❌ 版本检查初始化失败:', error);
  }
};

/**
 * 检查版本（每次API调用时执行）
 * 在响应拦截器中调用此函数
 */
export const checkVersionOnEachRequest = async () => {
  try {
    const response = await fetch(`/version.json?t=${Date.now()}`);
    const data = await response.json();
    
    // 如果还没有获取过版本，先保存初始版本
    if (!currentVersion) {
      currentVersion = data.version;
      return;
    }
    
    // 比较版本号
    if (data.version !== currentVersion) {
      console.log('🔄 检测到版本更新:', currentVersion, '->', data.version);
      handleVersionUpdate();
    }
  } catch (error) {
    console.error('⚠️ 版本检查失败:', error);
  }
};

/**
 * 处理版本更新
 */
const handleVersionUpdate = () => {
  // ✅ 修复：不在用户操作过程中弹出对话框
  // 原因：用户可能正在跳转页面，弹出对话框会中断导航
  
  console.log('🔄 检测到版本更新，将在下一个空闲时刻刷新...');
  
  // 使用 setTimeout 延迟刷新，给用户足够的时间完成当前操作
  setTimeout(() => {
    // 静默刷新，不显示对话框
    clearVersionCache();
    window.location.reload(true); // true 表示忽略缓存
  }, 3000); // 延迟3秒后刷新
};

/**
 * 清除版本缓存
 */
const clearVersionCache = () => {
  // 清除 Service Worker 缓存
  if ('caches' in window) {
    caches.keys().then((cacheNames) => {
      cacheNames.forEach((cacheName) => {
        caches.delete(cacheName);
      });
    });
  }
  
  // 清除 localStorage 中的缓存版本信息
  localStorage.removeItem('app-version');
};

/**
 * 手动检查版本（可导出给外部调用）
 */
export const checkVersionNow = async () => {
  try {
    const response = await fetch(`/version.json?t=${Date.now()}`);
    const data = await response.json();
    
    if (data.version !== currentVersion) {
      handleVersionUpdate();
      return true;
    }
    return false;
  } catch (error) {
    console.error('❌ 版本检查失败:', error);
    return false;
  }
};
