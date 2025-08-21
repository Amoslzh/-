import { requestBuilder } from '../utils/request';
// import { mockSearch } from '@/utils/conditionRequest';
// import { queryStreamStatus } from "@/api/stream"
const request = requestBuilder({
  disableMessageOnError: true,
});

// async function JoinStreamStatus(list) {
//   const sourceIdList = list.map(item => item.sourceId);
//   const data = {
//     sourceIdList,
//   };
//   try {
//     const res = await queryStreamStatus(data);
//     const streamStatuslist = res.result || [];
//     list.forEach((item, index) => {
//       if (streamStatuslist?.[index]) {
//         item.streamStatus = streamStatuslist[index].streamStatus;
//       }
//     });

//   } catch (error) {}
// }


// function areAllElementsIncluded(a, b) {
//   // 创建一个 Set 来存储数组 b 中的所有 streamTagName
//   const tagNamesSet = new Set();
//   for (const obj of b) {
//     const tagName = obj.sourceTagName;
//     // 只处理字符串类型的 tagName
//     if (typeof tagName === 'string') {
//       tagNamesSet.add(tagName);
//     }
//   }
//   // 检查数组 a 中的每个元素是否都在 Set 中
//   for (const element of a) {
//     if (!tagNamesSet.has(element)) {
//       return false;
//     }
//   }
//   return true;
// }

// export function getSourceList(pageNum, pageSize, searchParams, allupdate = false) {
//   return mockSearch(
//     async (params, data) => {
//       const res = await request({
//         url: '/api/videomart/headend/source/query-list/v1',
//         method: 'post',
//         params,
//         data,
//         headers: {
//           unShowLoading: true,
//         },
//       });
//       const newresult = res.result
//       if (allupdate) {    
//         await JoinStreamStatus(newresult)
//       } 
//       res.result = newresult    
//       return res;
//     },
//     {},
//     {
//       pageNum,
//       pageSize,
//       paraData: searchParams,
//     },
//     [
//       {
//         request: 'sourceName',
//         response: 'sourceName',
//       },
//       {
//         request: 'SourceTags',
//         response: 'sourceTagList',
//         responseFilter: (v, target) => {
//           return areAllElementsIncluded(v, target);
//         },
//       },
//       // {
//       //   request: 'sourceType',
//       //   response: 'sourceType',
//       //   responseFilter: (searchVal, responseVal) => {
//       //     return searchVal === responseVal;
//       //   },
//       // },
//       // {
//       //   request: 'origin',
//       //   response: 'origin',
//       //   responseFilter: (searchVal, responseVal) => {
//       //     return searchVal === responseVal;
//       //   },
//       // },
//       // {
//       //   request: 'status',
//       //   response: 'status',
//       //   responseFilter: (searchVal, responseVal) => {
//       //     return searchVal === responseVal;
//       //   },
//       // },
//       {
//         request: 'resolutionTypeText',
//         response: 'resolutionTypeText',
//         responseFilter: (v, target) => {
//           return v.every(item => target.includes(item));
//         }
//       },
//       {
//         request: 'visibleStatus',
//         response: 'visibleStatus',
//         responseFilter: (searchVal, responseVal) => {
//           return searchVal === responseVal;
//         },
//       },
//       {
//         request: 'streamStatus',
//         response: 'streamStatus',
//         responseFilter: (v, target) => v === target,
//       },
//     ],
//     sortSourceData,
//   );
// }
// function sortSourceData(list) {
//   list.sort((a, b) => {
//     const aTimeStamp = a.updateTime ? new Date(a.updateTime).getTime() : 0;
//     const bTimeStamp = b.updateTime ? new Date(b.updateTime).getTime() : 0;
//     return bTimeStamp - aTimeStamp;
//   });
//   return list;
// }

export function SaveSource(data) {
  return request({
    url: '/api/videomart/headend/source/add-with-strategy/v1',
    method: 'post',
    data,
    headers: {
      disableMessageOnError: false,
    },
  });
}

export function deleteSource(data) {
  return request({
    url: '/api/videomart/headend/source/remove-composed/v1',
    method: 'post',
    data,
    headers: {
      disableMessageOnError: false,
    },
  });
}
export function getSourceDetail(data, unShowLoading = false) {
  return request({
    url: '/api/videomart/headend/source/query-detail/v1',
    method: 'post',
    data,
    headers: {
      unShowLoading: unShowLoading,
    },
  });
}

export function getSourceTag(unShowLoading = false) {
  return request({
    url: '/api/videomart/headend/source/query-tag/v1',
    method: 'post',
    headers: {
      disableMessageOnError: false,
      unShowLoading: unShowLoading,
    },
  });
}

// export function addLinearSource(data) {
//   return request({
//     url: '/api/videomart/headend/source/add-linear/v1',
//     method: 'post',
//     data,
//   });
// }

// export function addComposedSource(data) {
//   return request({
//     url: '/api/web/videomart/headend/livesource/add-composedsource/v1',
//     method: 'post',
//     data,
//   });
// }

// export function modifyLinearSource(data) {
//   return request({
//     url: '/api/videomart/headend/source/modify-linear/v1',
//     method: 'post',
//     data,
//   });
// }

// export function modifyComposedSource(data) {
//   return request({
//     url: '/api/videomart/headend/source/modify-composed/v1',
//     method: 'post',
//     data,
//   });
// }

export function batchRemoveSource(data) {
  return request({
    url: '/api/videomart/headend/source/batch-remove-composed/v1',
    method: 'post',
    data,
    headers: {
      unShowLoading: false,
    },
  });
}

// 批量上线线source: 0-下线，1-上线
export function batchUpdateSourceStatus(idList, status = 0) {
  return request({
    url: '/api/videomart/headend/source/batch-update-status/v1',
    method: 'post',
    data: {
      sourceList: idList,
      visibleStatus: status,
    },
    headers: {
      unShowLoading: false,
      disableMessageOnError: false,
    },
  });
}

// 单个上线线source: 0-下线，1-上线
export function UpdateSourceStatus(idList, status = 0) {
  return request({
    url: '/api/videomart/headend/source/update-status/v1',
    method: 'post',
    data: {
      sourceId: idList,
      visibleStatus: status,
    },
    headers: {
      unShowLoading: false,
      disableMessageOnError: false,
    },
  });
}

export function copySource(sourceId) {
  return request({
    url: '/api/web/videomart/headend/livesource/copy-source/v1',
    method: 'post',
    data: { sourceId },
    headers: {
      unShowLoading: false,
    },
  });
}

export function previewSource(data) {
  return request({
    url: '/api/videomart/headend/source/preview/v1',
    method: 'post',
    data,
  });
}
