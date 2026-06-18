import request from '@/utils/request'

// 生成统一考试试卷
export function createExamPaperApi(data) {
    return request({
        url: '/api/unifiedExam/createExamPaper',
        method: 'post',
        data
    })
}


// 分页获取统一考试试卷
export function getExamPaperPageApi(params) {
    return request({
        url: '/api/unifiedExam/getExamPaperPage',
        method: 'get',
        params
    })
}

// 保存用户答题信息
export function saveExamAnswer(data) {
    return request({
        url: '/api/unifiedExamAnswer/saveExamAnswer',
        method: 'post',
        data
    })
}

// 统一考试记录
export function getExamHistory(params) {
    return request({
        url: '/api/unifiedExamAnswer/getExamHistory',
        method: 'get',
        params
    })
}

// 统一考试记录详情
export function getExamHistoryDetaail(params) {
    return request({
        url: '/api/unifiedExamAnswer/getExamHistoryDetail',
        method: 'get',
        params
    })
}


// 开启或关闭统一考试试卷状态
export function closeExamPaper(data) {
    return request({
        url: '/api/unifiedExam/closeExamPaper',
        method: 'post',
        data
    })
}

// 获取统一考试汇总数据
// export function getExamSummaryPage(params) {
//     return request({
//         url: '/api/unifiedExam/getExamSummaryPage',
//         method: 'get',
//         params
//     })
// }
export function getExamSummaryPage(params) {
    return request({
        url: '/api/unifiedExam/getExamSummaryPageByTime',
        method: 'get',
        params
    })
}

// 修改统一考试试卷信息
export function updateExamPaper(data) {
    return request({
        url: '/api/unifiedExam/updatePassScore',
        method: 'post',
        data
    })
}

// 设置考试时间
export function setExamTime(data) {
    return request({
        url: '/api/unifiedExam/setExamTime',
        method: 'post',
        data
    })
}

// 获取考试时间
// 设置考试时间
export function getExamTime(params) {
    return request({
        url: '/api/unifiedExam/getExamTime',
        method: 'get',
        params
    })
}


