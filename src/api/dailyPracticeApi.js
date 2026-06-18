import request from '@/utils/request'

// 获取随机练习题目ids列表
export function getRemainderSubjectList(params) {
    return request({
        url: '/api/routinePractice/getRemainderSubjectList',
        method: 'get',
        params
    })
}

// 用户日常练习题目统计
export function practiceGetSubject(params) {
    return request({
        url: '/api/routinePractice/getSubjectList',
        method: 'get',
        params
    })
}

