module.exports = {
  extends: [
    'stylelint-config-standard-scss', // SCSS专用的标准配置
    'stylelint-config-recommended-scss', // 推荐的SCSS配置
    'stylelint-config-recommended-vue/scss', // Vue专用配置
    'stylelint-config-recess-order', // CSS进行排序
  ],
  // 指定不同文件对应的解析器
  overrides: [
    {
      files: ['**/*.{vue,html}'],
      customSyntax: 'postcss-html',
    },
    {
      files: ['*.scss', '**/*.scss'],
      customSyntax: 'postcss-scss',
      extends: ['stylelint-config-recommended-scss'],
    },
  ],
  // 自定义规则
  rules: {
    'no-empty-source': null, // 允许空的源文件
    'import-notation': 'string', // 指定导入CSS文件的方式("string"|"url")
    'selector-class-pattern': null, // 选择器类名命名规则
    'custom-property-pattern': null, // 自定义属性命名规则
    'keyframes-name-pattern': null, // 动画帧节点样式命名规则
    'no-descending-specificity': null, // 允许无降序特异性
    // 允许 global 、export 、deep伪类
    'selector-pseudo-class-no-unknown': [
      true,
      {
        ignorePseudoClasses: ['global', 'export', 'deep'],
      },
    ],
    // 允许未知属性
    'property-no-unknown': [
      true,
      {
        ignoreProperties: [],
      },
    ],
    // 允许未知规则
    'at-rule-no-unknown': [
      true,
      {
        // 设置允许@apply、@use、@include、@tailwind
        ignoreAtRules: ['apply', 'use', 'include', 'mixin', 'tailwind'],
      },
    ],
    'scss/at-rule-no-unknown': [
      true,
      {
        // 设置允许@mixin、@tailwind
        ignoreAtRules: ['mixin', 'tailwind'],
      },
    ],
  },
}
