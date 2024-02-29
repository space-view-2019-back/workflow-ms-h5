import {createApp, Directive} from 'vue';
import App from './App.vue';
import router from '@/router';
import {setupStore} from '@/store';

import ElementPlus from 'element-plus';

import Pagination from '@/components/Pagination/index.vue';
import '@/permission';

// 引入svg注册脚本
import 'virtual:svg-icons-register';

import '@/styles/index.scss';
import 'element-plus/theme-chalk/index.css';
//import 'element-plus/theme-chalk/dark/css-vars.css';

// 导入vxeTable
import VXETable from 'vxe-table';
import 'vxe-table/lib/style.css';

// 引入TailwindCSS
import "@/styles/tailwind.css";

const app = createApp(App);
// 自定义指令
import * as directive from '@/directive';

Object.keys(directive).forEach(key => {
  app.directive(key, (directive as { [key: string]: Directive })[key]);
});

// 全局挂载
setupStore(app);
app
  .component('Pagination', Pagination)
  .use(router)
  .use(ElementPlus)
  .use(VXETable)
  .mount('#app');
