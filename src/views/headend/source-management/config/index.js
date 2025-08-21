// 导入全局i18n实例
import i18n from '@/locales';
export const originOptions = [
  {
    value: 1,
    label: 'Self-build',
  },
  {
    value: 2,
    label: 'Trade Center',
  },
];

export const sourceVisibleStatusOptions = [
  {
    value: 1,
    label: 'Online',
  },
  {
    value: 0,
    label: 'Offline',
  },
];

export const resolutionTypeTextOptions = [
  {
    value: 'UHD',
    label: 'UHD',
  },
  {
    value: 'HD',
    label: 'HD',
  },
  {
    value: 'MHD',
    label: 'MHD',
  },
  {
    value: 'SD',
    label: 'SD',
  },
];

export const ConnectiveStatusOptions = [
  {
    value: 0,
    label: 'Normal',
  },
  {
    value: 1,
    label: 'Error',
  },
  {
    value: 2,
    label: 'N/A',
  },
];

export const sourceStatusOptions = [
  {
    value: 0,
    label: 'Offline',
  },
  {
    value: 1,
    label: 'Online',
  },
  {
    value: 2,
    label: 'Processing',
  },
  {
    value: 3,
    label: 'Error',
  },
];

export const sourceTypeOptions = [
  {
    value: 1,
    label: i18n.global.t('composedSource'),
    disabled: false,
  },
  {
    value: 3,
    label: i18n.global.t('linearSource'),
    disabled: true,
  },
];

export const sourceTypeConfig = {
  composed: 1,
  linear: 3,
};

export const sourceOperations = [
  {
    command: 2,
    label: (status, type) => {
      return i18n.global.t('edit');
    },
    disable: (status, type) => {
      // online状态的source不可编辑
      if ([1].includes(status)) {
        return true;
      }
      return false;
    },
    tooltip: 'Please offline the source before edit it',
  },
  {
    command: 1,
    label: (status, type) => {
      if (status == 1) {
        return 'Offline';
      } else {
        return 'Online';
      }
    },
    disable: (status, type) => {
      return false;
    },
    tooltip: 'Please offline the source before edit it',
  },

  {
    command: 3,
    label: (status, type) => {
      return i18n.global.t('delete');
    },
    disable: (status, type) => {
      // online状态的source不可删除
      if ([1].includes(status)) {
        return true;
      }
    },
    tooltip: 'Click "Offline" first to enable deletion',
  },
];

export const multiOperations = [
  {
    command: 1,
    label: i18n.global.t('setonline'),
  },
  {
    command: 2,
    label: i18n.global.t('setoffline'),
  },
  // {
  //   command: 3,
  //   label: i18n.t('delete'),
  // },
  {
    command: 4,
    label: i18n.global.t('SwitchDefaultStream'),
  },
];

export const streamModeOptions = [
  // {
  //   label: 0,
  //   name: i18n.t('pullMode'),
  // },
  {
    label: 1,
    name: i18n.global.t('pullMode'),
  },
  {
    label: 2,
    name: i18n.global.t('pushMode'),
  },
];

export const streamOperations = [
  {
    command: 1,
    label: i18n.global.t('setAsPrimary'),
    disable: item => {
      const { isPrimary } = item;
      return !!isPrimary;
      // if (isPrimary) {
      //   return true;
      // }
    },
    vif: () => true,
  },
  {
    command: 2,
    label: i18n.global.t('setAsActive'),
    disable: item => {
      const { inUseStatus } = item;
      return Number(inUseStatus) === 1;
      // if (Number(inUseStatus) === 1) {
      //   return true;
      // }
    },
    vif: () => true,
  },
  // {
  //   command: 3,
  //   label: i18n.t('edit'),
  //   vif: () => true,
  // },
  {
    command: 4,
    label: i18n.global.t('delete'),
    disable: (_i, count) => count === 1,
    vif: ({ count }) => count > 1,
  },
];

export const streamTypeOptions = [
  {
    value: 0,
    label: i18n.global.t('video'),
  },
  {
    value: 1,
    label: i18n.global.t('audio'),
  },
];

export const sourceMultiOperationNotice = info => {
  return new Map([
    [
      1,
      {
        title: i18n.global.t('notice'),
        content: i18n.global.t('batchOnlineSource', { count: info?.count }),
      },
    ],
    [
      2,
      {
        title: i18n.global.t('notice'),
        content: i18n.global.t('batchOfflineSource', { count: info?.count }),
      },
    ],
    [
      3,
      {
        title: i18n.global.t('notice'),
        content: i18n.global.t('batchDeleteSource'),
      },
    ],
    [
      4,
      {
        title: i18n.global.t('notice'),
        content: i18n.global.t('batchSwitchDefaultStream', { count: info?.count }),
      },
    ],
  ]);
};

export const FAKE_HOST = 'https://127.0.0.1';

// 播放器基本控件列表
export const videoControlBar = [
  {
    // 播放暂停按钮
    name: 'playToggle',
  },
  {
    // 进度条
    name: 'progressControl',
  },
 
  {
    name: 'volumePanel',
  },
  {
    name: 'currentTimeDisplay',
  },
  {
    name: 'timeDivider',
  },
  {
    name: 'durationDisplay',
  },
  // 添加倍速按钮
  // {
  //   name: 'playbackRateMenuButton',
  // },
  {
    name: 'FullscreenToggle',
  },
];
