import Pagination from '@/components/Pagination/index.vue'
// 自定义指令
import * as directive from '@/directive'
import '@/permission'
import router from '@/router'
import { setupStore } from '@/store'
import '@/styles/index.scss'
// 引入TailwindCSS
import '@/styles/tailwind.css'
import ElementPlus from 'element-plus'
import 'element-plus/theme-chalk/index.css'
import ExcelJS from 'exceljs'
// 引入svg注册脚本
import 'virtual:svg-icons-register'
import { Directive, createApp } from 'vue'
//import 'element-plus/theme-chalk/dark/css-vars.css';
// 导入vxeTable
import VXETable from 'vxe-table'
import VXETablePluginExportXLSX from 'vxe-table-plugin-export-xlsx'
import 'vxe-table/lib/style.css'

import App from './App.vue'

const app = createApp(App)

Object.keys(directive).forEach((key) => {
  app.directive(key, (directive as { [key: string]: Directive })[key])
})

// 注入 ExcelJS 对象
VXETable.use(VXETablePluginExportXLSX, {
  ExcelJS,
})

// 全局挂载
setupStore(app)
app
  .component('Pagination', Pagination)
  .use(router)
  .use(ElementPlus)
  .use(VXETable)
  .mount('#app')
