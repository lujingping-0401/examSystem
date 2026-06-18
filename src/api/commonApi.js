import request from '@/utils/request'

// 按题目ids列表获取题目
export function getSubjectList(params) {
    return request({
        url: '/api/routinePractice/getSubjectListByIds',
        method: 'get',
        params,
        paramsSerializer: {
            indexes: null
        },
        noLoding: true
    })
}

// 按id获取单个题目
export function getSubjectById(params) {
    return request({
        url: '/api/subject/getSubjectById',
        method: 'get',
        params,
        noLoding: true
    })
}

// 获取练习题目Ids列表
export function getSubjects(data) {
    return request({
        url: '/api/routinePractice/getSubjects',
        method: 'post',
        data
    })
}


