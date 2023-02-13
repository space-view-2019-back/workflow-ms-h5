import { getSelectListApi } from '@/api/basic';
import { typeEnum } from '@/api/basic/types';
import { useWorkFlowStore } from '@/store/modules/workFlow';
import { getUserListApi } from '@/api/auth';
import { RoleEnum } from '../types';

const workFlowStore = useWorkFlowStore();
// 获取可选列表
export function useOptions() {
  async function getOptions(type: typeEnum) {
    const { success, info } = await getSelectListApi(type);
    if (success) {
      switch (type) {
        case 'USER_GROUP_LIST':
          workFlowStore.setUserGroupList(info);
          break;
        case 'STYLE_LIST':
          workFlowStore.setStyleList(info);
          break;
        case 'ROLE_LIST':
          workFlowStore.setRoleList(info);
          break;
        case 'NODE_DELAY_LIST':
          workFlowStore.setNodeDelayList(info);
          break;
        default:
          break;
      }
    }
  }

  // 获取所有用户
  async function getAllUser() {
    // 责任人列表
    let { success, info } = await getUserListApi({
      size: 1000,
      current: 1
    });
    if (success) {
      return info?.records;
    }
  }

  // 获取责任人列表
  async function getDutyUser() {
    const params = {
      size: 1000,
      current: 1
    };
    // 责任人列表
    let { success, info } = await getUserListApi({
      ...params,
      roleIds: [RoleEnum.NODE_DUTY]
    });
    if (success) {
      workFlowStore.setDutyUserList(info.records);
    }
  }

  // 获审核人列表
  async function getApproverList() {
    let { success, info } = await getUserListApi({
      size: 1000,
      current: 1,
      roleIds: [RoleEnum.SYS_MANAGE, RoleEnum.NODE_APPROVE]
    });
    if (success) {
      workFlowStore.setApproverList(info.records);
    }
  }
  return { getOptions, getAllUser, getDutyUser, getApproverList };
}
