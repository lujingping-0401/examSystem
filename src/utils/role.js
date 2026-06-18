const roleKey = 'role';  //自定义role

// 设置角色
export function setRole(role) {
    return localStorage.setItem(roleKey, role)
}

// 获取角色
export function getRole() {
    return localStorage.getItem(roleKey)
}

