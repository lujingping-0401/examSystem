import axios from "axios"
import { ElMessage, ElLoading } from 'element-plus';
// import {  checkVersionOnEachRequest } from './versionCheck.js'; // 导入版本检查函数

// 创建axios实例
const instance = axios.create({
  // baseURL: 'http://10.156.100.122:8084',
  baseURL: 'http://101.37.125.32:8084',
  timeout: 0, // 设置请求超时时间  0表示永不超时
});

let loadingInstance = null;

// 请求拦截器
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      // 使用正确的header名称进行设置
      config.headers['Authorization'] = token;
    }
    // 显示加载中提示
    if (!config.noLoding) {
      loadingInstance = ElLoading.service({
        lock: true,
        text: '正在加载中，请稍候...',
        background: 'rgba(0, 0, 0, 0.1)',
      });
    }


    return config;
  },
  (error) => {
    // 请求失败时也关闭 loading
    if (loadingInstance) loadingInstance.close();
    return Promise.reject(error);
  }
);

// 响应拦截器
instance.interceptors.response.use(
  // 响应数据，2xx 范围内的状态码都会触发该函数。
  (response) => {
    if (loadingInstance) loadingInstance.close();

    // 每次API调用都检查版本
    // checkVersionOnEachRequest();

    const { status, data } = response;
    if (status === 200) {
      const { code, message } = data;
      // 根据后端返回的自定义状态码 code 进行错误信息提示（根据具体需求确定是否需要书写）
      switch (code) {
        case 1001:
          ElMessage({ message: '登录信息已过期，请重新登录！', type: 'error' })
          return Promise.reject(data);
        case 1002:
          ElMessage({ message: '当前账号已在其它端登录，请重试！', type: 'error' })
          return Promise.reject(data);
        case 1003:
          ElMessage({ message: message || '未知错误', type: 'error' })
          return Promise.reject(data);
        default:
          return data;
      }
    }
  },
  // 响应错误，超出 2xx 范围的状态码都会触发该函数。
  (error) => {
    if (loadingInstance) loadingInstance.close();

    if (error.response) {
      // 请求已发送，收到响应，但状态码非 2xx ，根据 http 状态码来判断响应错误信息
      const { status, data } = error.response;
      if (status === 2001) {
        ElMessage({ message: '没查到对应数据！', type: 'error' })
      } else if (status === 2002) {
        ElMessage({ message: '服务器开小差了！', type: 'error' })
      } else {
        ElMessage({ message: data.message || '未知错误！', type: 'error' })
      }
    } else if (error.request) {
      // 请求已发送，未收到响应
      ElMessage({ message: error.message || '请求已发送，未收到响应信息！', type: 'error' })
    } else {
      // 其他错误
      ElMessage({ message: error.message, type: 'error' })
    }
    // 若简写，上面代码可省略，只写此一行
    return Promise.reject(error);
  }
)

export default instance;
