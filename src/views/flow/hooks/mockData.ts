export const createDefaultConfig = () => {
  return {
    model: 'xh1',
    proGroup: 'dianqi',
    processName: '机械组分系统产品研制技术流程图',
    startTime: '2023-01-15 10:35:35',
    starDesc:
      '表示由本专业组设计师负责的工作项目，项目办产保助理参与并给予标准规范上的指导，对输出结果进行审查，形成产保审查记录。',
    squareDesc: '表示由项目办产保助理直接负责的产保工作项目。',
    triangleDesc:
      '表示跨专业组、跨部门的工作项目，原则上总体专业设计部内部的工作项目自行闭环，跨部门的工作项目由室 (中心) 专项调度，必要时由项目办计划助理协助。',
    defaultPerson: 'ljc'
  };
};

export const createFlowMainData = () => {
  return [
    {
      type: 'branch',
      id: '',
      fakeId: '7020648501948190720',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 2, hours: 2 },
      times: {
        estimatedEarliestStartTime: '2023-01-15 10:35:35',
        estimatedEarliestEndTime: '2023-01-17 12:35:35',
        estimatedLatestStartTime: '2023-01-15 10:35:35',
        estimatedLatestEndTime: '2023-01-17 12:35:35'
      },
      children: [
        {
          type: 'group',
          id: '',
          fakeId: '7020648501952385024',
          parentId: '7020648501948190720',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020648501948190721',
              parentId: '7020648501952385024',
              sort: 1,
              processName: '各分系统正式输入',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 2, hours: 2 },
              times: {
                estimatedEarliestStartTime: '2023-01-15 10:35:35',
                estimatedEarliestEndTime: '2023-01-17 12:35:35',
                estimatedLatestStartTime: '2023-01-15 10:35:35',
                estimatedLatestEndTime: '2023-01-17 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 2, hours: 2 },
          times: {
            estimatedEarliestStartTime: '2023-01-15 10:35:35',
            estimatedEarliestEndTime: '2023-01-17 12:35:35',
            estimatedLatestStartTime: '2023-01-15 10:35:35',
            estimatedLatestEndTime: '2023-01-17 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020648501952385026',
          parentId: '7020648501948190720',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020648501952385025',
              parentId: '7020648501952385026',
              sort: 1,
              processName: '项目办初步顶层输入',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-01-15 10:35:35',
                estimatedEarliestEndTime: '2023-01-17 10:35:35',
                estimatedLatestStartTime: '2023-01-15 10:35:35',
                estimatedLatestEndTime: '2023-01-17 10:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 2, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-01-15 10:35:35',
            estimatedEarliestEndTime: '2023-01-17 10:35:35',
            estimatedLatestStartTime: '2023-01-15 10:35:35',
            estimatedLatestEndTime: '2023-01-17 10:35:35'
          }
        }
      ]
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020648447749394432',
      parentId: '',
      sort: 1,
      processName: '初步构建三维建模',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 3, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-01-17 12:35:35',
        estimatedEarliestEndTime: '2023-01-20 12:35:35',
        estimatedLatestStartTime: '2023-01-17 12:35:35',
        estimatedLatestEndTime: '2023-01-20 12:35:35'
      },
      children: []
    },
    {
      type: 'branch',
      id: '',
      fakeId: '7020653626573983744',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 4, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-01-20 12:35:35',
        estimatedEarliestEndTime: '2023-01-24 12:35:35',
        estimatedLatestStartTime: '2023-01-20 12:35:35',
        estimatedLatestEndTime: '2023-01-24 12:35:35'
      },
      children: [
        {
          type: 'group',
          id: '',
          fakeId: '7020653626573983746',
          parentId: '7020653626573983744',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020653626573983745',
              parentId: '7020653626573983746',
              sort: 1,
              processName: '太阳电池板正面禁布区初稿',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-01-20 12:35:35',
                estimatedEarliestEndTime: '2023-01-22 12:35:35',
                estimatedLatestStartTime: '2023-01-20 12:35:35',
                estimatedLatestEndTime: '2023-01-22 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 2, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-01-20 12:35:35',
            estimatedEarliestEndTime: '2023-01-22 12:35:35',
            estimatedLatestStartTime: '2023-01-20 12:35:35',
            estimatedLatestEndTime: '2023-01-22 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020653626573983748',
          parentId: '7020653626573983744',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020653626573983747',
              parentId: '7020653626573983748',
              sort: 1,
              processName: '初步卫星包络、质量特性数据',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 4, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-01-20 12:35:35',
                estimatedEarliestEndTime: '2023-01-24 12:35:35',
                estimatedLatestStartTime: '2023-01-20 12:35:35',
                estimatedLatestEndTime: '2023-01-24 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 4, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-01-20 12:35:35',
            estimatedEarliestEndTime: '2023-01-24 12:35:35',
            estimatedLatestStartTime: '2023-01-20 12:35:35',
            estimatedLatestEndTime: '2023-01-24 12:35:35'
          }
        }
      ]
    },
    {
      type: 'branch',
      id: '',
      fakeId: '7020654157476401152',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 4, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-01-24 12:35:35',
        estimatedEarliestEndTime: '2023-01-28 12:35:35',
        estimatedLatestStartTime: '2023-01-24 12:35:35',
        estimatedLatestEndTime: '2023-01-28 12:35:35'
      },
      children: [
        {
          type: 'group',
          id: '',
          fakeId: '7020654157476401154',
          parentId: '7020654157476401152',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020654157476401153',
              parentId: '7020654157476401154',
              sort: 1,
              processName: '热管投产技术要求',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 4, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-01-24 12:35:35',
                estimatedEarliestEndTime: '2023-01-28 12:35:35',
                estimatedLatestStartTime: '2023-01-24 12:35:35',
                estimatedLatestEndTime: '2023-01-28 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 4, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-01-24 12:35:35',
            estimatedEarliestEndTime: '2023-01-28 12:35:35',
            estimatedLatestStartTime: '2023-01-24 12:35:35',
            estimatedLatestEndTime: '2023-01-28 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020654157476401156',
          parentId: '7020654157476401152',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020654157476401155',
              parentId: '7020654157476401156',
              sort: 1,
              processName: '跨室各分系统正式输入',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 1, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-01-24 12:35:35',
                estimatedEarliestEndTime: '2023-01-25 12:35:35',
                estimatedLatestStartTime: '2023-01-24 12:35:35',
                estimatedLatestEndTime: '2023-01-25 12:35:35'
              },
              children: []
            },
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020654478357434368',
              parentId: '7020654157476401156',
              sort: 1,
              processName: '接口数据单机械会签',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 1, hours: 1 },
              times: {
                estimatedEarliestStartTime: '2023-01-25 12:35:35',
                estimatedEarliestEndTime: '2023-01-26 13:35:35',
                estimatedLatestStartTime: '2023-01-25 12:35:35',
                estimatedLatestEndTime: '2023-01-26 13:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 2, hours: 1 },
          times: {
            estimatedEarliestStartTime: '2023-01-24 12:35:35',
            estimatedEarliestEndTime: '2023-01-26 13:35:35',
            estimatedLatestStartTime: '2023-01-24 12:35:35',
            estimatedLatestEndTime: '2023-01-26 13:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020654163281317889',
          parentId: '7020654157476401152',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020654163281317888',
              parentId: '7020654163281317889',
              sort: 1,
              processName: '项目办正式顶层输入',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 3, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-01-24 12:35:35',
                estimatedEarliestEndTime: '2023-01-27 12:35:35',
                estimatedLatestStartTime: '2023-01-24 12:35:35',
                estimatedLatestEndTime: '2023-01-27 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 3, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-01-24 12:35:35',
            estimatedEarliestEndTime: '2023-01-27 12:35:35',
            estimatedLatestStartTime: '2023-01-24 12:35:35',
            estimatedLatestEndTime: '2023-01-27 12:35:35'
          }
        }
      ]
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'milepost',
      id: '',
      fakeId: '7020654609853059072',
      parentId: '',
      sort: 1,
      processName: '启动生产基线建立工作',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 0, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-01-28 12:35:35',
        estimatedEarliestEndTime: '2023-01-28 12:35:35',
        estimatedLatestStartTime: '2023-01-28 12:35:35',
        estimatedLatestEndTime: '2023-01-28 12:35:35'
      },
      children: []
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020654798395412480',
      parentId: '',
      sort: 1,
      processName: '构建设计三维建模',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 6, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-01-28 12:35:35',
        estimatedEarliestEndTime: '2023-02-03 12:35:35',
        estimatedLatestStartTime: '2023-01-28 12:35:35',
        estimatedLatestEndTime: '2023-02-03 12:35:35'
      },
      children: []
    },
    {
      type: 'branch',
      id: '',
      fakeId: '7020654903928295424',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 9, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-02-03 12:35:35',
        estimatedEarliestEndTime: '2023-02-12 12:35:35',
        estimatedLatestStartTime: '2023-02-03 12:35:35',
        estimatedLatestEndTime: '2023-02-12 12:35:35'
      },
      children: [
        {
          type: 'group',
          id: '',
          fakeId: '7020654903928295426',
          parentId: '7020654903928295424',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020654903928295425',
              parentId: '7020654903928295426',
              sort: 1,
              processName: '太阳电池阵构建',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 6, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-02-03 12:35:35',
                estimatedEarliestEndTime: '2023-02-09 12:35:35',
                estimatedLatestStartTime: '2023-02-03 12:35:35',
                estimatedLatestEndTime: '2023-02-09 12:35:35'
              },
              children: []
            },
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020655134023618560',
              parentId: '7020654903928295426',
              sort: 1,
              processName: '太阳电池阵IDS 1&& 2',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 3, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-02-09 12:35:35',
                estimatedEarliestEndTime: '2023-02-12 12:35:35',
                estimatedLatestStartTime: '2023-02-09 12:35:35',
                estimatedLatestEndTime: '2023-02-12 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 9, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-02-03 12:35:35',
            estimatedEarliestEndTime: '2023-02-12 12:35:35',
            estimatedLatestStartTime: '2023-02-03 12:35:35',
            estimatedLatestEndTime: '2023-02-12 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020654903928295428',
          parentId: '7020654903928295424',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020654903928295427',
              parentId: '7020654903928295428',
              sort: 1,
              processName: '管路布局结果',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 6, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-02-03 12:35:35',
                estimatedEarliestEndTime: '2023-02-09 12:35:35',
                estimatedLatestStartTime: '2023-02-03 12:35:35',
                estimatedLatestEndTime: '2023-02-09 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 6, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-02-03 12:35:35',
            estimatedEarliestEndTime: '2023-02-09 12:35:35',
            estimatedLatestStartTime: '2023-02-03 12:35:35',
            estimatedLatestEndTime: '2023-02-09 12:35:35'
          }
        }
      ]
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'quality',
      id: '',
      fakeId: '7020655265510854656',
      parentId: '',
      sort: 1,
      processName: '构建及总装设置工艺审查',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 1, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-02-12 12:35:35',
        estimatedEarliestEndTime: '2023-02-13 12:35:35',
        estimatedLatestStartTime: '2023-02-12 12:35:35',
        estimatedLatestEndTime: '2023-02-13 12:35:35'
      },
      children: []
    },
    {
      type: 'branch',
      id: '',
      fakeId: '7020655385673469952',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 3, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-02-13 12:35:35',
        estimatedEarliestEndTime: '2023-02-16 12:35:35',
        estimatedLatestStartTime: '2023-02-13 12:35:35',
        estimatedLatestEndTime: '2023-02-16 12:35:35'
      },
      children: [
        {
          type: 'group',
          id: '',
          fakeId: '7020655385673469954',
          parentId: '7020655385673469952',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020655385673469953',
              parentId: '7020655385673469954',
              sort: 1,
              processName: '卫星对分离机构技术要求',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 3, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-02-13 12:35:35',
                estimatedEarliestEndTime: '2023-02-16 12:35:35',
                estimatedLatestStartTime: '2023-02-13 12:35:35',
                estimatedLatestEndTime: '2023-02-16 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 3, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-02-13 12:35:35',
            estimatedEarliestEndTime: '2023-02-16 12:35:35',
            estimatedLatestStartTime: '2023-02-13 12:35:35',
            estimatedLatestEndTime: '2023-02-16 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020655385673469956',
          parentId: '7020655385673469952',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020655385673469955',
              parentId: '7020655385673469956',
              sort: 1,
              processName: '卫星对运载技术要求',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-02-13 12:35:35',
                estimatedEarliestEndTime: '2023-02-15 12:35:35',
                estimatedLatestStartTime: '2023-02-13 12:35:35',
                estimatedLatestEndTime: '2023-02-15 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 2, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-02-13 12:35:35',
            estimatedEarliestEndTime: '2023-02-15 12:35:35',
            estimatedLatestStartTime: '2023-02-13 12:35:35',
            estimatedLatestEndTime: '2023-02-15 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020655390274621441',
          parentId: '7020655385673469952',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020655390274621440',
              parentId: '7020655390274621441',
              sort: 1,
              processName: '初步力学分析建模',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 1, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-02-13 12:35:35',
                estimatedEarliestEndTime: '2023-02-14 12:35:35',
                estimatedLatestStartTime: '2023-02-13 12:35:35',
                estimatedLatestEndTime: '2023-02-14 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 1, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-02-13 12:35:35',
            estimatedEarliestEndTime: '2023-02-14 12:35:35',
            estimatedLatestStartTime: '2023-02-13 12:35:35',
            estimatedLatestEndTime: '2023-02-14 12:35:35'
          }
        }
      ]
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020655623029133312',
      parentId: '',
      sort: 1,
      processName: '构建设计三维建模',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 2, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-02-16 12:35:35',
        estimatedEarliestEndTime: '2023-02-18 12:35:35',
        estimatedLatestStartTime: '2023-02-16 12:35:35',
        estimatedLatestEndTime: '2023-02-18 12:35:35'
      },
      children: []
    },
    {
      type: 'branch',
      id: '',
      fakeId: '7020655711147266048',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 12, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-02-18 12:35:35',
        estimatedEarliestEndTime: '2023-03-02 12:35:35',
        estimatedLatestStartTime: '2023-02-18 12:35:35',
        estimatedLatestEndTime: '2023-03-02 12:35:35'
      },
      children: [
        {
          type: 'group',
          id: '',
          fakeId: '7020655711147266050',
          parentId: '7020655711147266048',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020655711147266049',
              parentId: '7020655711147266050',
              sort: 1,
              processName: '部分设备对总装技术要求or装配技术要求',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-02-18 12:35:35',
                estimatedEarliestEndTime: '2023-02-20 12:35:35',
                estimatedLatestStartTime: '2023-02-18 12:35:35',
                estimatedLatestEndTime: '2023-02-20 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 2, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-02-18 12:35:35',
            estimatedEarliestEndTime: '2023-02-20 12:35:35',
            estimatedLatestStartTime: '2023-02-18 12:35:35',
            estimatedLatestEndTime: '2023-02-20 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020655711147266052',
          parentId: '7020655711147266048',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020655711147266051',
              parentId: '7020655711147266052',
              sort: 1,
              processName: '载荷电缆连接关系',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 3, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-02-18 12:35:35',
                estimatedEarliestEndTime: '2023-02-21 12:35:35',
                estimatedLatestStartTime: '2023-02-18 12:35:35',
                estimatedLatestEndTime: '2023-02-21 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 3, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-02-18 12:35:35',
            estimatedEarliestEndTime: '2023-02-21 12:35:35',
            estimatedLatestStartTime: '2023-02-18 12:35:35',
            estimatedLatestEndTime: '2023-02-21 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020655716251734017',
          parentId: '7020655711147266048',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020655716251734016',
              parentId: '7020655716251734017',
              sort: 1,
              processName: '高频电缆连接关系',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 0, hours: 4 },
              times: {
                estimatedEarliestStartTime: '2023-02-18 12:35:35',
                estimatedEarliestEndTime: '2023-02-18 16:35:35',
                estimatedLatestStartTime: '2023-02-18 12:35:35',
                estimatedLatestEndTime: '2023-02-18 16:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 0, hours: 4 },
          times: {
            estimatedEarliestStartTime: '2023-02-18 12:35:35',
            estimatedEarliestEndTime: '2023-02-18 16:35:35',
            estimatedLatestStartTime: '2023-02-18 12:35:35',
            estimatedLatestEndTime: '2023-02-18 16:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020655718390829057',
          parentId: '7020655711147266048',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020655718390829056',
              parentId: '7020655718390829057',
              sort: 1,
              processName: '低频电缆网接点表',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 4, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-02-18 12:35:35',
                estimatedEarliestEndTime: '2023-02-22 12:35:35',
                estimatedLatestStartTime: '2023-02-18 12:35:35',
                estimatedLatestEndTime: '2023-02-22 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 4, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-02-18 12:35:35',
            estimatedEarliestEndTime: '2023-02-22 12:35:35',
            estimatedLatestStartTime: '2023-02-18 12:35:35',
            estimatedLatestEndTime: '2023-02-22 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020655720815136768',
          parentId: '7020655711147266048',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020655720810942464',
              parentId: '7020655720815136768',
              sort: 1,
              processName: '低频电缆点连接器',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 10, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-02-18 12:35:35',
                estimatedEarliestEndTime: '2023-02-28 12:35:35',
                estimatedLatestStartTime: '2023-02-18 12:35:35',
                estimatedLatestEndTime: '2023-02-28 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 10, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-02-18 12:35:35',
            estimatedEarliestEndTime: '2023-02-28 12:35:35',
            estimatedLatestStartTime: '2023-02-18 12:35:35',
            estimatedLatestEndTime: '2023-02-28 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020655749227352065',
          parentId: '7020655711147266048',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020655749227352064',
              parentId: '7020655749227352065',
              sort: 1,
              processName: '卫星热控对总装技术要求',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 12, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-02-18 12:35:35',
                estimatedEarliestEndTime: '2023-03-02 12:35:35',
                estimatedLatestStartTime: '2023-02-18 12:35:35',
                estimatedLatestEndTime: '2023-03-02 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 12, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-02-18 12:35:35',
            estimatedEarliestEndTime: '2023-03-02 12:35:35',
            estimatedLatestStartTime: '2023-02-18 12:35:35',
            estimatedLatestEndTime: '2023-03-02 12:35:35'
          }
        }
      ]
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020656376397434880',
      parentId: '',
      sort: 1,
      processName: '总装设计三维建模',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 3, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-03-02 12:35:35',
        estimatedEarliestEndTime: '2023-03-05 12:35:35',
        estimatedLatestStartTime: '2023-03-02 12:35:35',
        estimatedLatestEndTime: '2023-03-05 12:35:35'
      },
      children: []
    },
    {
      type: 'branch',
      id: '',
      fakeId: '7020656434647928832',
      parentId: '',
      sort: 1,
      estimatedDuration: { days: 3, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-03-05 12:35:35',
        estimatedEarliestEndTime: '2023-03-08 12:35:35',
        estimatedLatestStartTime: '2023-03-05 12:35:35',
        estimatedLatestEndTime: '2023-03-08 12:35:35'
      },
      children: [
        {
          type: 'group',
          id: '',
          fakeId: '7020656434647928834',
          parentId: '7020656434647928832',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020656434647928833',
              parentId: '7020656434647928834',
              sort: 1,
              processName: '工装设计',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-03-05 12:35:35',
                estimatedEarliestEndTime: '2023-03-07 12:35:35',
                estimatedLatestStartTime: '2023-03-05 12:35:35',
                estimatedLatestEndTime: '2023-03-07 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 2, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-03-05 12:35:35',
            estimatedEarliestEndTime: '2023-03-07 12:35:35',
            estimatedLatestStartTime: '2023-03-05 12:35:35',
            estimatedLatestEndTime: '2023-03-07 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020656434647928836',
          parentId: '7020656434647928832',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020656434647928835',
              parentId: '7020656434647928836',
              sort: 1,
              processName: '卫星高频电缆分支长度',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 1, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-03-05 12:35:35',
                estimatedEarliestEndTime: '2023-03-06 12:35:35',
                estimatedLatestStartTime: '2023-03-05 12:35:35',
                estimatedLatestEndTime: '2023-03-06 12:35:35'
              },
              children: []
            },
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020656743612944384',
              parentId: '7020656434647928836',
              sort: 1,
              processName: '高频、射频电缆制作',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-03-06 12:35:35',
                estimatedEarliestEndTime: '2023-03-08 12:35:35',
                estimatedLatestStartTime: '2023-03-06 12:35:35',
                estimatedLatestEndTime: '2023-03-08 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 3, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-03-05 12:35:35',
            estimatedEarliestEndTime: '2023-03-08 12:35:35',
            estimatedLatestStartTime: '2023-03-05 12:35:35',
            estimatedLatestEndTime: '2023-03-08 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020656445788000257',
          parentId: '7020656434647928832',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020656445788000256',
              parentId: '7020656445788000257',
              sort: 1,
              processName: '卫星低频电缆分支长度',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 1, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-03-05 12:35:35',
                estimatedEarliestEndTime: '2023-03-06 12:35:35',
                estimatedLatestStartTime: '2023-03-05 12:35:35',
                estimatedLatestEndTime: '2023-03-06 12:35:35'
              },
              children: []
            },
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020656853608566784',
              parentId: '7020656445788000257',
              sort: 1,
              processName: '低频电缆制作',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 2, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-03-06 12:35:35',
                estimatedEarliestEndTime: '2023-03-08 12:35:35',
                estimatedLatestStartTime: '2023-03-06 12:35:35',
                estimatedLatestEndTime: '2023-03-08 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 3, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-03-05 12:35:35',
            estimatedEarliestEndTime: '2023-03-08 12:35:35',
            estimatedLatestStartTime: '2023-03-05 12:35:35',
            estimatedLatestEndTime: '2023-03-08 12:35:35'
          }
        },
        {
          type: 'group',
          id: '',
          fakeId: '7020656447805460481',
          parentId: '7020656434647928832',
          sort: 1,
          children: [
            {
              type: 'card',
              status: 'not-started',
              subType: 'tech',
              id: '',
              fakeId: '7020656447805460480',
              parentId: '7020656447805460481',
              sort: 1,
              processName: '卫星构建布局报告',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 1, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-03-05 12:35:35',
                estimatedEarliestEndTime: '2023-03-06 12:35:35',
                estimatedLatestStartTime: '2023-03-05 12:35:35',
                estimatedLatestEndTime: '2023-03-06 12:35:35'
              },
              children: []
            },
            {
              type: 'card',
              status: 'not-started',
              subType: 'quality',
              id: '',
              fakeId: '7020656949603602432',
              parentId: '7020656447805460481',
              sort: 1,
              processName: '卫星构建布局',
              dutyUser: { id: '', name: '', proGroup: '' },
              approver: { id: '', name: '', proGroup: '' },
              estimatedDuration: { days: 1, hours: 0 },
              times: {
                estimatedEarliestStartTime: '2023-03-06 12:35:35',
                estimatedEarliestEndTime: '2023-03-07 12:35:35',
                estimatedLatestStartTime: '2023-03-06 12:35:35',
                estimatedLatestEndTime: '2023-03-07 12:35:35'
              },
              children: []
            }
          ],
          estimatedDuration: { days: 2, hours: 0 },
          times: {
            estimatedEarliestStartTime: '2023-03-05 12:35:35',
            estimatedEarliestEndTime: '2023-03-07 12:35:35',
            estimatedLatestStartTime: '2023-03-05 12:35:35',
            estimatedLatestEndTime: '2023-03-07 12:35:35'
          }
        }
      ]
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020657069296455680',
      parentId: '',
      sort: 1,
      processName: '卫星热控对结构技术要求',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 3, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-03-08 12:35:35',
        estimatedEarliestEndTime: '2023-03-11 12:35:35',
        estimatedLatestStartTime: '2023-03-08 12:35:35',
        estimatedLatestEndTime: '2023-03-11 12:35:35'
      },
      children: []
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020657136203993088',
      parentId: '',
      sort: 1,
      processName: '结构设计详细建模',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 4, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-03-11 12:35:35',
        estimatedEarliestEndTime: '2023-03-15 12:35:35',
        estimatedLatestStartTime: '2023-03-11 12:35:35',
        estimatedLatestEndTime: '2023-03-15 12:35:35'
      },
      children: []
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020657194957803520',
      parentId: '',
      sort: 1,
      processName: '力学分析详细建模',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 4, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-03-15 12:35:35',
        estimatedEarliestEndTime: '2023-03-19 12:35:35',
        estimatedLatestStartTime: '2023-03-15 12:35:35',
        estimatedLatestEndTime: '2023-03-19 12:35:35'
      },
      children: []
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020657254886019072',
      parentId: '',
      sort: 1,
      processName: '结构设计详细建模',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 2, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-03-19 12:35:35',
        estimatedEarliestEndTime: '2023-03-21 12:35:35',
        estimatedLatestStartTime: '2023-03-19 12:35:35',
        estimatedLatestEndTime: '2023-03-21 12:35:35'
      },
      children: []
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'milepost',
      id: '',
      fakeId: '7020657307969130496',
      parentId: '',
      sort: 1,
      processName: '产品生产基线建立',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 0, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-03-21 12:35:35',
        estimatedEarliestEndTime: '2023-03-21 12:35:35',
        estimatedLatestStartTime: '2023-03-21 12:35:35',
        estimatedLatestEndTime: '2023-03-21 12:35:35'
      },
      children: []
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020657382157979648',
      parentId: '',
      sort: 1,
      processName: '结构投产',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 3, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-03-21 12:35:35',
        estimatedEarliestEndTime: '2023-03-24 12:35:35',
        estimatedLatestStartTime: '2023-03-21 12:35:35',
        estimatedLatestEndTime: '2023-03-24 12:35:35'
      },
      children: []
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020657420208705536',
      parentId: '',
      sort: 1,
      processName: '设备验收测试',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 7, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-03-24 12:35:35',
        estimatedEarliestEndTime: '2023-03-31 12:35:35',
        estimatedLatestStartTime: '2023-03-24 12:35:35',
        estimatedLatestEndTime: '2023-03-31 12:35:35'
      },
      children: []
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020657471618289664',
      parentId: '',
      sort: 1,
      processName: '设备研制与质量总结',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 8, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-03-31 12:35:35',
        estimatedEarliestEndTime: '2023-04-08 12:35:35',
        estimatedLatestStartTime: '2023-03-31 12:35:35',
        estimatedLatestEndTime: '2023-04-08 12:35:35'
      },
      children: []
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'quality',
      id: '',
      fakeId: '7020657598751838208',
      parentId: '',
      sort: 1,
      processName: '正样产品验收交付',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 0, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-04-08 12:35:35',
        estimatedEarliestEndTime: '2023-04-08 12:35:35',
        estimatedLatestStartTime: '2023-04-08 12:35:35',
        estimatedLatestEndTime: '2023-04-08 12:35:35'
      },
      children: []
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020657699528380416',
      parentId: '',
      sort: 1,
      processName: '参加整星总装、质测、精测、力学试验',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 2, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-04-08 12:35:35',
        estimatedEarliestEndTime: '2023-04-10 12:35:35',
        estimatedLatestStartTime: '2023-04-08 12:35:35',
        estimatedLatestEndTime: '2023-04-10 12:35:35'
      },
      children: []
    },
    {
      type: 'card',
      status: 'not-started',
      subType: 'tech',
      id: '',
      fakeId: '7020657844269617152',
      parentId: '',
      sort: 1,
      processName: '发射场工作',
      dutyUser: { id: '', name: '', proGroup: '' },
      approver: { id: '', name: '', proGroup: '' },
      estimatedDuration: { days: 3, hours: 0 },
      times: {
        estimatedEarliestStartTime: '2023-04-10 12:35:35',
        estimatedEarliestEndTime: '2023-04-13 12:35:35',
        estimatedLatestStartTime: '2023-04-10 12:35:35',
        estimatedLatestEndTime: '2023-04-13 12:35:35'
      },
      children: []
    }
  ];
};
