/**
 * 基础返回信息
 */
export interface BasicModel<T> {
  success: boolean;
  info: T;
  msg?: string;
  code?: string;
}

/**
 * 登录用户信息
 */
export interface UserInfo {
  createTime: string;
  id: string;
  mobile: string;
  nickname: string;
  onLine: boolean;
  password: string;
  role: string;
  status: number;
  techGroup: string;
  username: string;
}

/**
 * 用户列表
 */
export interface UserList {
  countId: string;
  current: number;
  hitCount: boolean;
  maxLimit: number;
  optimizeCountSql: boolean;
  orders: [];
  pages: number;
  records: [];
  searchCount: boolean;
  size: number;
  total: number;
}

/**
 * 用户查询参数
 */
export interface UserQuery extends PageQuery {
  keywords: string;
  status: number;
  deptId: number;
}

/**
 * 添加/编辑用户
 */
export interface saveOrUpdateQuery {
  group: string;
  mobile: string;
  nickname: string;
  role: string;
  username: string;
}

/**
 * 修改用户状态
 */

export interface changeUserStatusQuery {
  status: number;
  userId: string;
}

/**
 * 用户分页列表项声明
 */
export interface UserType {
  id: string;
  username: string;
  nickname: string;
  mobile: string;
  gender: number;
  avatar: string;
  email: string;
  status: number;
  deptName: string;
  roleNames: string;
  createTime: string;
}

/**
 * 用户分页项类型声明
 */
export type UserPageResult = PageResult<UserType[]>;

/**
 * 用户表单类型声明
 */
export interface UserForm {
  id: number | undefined;
  deptId: number;
  username: string;
  nickname: string;
  password: string;
  mobile: string;
  email: string;
  gender: number;
  status: number;
  remark: string;
  roleIds: number[];
}

/**
 * 用户导入表单类型声明
 */
export interface UserImportData {
  deptId: number;
  roleIds: number[];
}
