/**
 * ESLint 配置文件 (.eslintrc.cjs)
 */
module.exports = {
  // 配置当前文件为项目的根配置文件
  root: true,
  // 环境配置，指定哪些环境下的全局变量是有效的
  env: {
    browser: true, // 启用浏览器环境的全局变量，例如windwos、document
    es2021: true, // 启用 ECMAScript 2021 版本的全局变量
    node: true, // 启用 Node.js 环境的全局变量，例如require、module
  },
  // 扩展已有配置
  extends: [
    'plugin:vue/vue3-recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:prettier/recommended',
  ],
  // 使用 Vue.js 解析器
  parser: 'vue-eslint-parser',
  // 解析器选项，包括最新的 ECMAScript 版本、TypeScript 解析器、模块化导入等
  parserOptions: {
    tsconfigRootDir: __dirname,
    project: './tsconfig.json',
    ecmaVersion: 'latest', // 使用最新的 ECMAScript 版本
    parser: '@typescript-eslint/parser', // 使用 TypeScript 解析器
    sourceType: 'module', // 使用模块化导入
    ecmaFeatures: {
      tsx: true, // 启用 TSX 语法支持
      jsx: true, // 启用 JSX 语法支持
    },
    extraFileExtensions: ['.vue'],
  },
  // 声明全局变量，Vue.js 3 中引入了几个全局编译宏，如果不声明为全局变量，可能会被 ESLint 误报为未定义错误
  globals: {
    defineProps: 'readonly',
    defineEmits: 'readonly',
    defineExpose: 'readonly',
    withDefault: 'readonly',
  },
  // 使用的插件，包括 Vue.js 插件和 TypeScript 插件
  plugins: ['vue', '@typescript-eslint'],
  // 配置解析器的设置，包括别名路径的解析和文件扩展名
  settings: {
    'import/resolver': {
      alias: {
        map: [
          ['@', './src'], // 定义别名路径映射，将 '@' 映射到 './src'
        ],
      },
    },
    'import/extensions': ['.js', '.jsx', '.ts', '.tsx', '.mjs'], // 支持的文件扩展名
    'import/order': [
      'error',
      {
        // 对导入模块进行分组
        groups: [
          'builtin',
          'external',
          ['internal', 'parent', 'sibling', 'index', 'object', 'type'],
          'unknown',
        ],
        // 通过路径自定义分组
        pathGroups: [
          {
            // pattern：当前组中模块的最短路径匹配
            pattern: '@app/**', // 在规定的组中选其一，index、sibling、parent、internal、external、builtin、object、type、unknown
            group: 'external',
            // 定义组的位置，after、before
            position: 'after',
          },
        ],
        pathGroupsExcludedImportTypes: ['builtin'],
        // newlines-between 不同组之间是否进行换行
        'newlines-between': 'always',
        // alphabetize 根据字母顺序对每个组内的顺序进行排序
        alphabetize: {
          order: 'asc',
          caseInsensitive: true,
        },
      },
    ],
  },
  // 自定义规则，包括禁用特定的 ESLint 规则
  rules: {
    'vue/require-default-prop': 'off',
    'vue/multi-word-component-names': 'off',
    'vue/attributes-order': 'off',
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/no-unused-vars': 'off',
  },
  // 添加 overrides 配置以特别处理 JavaScript 文件
  overrides: [
    {
      files: ['**/*.html'], // 匹配所有 .html 文件
      processor: 'vue/.vue',
    },
  ],
}
