import { getUserCascaderListApi } from '@/api/auth'
import { UserCascaderList } from '@/api/auth/types'
import { getSelectListApi } from '@/api/basic'
import { typeEnum } from '@/api/basic/types'
import { useUserStore } from '@/store/modules/user'
import { useWorkFlowStore } from '@/store/modules/workFlow'
import { traverseAndStoreUsersFromArray } from '@/utils/arrayUtil'

const workFlowStore = useWorkFlowStore()
const userStore = useUserStore()
// 获取可选列表
export function useOptions() {
  async function getOptions(type: typeEnum) {
    const { success, info } = await getSelectListApi(type)
    if (success) {
      switch (type) {
        case 'USER_GROUP_LIST':
          workFlowStore.setUserGroupList(info)
          break
        case 'POSITION_LIST':
          userStore.setUserPositionList(info)
          break
        case 'ROLE_LIST':
          workFlowStore.setRoleList(info)
          break
        case 'SYSTEM_LIST':
          workFlowStore.setSystemGroupList(info)
          break
        case 'NODE_DELAY_LIST':
          workFlowStore.setNodeDelayList(info)
          break
        default:
          break
      }
    }
  }
  /**
   * 遍历tree, 增加disabled
   */
  function traverseTree(tree: UserCascaderList[]) {
    for (let i = 0; i < tree.length; i++) {
      const node = tree[i]
      if (node?.children?.length > 0) {
        traverseTree(node.children)
      } else if (!node.techGroup) {
        node.disabled = true
      }
    }
  }

  // 获取所有用户
  async function getAllUser() {
    // 责任人列表
    const { success, info } = await getUserCascaderListApi()
    if (success) {
      traverseTree(info)
      const userIdInfoMaps = traverseAndStoreUsersFromArray(info)
      workFlowStore.setUserIdInfoMaps(Object.freeze(userIdInfoMaps))
      workFlowStore.setUserList(info)
      return info || []
    }
  }
  return { getOptions, getAllUser }
}
