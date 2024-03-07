class Bus {
  // eslint-disable-next-line @typescript-eslint/ban-types
  list: { [key: string]: Array<Function> }
  constructor() {
    // 收集订阅信息,调度中心
    this.list = {}
  }

  // 订阅
  // eslint-disable-next-line @typescript-eslint/ban-types
  $on(name: string, fn: Function) {
    this.list[name] = this.list[name] || []
    this.list[name].push(fn)
  }

  // 发布
  $emit(name: string, data?: any) {
    if (this.list[name]) {
      // eslint-disable-next-line @typescript-eslint/ban-types
      this.list[name].forEach((fn: Function) => {
        fn(data)
      })
    }
  }

  // 取消订阅
  $off(name: string) {
    if (this.list[name]) {
      delete this.list[name]
    }
  }
}
export default new Bus()
