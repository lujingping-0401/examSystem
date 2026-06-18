import request from '@/utils/request'


// 获取题库信息
export function getSubjectPage(data) {
    return request({
        url: '/api/subject/getSubjectPage',
        method: 'post',
        data
    })
}

// 保存修改题目信息
export function saveOrUpdateSubject(data) {
    return request({
        url: '/api/subject/saveOrUpdateSubject',
        method: 'post',
        data
    })
}

// 删除题目
export function deleteSubject(data) {
    return request({
        url: '/api/subject/deleteSubject',
        method: 'delete',
        data
    })
}

// 下载习题导入模板
export function downloadSubjectTemplate(data) {
    return request({
        url: '/api/subject/downloadSubjectTemplate',
        method: 'post',
        data,
        responseType: 'blob'
    })
}

// excel导入习题
export function importSubject(data) {
    return request({
        url: '/api/subject/import',
        method: 'post',
        data
    })
}


// 习题全量导出
export function exportAllSubject(data) {
    return request({
        url: '/api/subject/exportAllSubject',
        method: 'post',
        data,
        responseType: 'blob'
    })
}


