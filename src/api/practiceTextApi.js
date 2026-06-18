import request from '@/utils/request'


// 分页生成模拟试卷
export function getMockMockPaperPage(params) {
    return request({
        url: '/api/mockExam/getMockMockPaperPage',
        method: 'get',
        params
    })
}


// 生成模拟试卷
export function createMockMockPaper(params) {
    return request({
        url: '/api/mockExam/createMockMockPaper',
        method: 'get',
        params
    })
}

// 保存用户答题信息
export function saveMockAnswer(data) {
    return request({
        url: '/api/mockExamAnswer/saveMockAnswer',
        method: 'post',
        data
    })
}

// 模拟考试记录
export function getHistory(data) {
    return request({
        url: '/api/mockExamAnswer/getExamHistory',
        method: 'post',
        data
    })
}

// 获取某条考试记录详情
export function getHistoryDatail(params) {
    return request({
        url: '/api/mockExamAnswer/getExamHistoryDetail',
        method: 'get',
        params
    })
}

