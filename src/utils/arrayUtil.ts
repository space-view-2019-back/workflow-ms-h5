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
  let attrList: any[] = [];
  if (!Array.isArray(arrs) || !arrs.length) return [];
  if (typeof childs !== 'string') return [];
  if (!Array.isArray(attrArr) || (Array.isArray(attrArr) && !attrArr.length)) {
    attrList = Object.keys(arrs[0]);
    attrList.splice(attrList.indexOf(childs), 1);
  } else {
    attrList = attrArr;
  }
  const list: any[] = [];
  const getObj = (arr: any[], parentId: string) => {
    arr.forEach(row => {
      const obj = {};
      attrList.forEach((item: any) => {
        obj[item] = row[item];
      });
      obj['parentId'] = parentId;
      list.push(obj);
      if (row[childs]) {
        getObj(row[childs], row.id);
      }
    });
    return list;
  };
  return getObj(arrs, '');
}

/**
 * 树形结构数据扁平化，并添加parentid
 * @param arr
 * @param parentId
 */
export function flatTree(arr: any[]) {
  const res: any[] = [];
  flatFn(arr, '');
  function flatFn(arr: any[], parentId = '') {
    arr.forEach(item => {
      item.parentId = parentId;
      res.push(item);
      item.children && item.children.length && flatFn(item.children, item.id);
      item.children = []; //如果扁平化后的数组需要显示父子层级，可以把这一项删除
    });
  }
  return res;
}
