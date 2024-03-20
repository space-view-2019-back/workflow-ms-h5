import { useWorkFlowStore } from '@/store/modules/workFlow'
import { Directive } from 'vue'

interface HTMLElementPlus extends HTMLElement {
  disabled?: boolean
}
/**
 * 按钮防抖
 */
export const debounce: Directive = {
  mounted(el: HTMLElementPlus) {
    el.addEventListener('click', () => {
      if (!el.disabled) {
        // el.classList.add('is-disabled')
        el.disabled = true
        setTimeout(() => {
          el.disabled = false
          // el.classList.remove('is-disabled')
        }, 1000)
      }
    })
  },
}

/**
 * 流程图拖拽
 */
export const dragscroll: Directive = {
  mounted(el: HTMLElement) {
    el.onmousedown = function (ev: MouseEvent) {
      const workFlowStore = useWorkFlowStore()
      // 抽屉打开时，不启用拖拽
      if (workFlowStore.isDrawerOpen) return
      const disX = ev.clientX
      const disY = ev.clientY
      const originalScrollLeft = el.scrollLeft
      const originalScrollTop = el.scrollTop
      const originalScrollBehavior = el.style['scroll-behavior']
      const originalPointerEvents = el.style['pointer-events']
      // auto: 默认值，表示滚动框立即滚动到指定位置。
      el.style['scroll-behavior'] = 'auto'
      el.style['cursor'] = 'grabbing'
      // 鼠标移动事件是监听的整个document，这样可以使鼠标能够在元素外部移动的时候也能实现拖动
      document.onmousemove = function (ev) {
        ev.preventDefault()
        // 计算拖拽的偏移距离
        const distanceX = ev.clientX - disX
        const distanceY = ev.clientY - disY

        el.scrollTo(
          originalScrollLeft - distanceX,
          originalScrollTop - distanceY
        )
        // 由于我们的图片本身有点击效果，所以需要在鼠标拖动的时候将点击事件屏蔽掉
        // el.style['pointer-events'] = 'none';
        document.body.style['cursor'] = 'grabbing'
      }
      document.onmouseup = function () {
        document.onmousemove = null
        document.onmouseup = null
        el.style['scroll-behavior'] = originalScrollBehavior
        el.style['pointer-events'] = originalPointerEvents
        el.style['cursor'] = 'grab'
      }
    }
  },
}
