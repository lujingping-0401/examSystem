import request from '@/utils/request'

// 登录
export function getMessage(params) {
    return request({
        url: '/api/user/login',
        method: 'get',
        params
    })
}

// 修改密码
export function modifyPsd(data) {
    return request({
        url: '/api/user/modifyPassword',
        method: 'put',
        data
    })
}

// 修改头像
export function modifyAvatar(data) {
    return request({
        url: '/api/user/modifyAvatar',
        method: 'post',
        data
    })
}

// 获取警员信息
export function getPolicesByPage(data) {
    return request({
        url: '/api/user/getPolicesByPage',
        method: 'post',
        data
    })
}

// 启动暂停账号警员账户信息
export function startOrStopPoliceStatus(data) {
    return request({
        url: '/api/user/startOrStopPoliceStatus',
        method: 'post',
        data
    })
}

// 删除警员账户信息
export function deletePoliceByManager(data) {
    return request({
        url: '/api/user/deletePoliceByManager',
        method: 'delete',
        data
    })
}

// 新增或修改警员账户信息
export function saveOrModifyPoliceByManager(data) {
    return request({
        url: '/api/user/saveOrModifyPoliceByManager',
        method: 'post',
        data
    })
}

// Excel模板下载
export function downloadExcelTemplate(data) {
    return request({
        url: '/api/user/downloadExcelTemplate',
        method: 'post',
        data,
        responseType: 'blob'
    })
}

// Excel导入用户
export function importUser(data) {
    return request({
        url: '/api/user/import',
        method: 'post',
        data
    })
}


// 用户全量信息导出
export function exportAllUser(data) {
    return request({
        url: '/api/user/exportAllUser',
        method: 'post',
        data,
        responseType: 'blob'
    })
}