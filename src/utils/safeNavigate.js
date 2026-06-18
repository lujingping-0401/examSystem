/**
 * 路由安全导航工具
 * 提供更强健的路由跳转方案，适用于公安网等特殊环境
 */

import { ElMessage } from "element-plus";

/**
 * 安全的路由跳转
 * @param {object} router - Vue Router 实例（必须）
 * @param {string} routeName - 路由名称
 * @param {object} options - 其他选项（query, params 等）
 * @param {number} retries - 重试次数
 */
export async function safeNavigate(router, routeName, options = {}, retries = 3) {
  // 验证 router 是否存在
  if (!router) {
    console.error("❌ Router 实例不存在，无法进行导航");
    ElMessage({
      message: "系统错误：路由器未初始化",
      type: "error",
      duration: 3000
    });
    return false;
  }
  
  try {
    console.log(`🔗 尝试导航到路由: ${routeName}`);
    
    await router.push({
      path: routeName,
      ...options
    });
    
    console.log(`✅ 导航成功: ${routeName}`);
    return true;
  } catch (error) {
    console.error(`❌ 导航失败 (${routeName}):`, error);
    
    // 如果还有重试次数，延迟后重试
    if (retries > 0) {
      console.log(`⏳ 将在 500ms 后重试... (剩余重试次数: ${retries - 1})`);
      
      return new Promise((resolve) => {
        setTimeout(async () => {
          const result = await safeNavigate(router, routeName, options, retries - 1);
          resolve(result);
        }, 500);
      });
    } else {
      // 所有重试都失败了
      ElMessage({
        message: `页面导航失败，尝试最后的备用方案...`,
        type: "warning",
        duration: 3000
      });
      
      console.error(`🚫 导航彻底失败 (${routeName})，已用尽所有重试，尝试直接修改哈希...`);
      
      // 最后的备用方案：直接修改哈希
      try {
        window.location.hash = `#/${routeName}`;
        return true;
      } catch (hashError) {
        console.error("❌ 哈希导航也失败了:", hashError);
        return false;
      }
    }
  }
}

/**
 * 带数据验证的安全导航
 * 在导航前验证必要的数据是否存在
 */
export async function safeNavigateWithData(router, routeName, dataValidator, options = {}) {
  try {
    // 验证 router
    if (!router) {
      console.error("❌ Router 实例不存在");
      return false;
    }
    
    // 验证数据
    if (!dataValidator()) {
      ElMessage({
        message: "数据不完整，无法继续操作",
        type: "warning"
      });
      console.warn(`⚠️ 数据验证失败，导航取消: ${routeName}`);
      return false;
    }
    
    // 数据验证通过，开始导航
    return await safeNavigate(router, routeName, options);
  } catch (error) {
    console.error(`❌ 带数据验证的导航失败:`, error);
    return false;
  }
}

// export default {
//   safeNavigate,
//   safeNavigateWithData
// };
