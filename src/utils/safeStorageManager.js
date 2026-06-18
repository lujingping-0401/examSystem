/**
 * 安全的存储管理器 - 为公安网环境优化
 * 
 * 解决的问题：
 * 1. 跨用户数据污染（用户A的数据被用户B继承）
 * 2. localStorage 污染导致"已经考试过了"错误
 * 3. sessionStorage 失效问题
 * 4. 公安网共享计算机场景
 * 
 * 使用方式：
 * import { StorageManager } from '@/utils/safeStorageManager.js'
 * StorageManager.setItem('times', 3600)
 * const time = StorageManager.getItem('times')
 */

let currentUserId = null;

export const StorageManager = {
  // 获取当前用户ID
  getCurrentUserId() {
    try {
      const userInfo = localStorage.getItem("userInfo");
      if (userInfo) {
        const user = JSON.parse(userInfo);
        return user.id || user.idCard;
      }
    } catch (e) {
      console.error("❌ 获取用户ID失败:", e);
    }
    return null;
  },

  // 检查用户是否已切换
  checkUserSwitch() {
    const newUserId = this.getCurrentUserId();
    if (currentUserId && newUserId && currentUserId !== newUserId) {
      console.warn(`⚠️ 检测到用户切换: ${currentUserId} → ${newUserId}`);
      this.clearExamData();
      currentUserId = newUserId;
      return true;
    }
    currentUserId = newUserId;
    return false;
  },

  // 清除所有考试相关数据
  clearExamData() {
    console.log("🧹 清除考试相关数据...");
    const examKeys = [
      "times",
      "examPaperData",
      "currentQuestion",
      "answers",
      "lastExamId",
      "examStartTime",
    ];
    
    examKeys.forEach(key => {
      try {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      } catch (e) {
        console.error(`❌ 清除 ${key} 失败:`, e);
      }
    });
  },

  // 安全设置（支持 localStorage 和 sessionStorage）
  setItem(key, value, isSession = false) {
    try {
      const storage = isSession ? sessionStorage : localStorage;
      const data = typeof value === "string" ? value : JSON.stringify(value);
      storage.setItem(key, data);
      console.log(`✅ 存储成功: ${key}`);
      return true;
    } catch (e) {
      console.error(`❌ 存储失败 (${key}):`, e);
      // 如果 localStorage 满了，尝试清除旧数据
      if (e.name === 'QuotaExceededError') {
        console.warn("⚠️ 存储空间已满，正在清除旧数据...");
        this.clearOldData();
        try {
          storage.setItem(key, data);
          return true;
        } catch (e2) {
          console.error(`❌ 清除后仍然失败:`, e2);
          return false;
        }
      }
      return false;
    }
  },

  // 安全获取（支持降级处理）
  getItem(key, isSession = false) {
    try {
      // 在获取时检查用户是否已切换
      if (this.checkUserSwitch()) {
        console.info(`ℹ️ 用户已切换，${key} 数据已清除`);
        return null;
      }

      const storage = isSession ? sessionStorage : localStorage;
      const value = storage.getItem(key);
      
      if (value) {
        try {
          return JSON.parse(value);
        } catch {
          // 如果不是 JSON，直接返回字符串
          return value;
        }
      }
      return null;
    } catch (e) {
      console.error(`❌ 读取失败 (${key}):`, e);
      return null;
    }
  },

  // 安全删除
  removeItem(key, isSession = false) {
    try {
      const storage = isSession ? sessionStorage : localStorage;
      storage.removeItem(key);
      console.log(`✅ 删除成功: ${key}`);
      return true;
    } catch (e) {
      console.error(`❌ 删除失败 (${key}):`, e);
      return false;
    }
  },

  // 清除所有存储
  clearAll() {
    try {
      console.log("🧹 清除所有存储...");
      localStorage.clear();
      sessionStorage.clear();
      currentUserId = null;
      console.log("✅ 已清除所有存储");
      return true;
    } catch (e) {
      console.error("❌ 清除失败:", e);
      return false;
    }
  },

  // 清除旧数据（当存储空间满时调用）
  clearOldData() {
    console.log("🧹 清除旧的非关键数据...");
    const nonCriticalKeys = [
      "version",
      "buildTime",
      "tempData",
    ];
    
    nonCriticalKeys.forEach(key => {
      try {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      } catch (e) {
        console.error(`清除 ${key} 失败:`, e);
      }
    });
  },

  // 获取存储大小信息
  getStorageInfo() {
    try {
      let localSize = 0;
      let sessionSize = 0;

      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          localSize += localStorage[key].length;
        }
      }

      for (let key in sessionStorage) {
        if (sessionStorage.hasOwnProperty(key)) {
          sessionSize += sessionStorage[key].length;
        }
      }

      return {
        localStorage: `${(localSize / 1024).toFixed(2)} KB`,
        sessionStorage: `${(sessionSize / 1024).toFixed(2)} KB`,
      };
    } catch (e) {
      console.error("❌ 获取存储大小失败:", e);
      return null;
    }
  },

  // 初始化（在应用启动时调用）
  init() {
    console.log("🚀 初始化 StorageManager...");
    this.checkUserSwitch();
    console.log("📊 存储信息:", this.getStorageInfo());
  },
};
