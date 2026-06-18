import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        {
            path: '/',
            redirect: '/login'
        },
        {
            path: '/login',
            name: 'login',
            component: () => import('@/view/login/index.vue')
        },
        {
            path: '/layout',
            name: 'layout',
            component: () => import('@/layout/index.vue'),
            children: [
                {
                    path: '/onlineExam',
                    name: 'onlineExam',
                    component: () => import('@/view/onlineExam/index.vue')
                },
                {
                    path: '/examDetail',
                    name: 'examDetail',
                    component: () => import('@/view/onlineExam/examDetail/index.vue')
                },
                {
                    path: '/myGrade',
                    name: 'myGrade',
                    component: () => import('@/view/myGrade/index.vue')
                },
                {
                    path: '/scoreManagement',
                    name: 'scoreManagement',
                    component: () => import('@/view/scoreManagement/index.vue')
                },
                {
                    path: '/detailScore',
                    name: 'detailScore',
                    component: () => import('@/view/scoreManagement/detailScore/index.vue')
                },
                {
                    path: '/textManage',
                    name: 'textManage',
                    component: () => import('@/view/textManage/index.vue')
                },
                {
                    path: '/mistakes',
                    name: 'mistakes',
                    component: () => import('@/view/mistakes/index.vue')
                },
                {
                    path: '/personData',
                    name: 'personData',
                    component: () => import('@/view/personData/index.vue')
                },
                // 日常练习
                {
                    path: '/sequentialExercise',
                    name: 'sequentialExercise',
                    component: () => import('@/view/dailyPractice/sequentialExercise/index.vue')
                },
                {
                    path: '/questionTran',
                    name: 'questionTran',
                    component: () => import('@/view/dailyPractice/questionTran/index.vue')
                },
                {
                    path: '/randomExercise',
                    name: 'randomExercise',
                    component: () => import('@/view/dailyPractice/randomExercise/index.vue')
                },
                {
                    path: '/topicExercise',
                    name: 'topicExercise',
                    component: () => import('@/view/dailyPractice/questionTran/topicExercise/index.vue')
                },
                {
                    path: '/eaxmDetail',
                    name: 'eaxmDetail',
                    component: () => import('@/view/eaxmDetail/index.vue')
                },
                {
                    path: '/practiceText',
                    name: 'practiceText',
                    component: () => import('@/view/practiceText/index.vue')
                },
                {
                    path: '/practiceGrade',
                    name: 'practiceGrade',
                    component: () => import('@/view/practiceText/practiceGrade/index.vue')
                },
                {
                    path: '/startText',
                    name: 'startText',
                    component: () => import("@/view/practiceText/startText/index.vue")
                },
                {
                    path: '/practiceDetail',
                    name: 'practiceDetail',
                    component: () => import('@/view/practiceText/practiceDetail/index.vue')
                },
                {
                    path: '/userManage',
                    name: 'userManage',
                    component: () => import('@/view/userManage/index.vue')
                },
                {
                    path: '/textList',
                    name: 'textList',
                    component: () => import('@/view/textManage/textList/index.vue')
                }
            ]
        },
        {
            path: '/textPaper',
            name: 'textPaper',
            component: () => import('@/view/onlineExam/textPaper/index.vue')
        },
    ]
})

// 添加路由离开守卫
// router.beforeEach((to, from) => {
//     if (from.path === '/textPaper') {
//         if (!isSubmitted.value) {
//             const answer = window.confirm("您确定要离开此页面吗？您的答案将被自动提交。");
//             if (answer) {
//                 // 在这里添加实际的交卷逻辑
//                 isSubmitted.value = true; // 标记为已提交
//                 return true;
//             } else {
//                 return false;
//             }
//         }
//     }
// });


// 模拟的登录状态检查函数（根据你的实际逻辑修改）

function isLogin() {
    // 例如：检查 localStorage 中是否存在 token 或 userInfo
    const token = localStorage.getItem('token')
    return !!token
}

// 白名单：无需登录即可访问的页面
const whiteList = ['login', 'textPaper'] // 使用路由名称而不是路径

// 全局前置守卫
router.beforeEach((to, from, next) => {
    // 记录导航开始
    console.log(`🔄 导航开始: ${from.path || '初始页面'} -> ${to.path}`);

    const hasLogin = isLogin()

    // ✅ 改进：主要使用路由名称进行匹配，更适合哈希模式
    const isInWhiteList = whiteList.includes(to.name) || to.path === '/';

    if (isInWhiteList) {
        console.log(`✅ 白名单路由: ${to.path}`);
        next()
    } else {
        if (hasLogin) {
            console.log(`✅ 已登录用户导航: ${to.path}`);
            next()
        } else {
            console.warn(`⚠️ 未登录用户尝试访问: ${to.path}`);
            ElMessage.warning('没有访问权限，请先登录！')
            next('/login')
        }
    }
})

// // ✅ 添加导航后钩子，记录导航完成状态
// router.afterEach((to, from) => {
//     console.log(`✅ 导航完成: ${from.path || '初始页面'} -> ${to.path}`);
//     // 使用全局诊断函数记录
//     if (window.logNavigation) {
//         window.logNavigation(from.path || '初始页面', to.path, true);
//     }
// })

// // ✅ 添加导航错误处理
// router.onError((error) => {
//     console.error(`❌ 路由错误:`, error);

//     // 使用全局诊断函数记录
//     if (window.logNavigation) {
//         window.logNavigation('未知', '未知', false);
//     }

//     // 显示错误消息
//     ElMessage({
//         message: `导航失败: ${error.message || '未知错误'}`,
//         type: 'error',
//         duration: 5000
//     });
// })


export default router
