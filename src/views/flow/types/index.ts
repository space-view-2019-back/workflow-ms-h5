export interface QueryParams {
  model: string;
  proGroup: string;
  processName: string;
}

export enum NodeTypeEnum {
  TECH = 'tech',
  QUALITY = 'quality',
  MILEPOST = 'milepost',
  BRANCH = 'branch'
}
