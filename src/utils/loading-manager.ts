import { ElLoading } from 'element-plus';

export default class LoadingManager {
  static loadingNumber = 0;
  static timeout: number | null = null;

  static showLoading() {
    if (LoadingManager.loadingNumber === 0) {
      if (LoadingManager.timeout) {
        clearTimeout(LoadingManager.timeout);
      }
      Promise.resolve().then(() => {
        // 如果在vue的created钩子中调用ElLoading.service()会导致mounted钩子不调用
        // 延迟一个tick再调
        ElLoading.service({ fullscreen: true, customClass: 'loading-manager' });
      });
    }
    LoadingManager.loadingNumber++;
  }

  static hideLoading() {
    // 防止showLoading和hideLoading没有配对使用，导致loadingNumber被减成负数，再调用showLoading没有效果的问题
    LoadingManager.loadingNumber = Math.max(LoadingManager.loadingNumber - 1, 0);
    if (LoadingManager.loadingNumber <= 0) {
      LoadingManager.timeout = setTimeout(() => {
        ElLoading.service({ fullscreen: true, customClass: 'loading-manager' }).close();
      }, 150) as unknown as number;
    }
  }
}
