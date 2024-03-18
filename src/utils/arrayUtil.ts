import { UserCascaderList } from '@/api/auth/types'
import { CascaderOption } from 'element-plus'

/**
 * 树形结构数据扁平化，并添加parentid
 * @param {Array} arrs 树形数据
 * @param {string} childs 树形数据子数据的属性名,常用'children'
 * @param {Array} attrArr 需要提取的公共属性数组(默认是除了childs的全部属性)
 * @returns
 */
export function extractTree(
  arrs: any[],
  childs = 'children',
  attrArr: Array<any> = []
) {
  let attrList: any[] = []
  if (!Array.isArray(arrs) || !arrs.length) return []
  if (typeof childs !== 'string') return []
  if (!Array.isArray(attrArr) || (Array.isArray(attrArr) && !attrArr.length)) {
    attrList = Object.keys(arrs[0])
    attrList.splice(attrList.indexOf(childs), 1)
  } else {
    attrList = attrArr
  }
  const list: any[] = []
  const getObj = (arr: any[], parentId: string) => {
    arr.forEach((row) => {
      const obj = {}
      attrList.forEach((item: any) => {
        obj[item] = row[item]
      })
      obj['parentId'] = parentId
      list.push(obj)
      if (row[childs]) {
        getObj(row[childs], row.id)
      }
    })
    return list
  }
  return getObj(arrs, '')
}

/**
 * 树形结构数据扁平化，并添加parentid
 * @param arr
 * @param parentId
 */
export function flatTree(arr: any[]) {
  const res: any[] = []
  flatFn(arr, '')
  function flatFn(arr: any[], parentId = '') {
    arr.forEach((item) => {
      item.parentId = parentId
      res.push(item)
      item.children && item.children.length && flatFn(item.children, item.id)
      item.children = [] //如果扁平化后的数组需要显示父子层级，可以把这一项删除
    })
  }
  return res
}

/**
 * 传入级联option, 和子节点value，返回级联value[],
 * 用于级联回显效率较低，适合级联数据较少时
 */
type Props = {
  value: string
  children: string
}
export function findParents(
  options: CascaderOption[],
  childValue: number | string,
  props?: Props
) {
  const path: Array<string | number> = [] // 用来保存父节点路径

  function search(options: CascaderOption[], value: string | number) {
    for (const option of options) {
      // 将当前节点的值加入到路径中
      path.push(option[props?.value || 'value'] as string | number)

      // 检查当前节点是否为目标子节点
      if (option[props?.value || 'value'] === value) {
        return true
      }

      // 如果当前节点有子节点，递归搜索子节点
      if (
        option[props?.children || 'children'] &&
        search(option[props?.children || 'children'] as CascaderOption[], value)
      ) {
        return true
      }

      // 如果当前节点不是目标子节点且没有找到子节点，从路径中移除
      path.pop()
    }
    // 如果搜索整个options都没有找到目标子节点
    return false
  }

  // 在options中开始搜索子节点value
  search(options, childValue)

  // 返回包含所有父节点和子节点value的数组
  return path
}

/**
 * 根据级联列表，返回Record<value, 叶子节点> 其中叶子节点增加parentIds
 * 用于级联回显，效率高
 */
type UserMap = Record<
  string,
  {
    label: string
    value: string
    techGroup: string
    ids: string[]
  }
>
export function traverseAndStoreUsersFromArray(
  departmentArray: UserCascaderList[]
) {
  const result: UserMap = {} // 存储最终结果的对象

  function traverse(data: UserCascaderList, parentIds: string[] = []) {
    // 判断当前节点是否为用户节点（叶子节点）
    if (!data.children || data.children.length === 0) {
      // 存储用户信息及其ID路径
      result[data.value!] = {
        label: data.label,
        value: data.value,
        techGroup: data.techGroup!,
        ids: [...parentIds, data.value],
      }
    } else {
      // 遍历部门节点的子节点
      data.children.forEach((child: UserCascaderList) => {
        traverse(child, [...parentIds, data.value as string])
      })
    }
  }

  // 遍历顶级节点数组
  departmentArray.forEach((topNode) => {
    traverse(topNode)
  })

  return result
}
