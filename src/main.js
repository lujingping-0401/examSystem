import { createApp } from 'vue'
import App from './App.vue'
import router from '@/router'
import '@/style/reset.scss'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElIcon from '@element-plus/icons-vue'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { createPinia } from "pinia"
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
pinia.use(piniaPluginPersistedstate)

Object.keys(ElIcon).forEach((key) => {
  app.component(key, ElIcon[key])
})

app.use(ElementPlus, { locale: zhCn })
app.use(ElementPlus)
app.use(router)
app.mount('#app')
