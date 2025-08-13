import axios from 'axios';
import { ElMessage } from 'element-plus';
// import store from '@/store'; // 暂时注释，store未安装
// import DateFormat from './date-format'; // 暂时注释，因为相关代码被注释了
import LoadingManager from './loading-manager';
import { clean } from './xss';
import { getBase, requireLogin, getDataEncryptor } from './base';
import i18n from '../locales';

/**
 *
 * @param disableMessageOnError 为true表示错误的时候不展示错误
 * @param disableRefreshToken 为true不刷新token
 */
export function requestBuilder(builderConfig?: {
  disableMessageOnError?: boolean;
  disableRefreshToken?: boolean;
  timeout?: number;
}) {
  let cfg = builderConfig || { timeout: 15000 };
  const service = axios.create({
    baseURL: (getBase()?.get?.('gatewayDomain') as string) || '',
    timeout: cfg.timeout, // request timeout
  });

  // request interceptor
  service.interceptors.request.use(
    async config => {
      config.headers['authorization'] = getBase()?.get?.('token') || '';
      // TODO未来需要删掉的请求头
      config.headers['lang'] = getBase()?.get?.('lang') || '';
      config.headers['token'] = getBase()?.get?.('token') || '';
      config.headers['operatorId'] = getBase()?.get?.('operatorId') || '';
      config.headers['webHostId'] = getBase()?.get?.('webHostId') || '';
      config.headers['vnoId'] = getBase()?.get?.('companyId') || '';
      if (!config.headers.unShowLoading) {
        LoadingManager.showLoading();
      }
      const commonData = getBase()?.get?.('commonReqData') || {};
      //如果没有明确禁用数据过滤操作，都进行脚本防注入过滤
      if (!(<any>config).disableClean) {
        config.params = clean(config.params);
        config.data = clean(config.data);
      }
      config.data = Object.assign(config.data || {}, commonData);
      const dataEncryptor = getDataEncryptor();
      if (dataEncryptor) {
        let encryptResult = await dataEncryptor.encryptRequest(config.data, config.url);
        if (encryptResult.errCode === 0) {
          config.data = encryptResult.result;
        } else {
          if (encryptResult.errCode === 10200002 || encryptResult.errCode === 10200003) {
            await requireLogin();
          } else {
            if (!cfg.disableMessageOnError) {
              ElMessage({
                message: encryptResult.message,
                type: 'error',
                duration: 3 * 1000,
              });
            }
          }
          throw encryptResult;
        }
      }
      return config;
    },
    error => {
      console.error("request error",error)
      return Promise.reject(error);
    },
  );

  service.interceptors.response.use(
    async response => {
      if (!response.config.headers.unShowLoading) {
        LoadingManager.hideLoading();
      }
      
      let disableMessageOnError = cfg.disableMessageOnError

      
      // 以config的disableMessageOnError 优先级最高
      if (response.config.headers.disableMessageOnError !== undefined) {
        disableMessageOnError = response.config.headers.disableMessageOnError;
      }
      let res = response.data;
      if (res instanceof Blob && response.headers['content-type'].includes('application/json')) {
        //如果需要的是二进制文件，但是返回的是json格式响应，则转成json对象
        try {
          res = JSON.parse(await res.text());
        } catch (err) {
          console.warn(err);
        }
      }

      // 10200002 token过期，10200003 token无效
      if (response.status === 200 && (res.errCode === 10200002 || res.errCode === 10200003)) {
        // store.dispatch('reset'); // 暂时注释，store未安装
        await requireLogin();
        return Promise.reject('');
      } else if (
        // 10202168 暂时处理CP买方取消订单，但是订单状态已经是不可取消状态时的报错
        // 修改处理方案后需要删除这个状态码过滤
        // 目前先兼容errCode为0或则200，当后面定下来后再进行处理
        response.status === 200 &&
        (res.errCode === 0 || res.errCode === 200 || res.errCode === 10202168)
      ) {
        if (res.logTime && res.logTime) {
          if (res.logMsg !== null && res.logMsg.length > 0) {
            // store.dispatch(
            //   'errorLog/addErrorLog',
            //   DateFormat.getYMDHM(res.logTime) + ' ' + res.logMsg,
            // ); // 暂时注释，store未安装
          }
        }
        if (!cfg.disableRefreshToken) {
          // TODO不知道是要干嘛
        }
        const dataEncryptor = getDataEncryptor();
        if (dataEncryptor) {
          let decryptResult = await dataEncryptor.decryptResponse(res, response.config.url);
          if (decryptResult.errCode === 0) {
            res = decryptResult.result;
          } else {
            if (decryptResult.errCode === 10200002 || decryptResult.errCode === 10200003) {
              await requireLogin();
              throw decryptResult;
            } else {
              if (!disableMessageOnError) {
                ElMessage({
                  message: decryptResult.message,
                  type: 'error',
                  duration: 3 * 1000,
                });
              }
              if (null != decryptResult.response) {
                res = decryptResult.response;
              } else {
                throw decryptResult;
              }
            }
          }
        }
        return res;
      } else if (response.status === 200 && res.errCode === 10203116) {
        ElMessage.closeAll();
        if (!disableMessageOnError) {
          ElMessage({
            message: res.message || 'The app is Packaging!',
            type: 'info',
            duration: 4 * 1000,
          });
        }
        if (!cfg.disableRefreshToken) {
          //TODO renewToken()
        }
        const dataEncryptor = getDataEncryptor();
        if (dataEncryptor) {
          let decryptResult = await dataEncryptor.decryptResponse(res, response.config.url);
          if (decryptResult.errCode === 0) {
            res = decryptResult.result;
          } else {
            if (decryptResult.errCode === 10200002 || decryptResult.errCode === 10200003) {
              await requireLogin();
              throw decryptResult;
            } else {
              if (!disableMessageOnError) {
                ElMessage({
                  message: decryptResult.message,
                  type: 'error',
                  duration: 3 * 1000,
                });
              }
              if (null != decryptResult.response) {
                res = decryptResult.response;
              } else {
                throw decryptResult;
              }
            }
          }
        }
        return res;
      } else if (response.status === 200 && res instanceof Blob) {
        return response;
      } else {
        // error-log
        if (res.logTime) {
          if (res.logMsg !== null && res.logMsg.length > 0) {
            // store.dispatch(
            //   'errorLog/addErrorLog',
            //   DateFormat.getYMDHM(res.logTime) + ' ' + res.logMsg,
            // ); // 暂时注释，store未安装
          }
        }
        // store.dispatch('errorLog/addErrorLog','Internal error：'+res.message) // 暂时注释，store未安装
        //如果头部单独设置显示MessageOnError 就显示
     
        if (!disableMessageOnError) {
          ElMessage.closeAll();

          // 添加流低码率不要报错
          if (response.config.url == '/api/web/videomart/headend/stream/add-stream/v1') {
            if (!res.message) {
              return Promise.reject(response);
            }
          }

          ElMessage({
            message: res.message || 'Error',
            type: 'error',
            duration: 4 * 1000,
          });
        }
        return Promise.reject(response);
      }
    },
    error => {
      LoadingManager.hideLoading();
      console.error("response error",error)

      let disableMessageOnError = cfg.disableMessageOnError

      if (error.response.config.headers.disableMessageOnError !== undefined) {
        disableMessageOnError = error.response.config.headers.disableMessageOnError;
      }

      if (!error.response.config.headers.unShowLoading) {
        LoadingManager.hideLoading();
      }
      
      ElMessage.closeAll();
      if (error.code === 'ECONNABORTED') {
        ElMessage({
          message: error?.message || i18n.global.t('requestTimeout'),
          type: 'error',
          duration: 4 * 1000,
        });
      } else if (error.code === 'ERR_NETWORK') {
        ElMessage({
          message: error?.message || i18n.global.t('networkInterruption'),
          type: 'error',
          duration: 4 * 1000,
        });
      } else if (error.response?.status === 401) {
        error.message = error.response?.data.message;
        ElMessage({
          message: error.message,
          type: 'error',
          duration: 4 * 1000,
        });
        requireLogin();
      } else if (!disableMessageOnError) {
        const errCode = error.response?.data?.errCode;
        const i18nKey = errCode ? `messageOfErrCode${errCode}` : 'serverIssues';
        error.message = i18n.global.t(i18nKey);
        ElMessage({
          message: error.message,
          type: 'error',
          duration: 4 * 1000,
        });
      }
      return Promise.reject(error);
    },
  );
  return service;
}
let service = requestBuilder({
  disableMessageOnError: false,
});
export default service;
