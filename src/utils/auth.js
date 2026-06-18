const tokenKey = 'token'; // 自定义tokenKey
// 获取token
export function getToken() {
    return localStorage.getItem(tokenKey);
}
// 设置token
export function setToken(token) {
    return localStorage.setItem(tokenKey, token);
}
// 删除token
export function removeToken() {
    return localStorage.clear();
}

