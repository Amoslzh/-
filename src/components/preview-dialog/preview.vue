<template>
  <div class="video_node" ref="livePreviewContainer">
    <video
      ref="livePreview"
      :id="'live-preview'"
      class="video-js video_player no_quality_list"
      controls
    ></video>
    <!-- <button @click="destroyVideo">retry</button> -->
  </div>
</template>
<script>
import videoJs from 'video.js';
import { FAKE_HOST, videoControlBar, WAITING_TIMEOUT } from './config';
import 'videojs-contrib-hls';
import 'videojs-theme-kit';
import { vmBus } from '@/utils/bus';
import { getBase } from '@/utils/base';

export default {
  name: 'VideoPreviewer',
  props: {
    info: {
      type: Object,
      default: () => null,
    },
    playingVodTitle: {
      type: String,
      default: '',
    },
    /**
     * 是否显示关闭按钮
     */
    showcloseIcon: {
      type: Boolean,
      default: false,
    },
    /**
     * 点击关闭按钮的回调
     */
    onClose: Function,
    /**
     * 是否自动播放
     */
    autoplay: {
      type: Boolean,
      default: false,
    },
    // 是否展示分辨率切换
    showResolutionMenu: {
      type: Boolean,
      default: false,
    },
    // 分辨率列表
    resolutions: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      websdkInstance: null,
      player: null,

      // 基于 ArrayBuffer 的速度跟踪
      /**
       *  xhr中获取返回的Buffer -> 将获得buffer带上时间存入downloadHistory -> 每秒将3秒内的瞬时下载速度存入speedHistory -> 计算10秒内的平均速度
       */
      showSpeed: false,
      downloadSpeed: '0KB/s',
      speedHistory: [], // 存储最近的速度采样点
      downloadHistory: [], // 存储下载记录
      speedUpdateTimer: null,

      // 等待超时相关
      waitingTimer: null,

      aspectRatio: this.$t('auto'),
      demoOption: {
        title: 'demotitle',
        controltitle: false,
        menubtClass: 'demo-menu-button',
        initial: 1,
        selectFunc: this.demoselect,
        menuItems: [
          {
            value: '选项1',
            label: '黄金糕',
          },
          {
            value: '选项2',
            label: '双皮奶',
          },
          {
            value: '选项3',
            label: '蚵仔煎',
          },
          {
            value: '选项4',
            label: '龙须面',
          },
        ],
      },
      AspectRatioMenu: {
        title: 'auto',
        controltitle: true,
        menubtClass: 'ratio-menu-button',
        initial: 0,
        selectFunc: this.changeAspectRatio,
        menuItems: [
          {
            value: this.$t('auto'),
            label: this.$t('auto'),
          },
          {
            value: '16:9',
            label: '16:9',
          },
          {
            value: '4:3',
            label: '4:3',
          },
        ],
      },
      ResolutionoMenu: {
        title: 'auto',
        controltitle: true,
        menubtClass: 'Resolution-menu-button',
        initial: 0,
        selectFunc: this.changeResolution,
        menuItems: this.resolutions,
      },
    };
  },
  created() {
    if (!this.info) return;
  },
  mounted() {
    this.initVideo();
    this.$nextTick(() => {
      if (!this.info) return;
      this.start();
    });
  },
  computed: {
    authorization() {
      if (!this.info) return null;
      const { gatewayUrl, secretKey, userToken, streamToken } = this.info;
      return {
        gatewayUrl,
        secretKey,
        userToken,
        streamToken,
      };
    },
    streamId() {
      if (!this.info) return null;
      return this.info.streamId;
    },
    vnoId() {
      if (!this.info) return null;
      return this.info.streamUid;
    },
    playMode() {
      return this.info?.fileType ?? 'RPD';
    },
    playType() {
      return this.info?.playType ?? 'LIVE';
    },
  },
  watch: {
    info: {
      handler(v) {
        if (v) {
          this.start();
        }
      },
      deep: true,
    },
  },
  beforeDestroy() {
    this.player && this.player.dispose();
    this.websdkInstance && this.websdkInstance.destroy();
    if (this.speedUpdateTimer) {
      clearInterval(this.speedUpdateTimer);
      this.speedUpdateTimer = null;
    }
    // 清理等待超时定时器
    this.clearWaitingTimeout();

    this.player = null;
    this.websdkInstance = null;
    this.downloadHistory = [];
    this.speedHistory = [];
  },
  methods: {
    destroyVideo() {
      // this.player && this.player.dispose();
      this.websdkInstance && this.websdkInstance.destroy();
      // this.player = null;
      this.websdkInstance = null;
    },

    initVideo() {
      const self = this;

      this.player = videoJs(
        this.$refs.livePreview,

        {
          // liveui: true,
          autoplay: this.autoplay,
          preload: 'auto',
          html5: {
            vhs: {
              // 目标缓存时长（秒）
              goalBufferLength: 2, // 默认 30s，改成 1~3s 起播更快
              // 最小缓存时长（秒）
              minBufferLength: 1, // 默认 0，改成 0.5~1s
              // 遇到缓冲不足时的重新缓冲时长
              backBufferLength: 0, // 避免加载多余的历史分片
              // 首次起播时最大缓存时长
              maxBufferLength: 5, // 控制不超过几个分片
            },
          },
          // playbackRates: [0.5, 1, 1.5, 2],
        },
        function () {
          //注册组件放在前面

          //注册底部选择器组件
          self.registerMenuSelect(self);

          // 创建top工具栏
          self.createTopTitle(self);

          // 创建缓冲信息显示组件
          self.createBufferingDisplay(self);

          // 创建重试按钮组件
          self.createRetryDisplay(self);

          // 创建分辨率选择器组件
          self.showResolutionMenu && self.createResolutionoMenu(self);

          // 创建画面比例切换组件
          // first && self.createAspectRatioMenu(self);

          //创建选择器 ControlBarSelect demo
          // self.createdemo(self);
        },
      );

      //使用官方主题
      this.player.theme({
        skin: 'slate',
        color: 'HEXCODE_OF_THE_COLOR', //optional
      });

      // 监听视频缓冲不足事件（网络卡顿转圈时触发）
      this.player.on('waiting', () => {
        console.log('loadtest==视频缓冲不足，开始转圈加载...');
        // 在这里可以添加您的处理逻辑
        this.showSpeed = true;
        this.player.bufferingDisplay && this.player.bufferingDisplay.show();

        // 开始等待超时检测（5秒）
        this.startWaitingTimeout();
      });

      // 监听视频可以继续播放事件（缓冲恢复时触发）
      this.player.on('canplay', () => {
        console.log('loadtest==视频缓冲恢复，可以继续播放');
        // 在这里可以添加您的处理逻辑
        this.showSpeed = false;
        this.player.bufferingDisplay && this.player.bufferingDisplay.hide();

        // 清除等待超时检测
        this.clearWaitingTimeout();
      });

      this.player.on('error', () => {
        console.log('loadtest==视频播放错误');
        this.player.bufferingDisplay && this.player.bufferingDisplay.hide();

        // 清除等待超时检测
        this.clearWaitingTimeout();
      });

      this.player.on('loadstart', () => {
        console.log('loadstart');
        // 重置下载速度跟踪
        this.showSpeed = true;
        this.downloadSpeed = '0KB/s';
        this.downloadHistory = [];
        this.speedHistory = [];
        if (this.speedUpdateTimer) {
          clearInterval(this.speedUpdateTimer);
          this.speedUpdateTimer = null;
        }
        // 显示缓冲信息
        this.player.bufferingDisplay && this.player.bufferingDisplay.show();

        // 清除等待超时状态
        this.clearWaitingTimeout();
      });

      this.player.on('pause', () => {
        this.clearWaitingTimeout();
        this.player.bufferingDisplay && this.player.bufferingDisplay.hide();
      });

      this.player.on('play', () => {
        console.log('play!!!!!!!!!!!!');
      });
      //测试用的海鸥视频
      // this.player.src({
      //   src: '//vjs.zencdn.net/v/oceans.mp4',
      //   type: 'video/mp4'
      // });
    },
    formatSpeed(bytesPerSecond) {
      if (bytesPerSecond < 1024) {
        return `${Math.round(bytesPerSecond)}B/s`;
      } else if (bytesPerSecond < 1024 * 1024) {
        return `${(bytesPerSecond / 1024).toFixed(2)}KB/s`;
      } else {
        return `${(bytesPerSecond / (1024 * 1024)).toFixed(2)}MB/s`;
      }
    },
    // 记录 ArrayBuffer 下载
    recordArrayBufferDownload(arrayBuffer) {
      const currentTime = Date.now();
      const bytes = arrayBuffer.byteLength;

      // 添加到下载历史
      this.downloadHistory.push({
        timestamp: currentTime,
        bytes: bytes,
      });

      // 只保留最近15秒的数据
      const fifteenSecondsAgo = currentTime - 15000;
      this.downloadHistory = this.downloadHistory.filter(
        record => record.timestamp > fifteenSecondsAgo,
      );

      // 启动定时器进行平滑速度计算
      this.startSmoothSpeedCalculation();
    },

    // 启动平滑速度计算
    startSmoothSpeedCalculation() {
      if (this.speedUpdateTimer) return; // 已经在运行

      this.speedUpdateTimer = setInterval(() => {
        this.calculateSmoothDownloadSpeed();
      }, 1000); // 每秒更新一次
    },

    // 计算平滑的下载速度
    calculateSmoothDownloadSpeed() {
      const now = Date.now();

      // 清理过期的下载历史（超过15秒）
      const fifteenSecondsAgo = now - 15000;
      this.downloadHistory = this.downloadHistory.filter(
        record => record.timestamp > fifteenSecondsAgo,
      );

      if (this.downloadHistory.length === 0) {
        this.downloadSpeed = '0KB/s';
        return;
      }

      // 计算最近3秒内的瞬时速度
      const threeSecondsAgo = now - 3000;
      const recentDownloads = this.downloadHistory.filter(
        record => record.timestamp > threeSecondsAgo,
      );

      let instantSpeed = 0;
      if (recentDownloads.length > 0) {
        const totalBytes = recentDownloads.reduce((sum, record) => sum + record.bytes, 0);
        const timeSpan = Math.max(3000, now - recentDownloads[0].timestamp); // 至少3秒
        instantSpeed = (totalBytes * 1000) / timeSpan;
      }

      // 添加到速度历史中进行平滑处理
      this.speedHistory.push({
        timestamp: now,
        speed: instantSpeed,
      });

      // 只保留最近10个速度采样点（10秒）
      if (this.speedHistory.length > 10) {
        this.speedHistory = this.speedHistory.slice(-10);
      }

      // 计算移动平均速度（加权平均，最近的权重更大）
      let weightedSum = 0;
      let totalWeight = 0;

      this.speedHistory.forEach((record, index) => {
        const weight = index + 1; // 线性加权，越新的数据权重越大
        weightedSum += record.speed * weight;
        totalWeight += weight;
      });

      const averageSpeed = totalWeight > 0 ? weightedSum / totalWeight : 0;
      this.downloadSpeed = this.formatSpeed(averageSpeed);

      // 更新 video.js 组件中的显示
      if (this.player && this.player.bufferingDisplay) {
        this.player.bufferingDisplay.updateDisplay(this.downloadSpeed);
      }

      // 如果没有下载活动超过10秒，停止定时器
      const tenSecondsAgo = now - 10000;
      const hasRecentActivity = this.downloadHistory.some(
        record => record.timestamp > tenSecondsAgo,
      );
      if (!hasRecentActivity) {
        clearInterval(this.speedUpdateTimer);
        this.speedUpdateTimer = null;
        this.downloadSpeed = '0KB/s';
        this.speedHistory = [];

        // 更新 video.js 组件中的显示
        if (this.player && this.player.bufferingDisplay) {
          this.player.bufferingDisplay.updateDisplay(this.downloadSpeed);
        }
      }
    },

    // 等待超时检测相关方法
    startWaitingTimeout() {
      // 清除之前的定时器
      this.clearWaitingTimeout();

      console.log('开始等待超时检测，5秒后触发');
      this.waitingTimer = setTimeout(() => {
        console.log('等待超时，开始处理');
        this.handleWaitingTimeout();
      }, WAITING_TIMEOUT); // 5秒超时
    },

    clearWaitingTimeout() {
      if (this.waitingTimer) {
        clearTimeout(this.waitingTimer);
        this.waitingTimer = null;
      }
    },

    handleWaitingTimeout() {
      console.log('处理等待超时：销毁websdkInstance并显示重试按钮');

      // 销毁 websdkInstance
      if (this.websdkInstance) {
        this.websdkInstance.destroy();
        this.websdkInstance = null;
      }

      // 隐藏缓冲显示，显示重试按钮
      this.player.bufferingDisplay && this.player.bufferingDisplay.hide();
      this.player.retryDisplay && this.player.retryDisplay.show();
    },

    // 重试方法
    handleRetry() {
      console.log('用户点击重试，重新开始播放');

      // 隐藏重试按钮
      this.player.retryDisplay && this.player.retryDisplay.hide();

      // 重新开始播放
      this.start();
    },

    //----------video ui
    createdemo(self) {
      const demoselct = videoJs.getComponent('ControlBarSelect');

      //test继承了MenuButton 可以查MenuButton官方文档使用MenuButton的实例方法扩展业务
      const test = new demoselct(this.player, self.demoOption);
      this.player.controlBar.addChild(test); //添加到controlBar中
    },
    //注册controlBar上使用的选择器组件
    /**
     * 组件名 ControlBarSelect
     * 参数：
     * title:string 选择器标题
     * controltitle：boolean  标题是否跟随选择项变化
     * menubtClass:string 样式的类名
     * initial：number 初始值（数组下标）
     * selectFunc:function(item) 选择的回调函数
     * menuItems:[{value,label},...] 选项
     */
    registerMenuSelect(self) {
      const MenuButton = videoJs.getComponent('MenuButton'); //获取MenuButton组件
      //继承MenuButton组件进行封装
      class ControlBarSelect extends MenuButton {
        constructor(player, options) {
          super(player); //执行MenuButton的构造函数

          this.my_options = options; //获取传入的参数 这里存在this.my_options 方便其他地方调用
          this.menuButton_.el_.children[0].innerText = options.controltitle
            ? options.menuItems[options.initial]?.label
            : options.title; //设置选择标题
          this.addClass(options.menubtClass); //给选择器添加控制样式的类 一般用来控制选择器的位置和文字
          this.current = options.initial || 0; // 选择器默认选择值（数组的下标）

          //添加选择项
          options.menuItems.forEach((item, index) => {
            this.addItem(item.label, index);
          });
        }

        addItem(label, index) {
          const MenuItem = videoJs.getComponent('MenuItem');
          const item = new MenuItem(this.player(), {
            label,
            selectable: true,
            selected: index == this.current,
          });

          item.on('click', () => this.handleChange(index));
          this.menu.addItem(item);
        }

        handleChange(index) {
          if (index === this.current) return;
          this.current = index;
          this.menu.children().forEach((item, i) => {
            item.selected(i == index); //切换选中项
          });
          this.my_options.controltitle &&
            (this.menuButton_.el_.children[0].innerText = this.my_options.menuItems[index]?.label);
          this.my_options.selectFunc({ ...this.my_options.menuItems[index] }); //调用选中回调函数
        }
      }

      videoJs.registerComponent('ControlBarSelect', ControlBarSelect); //注册一个名为ControlBarSelect的组件
    },
    // 组件 ControlBarSelect----------end

    // 分辨率选择器
    createResolutionoMenu(self) {
      const cbs = videoJs.getComponent('ControlBarSelect');
      const ResolutionoMenuMenu = new cbs(self.player, self.ResolutionoMenu);
      self.player.controlBar.addChild(ResolutionoMenuMenu); //添加到controlBar中
    },

    changeResolution(item) {
      vmBus.$emit('changeResolution', item);
    },

    // 创建顶部信息栏
    createTopTitle(self) {
      let topHtml = `
          <span id="vodCurrentTitle" class="current_title">
            ${self.playingVodTitle}
          </span>
        `;
      self.showcloseIcon && (topHtml += `<i class="el-icon-close" data-action="close"></i>`);
      // 切换节目时需重置 title
      if (this.player.getChild('topTitle')) {
        this.player.removeChild('topTitle');
      }
      const Button = videoJs.getComponent('Button');
      class TopTitle extends Button {
        createEl() {
          const topTipDiv = videoJs.dom.createEl('div', {
            className: 'vjs-control-bar top_title',
            innerHTML: topHtml,
          });
          return topTipDiv;
        }

        handleClick(event) {
          if (event.target.closest('.el-icon-close')) {
            // self.$emit('closeDialog');
            self.onClose();
          }
        }
      }
      videoJs.registerComponent('topTitle', TopTitle);
      this.player.addChild('topTitle');
    },

    // 创建缓冲信息显示组件
    createBufferingDisplay(self) {
      // 切换节目时需重置 buffering display
      if (this.player.getChild('bufferingDisplay')) {
        this.player.removeChild('bufferingDisplay');
      }

      const Component = videoJs.getComponent('Component');
      class BufferingDisplay extends Component {
        constructor(player, options) {
          super(player, options);
          this.updateDisplay = this.updateDisplay.bind(this);
        }

        createEl() {
          const bufferingDiv = videoJs.dom.createEl('div', {
            className: 'vjs-buffering-display',
            innerHTML:
              `<span class="buffering-text">${self.$t('buffering')}...<span class="speed-text">0KB/s</span></span>`,
          });
          return bufferingDiv;
        }

        updateDisplay(speed) {
          const speedText = this.el().querySelector('.speed-text');
          if (speedText) {
            speedText.textContent = speed;
          }
        }

        show() {
          this.el().style.display = 'flex';
        }

        hide() {
          this.el().style.display = 'none';
        }
      }

      videoJs.registerComponent('BufferingDisplay', BufferingDisplay);
      const bufferingComponent = this.player.addChild('BufferingDisplay');

      // 将组件实例保存到 player 上，方便后续更新
      this.player.bufferingDisplay = bufferingComponent;

      // 初始隐藏
      bufferingComponent.hide();
    },

    // 创建重试按钮显示组件
    createRetryDisplay(self) {
      // 切换节目时需重置 retry display
      if (this.player.getChild('retryDisplay')) {
        this.player.removeChild('retryDisplay');
      }

      const Button = videoJs.getComponent('Button');
      class RetryDisplay extends Button {
        constructor(player, options) {
          super(player, options);
        }

        createEl() {
          const retryDiv = videoJs.dom.createEl('div', {
            className: 'vjs-retry-display',
            innerHTML: `
              <div class="retry-content">
                <div class="retry-text">${self.$t('connectionTimeout')}</div>
              </div>
            `,
          });
          return retryDiv;
        }

        handleClick(event) {
          // 调用重试方法
          self.handleRetry();
        }

        show() {
          this.el().style.display = 'flex';
        }

        hide() {
          this.el().style.display = 'none';
        }
      }

      videoJs.registerComponent('RetryDisplay', RetryDisplay);
      const retryComponent = this.player.addChild('RetryDisplay');

      // 将组件实例保存到 player 上，方便后续更新
      this.player.retryDisplay = retryComponent;

      // 初始隐藏
      retryComponent.hide();
    },

    // ------ video方法
    demoselect(item) {
      console.log('选中的item:', item);
    },
    // 创建画面比例切换组件
    createAspectRatioMenu(self) {
      const cbs = videoJs.getComponent('ControlBarSelect');
      const AspectRatioMenu = new cbs(self.player, self.AspectRatioMenu);
      self.player.controlBar.addChild(AspectRatioMenu); //添加到controlBar中
    },

    // 通过比例计算视频宽度
    videoAspectRatio() {
      const ratios = this.aspectRatio.split(':');
      let clientWidth = this.$refs.livePreviewContainer.clientWidth;
      let clientHeight = this.$refs.livePreviewContainer.clientHeight;
      if (this.player.isFullscreen()) {
        clientWidth = window.innerWidth;
        clientHeight = window.innerHeight;
      }
      let width = clientWidth;
      let height = (Number(ratios[1]) / Number(ratios[0])) * clientWidth;
      if (height > clientHeight) {
        width = (Number(ratios[0]) / Number(ratios[1])) * clientHeight;
        height = clientHeight;
      }
      return [width, height];
    },
    // 切换分辨率
    changeAspectRatio(item) {
      this.aspectRatio = item.value;
      if (item.value !== this.$t('auto')) {
        const [width, height] = this.videoAspectRatio();
        this.$refs.livePreview.style.width = width + 'px';
        this.$refs.livePreview.style.height = height + 'px';
        this.$refs.livePreview.style.objectFit = 'fill';
      } else {
        this.$refs.livePreview.style.width = '100%';
        this.$refs.livePreview.style.objectFit = 'contain';
      }
    },
    // ------ video方法 end

    //----------video ui end
    newHybridLoader(authorization, vnoId) {
      this.websdkInstance && this.websdkInstance.destroy();
      this.websdkInstance = null;
      try {
        const connectId = new Date().getTime().toString().slice(0, 10);
        const config = {
          authorization,
          params: {
            connectId, // 节点唯一标识，不能以 0 为开头，自行维护
            playType: this.playType, // 直播-LIVE/点播-VOD/回看-CRT
            playMode: this.playMode, // 默认传 RPD 或不传，MPT 播放时传 MPT
            APKSN: connectId, // 跟 connectId 保持一致
            RELEASEID: '10020',
            APPVER: 10001,
            uid: getBase().get('operatorId'), // 用户 id，按需传
            // model: 'andriod10', // 终端类型，按需传
            deviceId: connectId, // 设备 id，跟 connectId 保持一致
            cid: connectId,
            // brand: 'BKTV', // 品牌标识，按需传
            vnoId,
            VNO_ID: vnoId,
          },
          player: this.player, // 传入播放器实例
        };
        this.websdkInstance = new window.rawWindow.p2pml.core.HybridLoader(config);
      } catch (e) {
        console.error(e);
        this.$message.error('Initial RTC Loader Failed');
      }
    },
    start() {
      // 按照文档，每次切换都重新实例化loader

      // 切换分辨率时 重新开始 把超时按钮隐藏 
      this.player.retryDisplay && this.player.retryDisplay.hide();
      try {
        this.newHybridLoader(this.authorization, this.vnoId);
        this.websdkInstance && this.reloadXhr();
        this.websdkInstance.on('error', code => {
          if (code === '1001') {
            this.websdkInstance.destroy();
            this.websdkInstance = null;
            this.onClose();
            this.$message.error('Error Stream Config');
          } else if (code === '1002') {
          }
        });
        const playParams = {
          streamId: this.streamId,
        };
        if (this.info.routeId) {
          playParams.routeId = this.info.routeId;
        }
        this.websdkInstance && this.websdkInstance.play(playParams);
        this.player.src({
          src: `${FAKE_HOST}/${this.streamId}`,
          type: 'application/x-mpegURL',
        });
      } catch (e) {
        this.$message.error('live stream play failed');
        console.error('[HYBRIDLOADER PLAY ERROR]', e);
      }
    },
    reloadXhr() {
      const setWriteKeys = ['status', 'statusText', 'response', 'responseText', 'readyState'];
      const xhrSend = XMLHttpRequest.prototype.send;
      const self = this;
      XMLHttpRequest.prototype.send = function (...args) {
        const url = this.url;

        // 看起来像是处理lisence请求,播放加密流
        if (url && url.startsWith('http://127.0.0.2')) {
          // const keyId = url.replace(`http://127.0.0.2/`, '');
          // self.getGooseLicense(keyId).then((res) => {
          //   setWriteKeys.forEach((key) => {
          //     Object.defineProperty(this, key, {
          //       writable: true,
          //     });
          //   });
          //   this.status = 200;
          //   this.readyState = 4;
          //   this.statusText = 'OK';
          //   this.response = res;
          //   this.responseText = res;
          //   this.dispatchEvent(new Event('readystatechange'));
          // });
          return;
        }
        // 以配置的域名前缀来拦截，不影响其他正常的请求响应；
        // 并且可自定义，不会发起真正的请求，不过这里的域名需要跟 videojs 实例化时的域名保持一致
        if (url && url.startsWith('https://127.0.0.1')) {
          setWriteKeys.forEach(key => {
            Object.defineProperty(this, key, {
              writable: true,
            });
          });
          setTimeout(async () => {
            let response = undefined;
            const uri = url.slice(url.lastIndexOf('/') + 1, url.length);
            const fn = () => {
              if (uri.endsWith('.m4s') || uri.endsWith('.rpp') || uri.endsWith('.data')) {
                return self.websdkInstance?.getSegmentData?.(uri, uri);
              }
              if (uri.startsWith('audio')) {
                return self.websdkInstance?.getAudioSegmentsM3u8?.(uri);
              }
              if (uri.startsWith('video')) {
                return self.websdkInstance?.getVideoSegmentsM3u8?.(uri);
              }
              const res = self.websdkInstance?.getFirstFloorM3u8?.(uri);
              console.log('xhr拦截', res, uri);
              return res;
            };
            response = await self.websdkInstance.waitUntil(fn, 180000, 1500);

            if (response instanceof ArrayBuffer) {
              console.log(
                'response test== segment ArrayBuffer response',
                response,
                'byteLength(KB)=',
                response.byteLength / 1024,
              );
              // 记录 ArrayBuffer 下载用于计算速度
              self.recordArrayBufferDownload(response);
            }

            this.status = 200; // 手动改变响应状态和值
            this.readyState = 4; // 原生xhr中该值改变，会触发 onreadystatechange 方法
            this.statusText = 'OK';
            this.response = response; // 这里可以自定义 mock 的数据
            this.responseText = response; // 这里可以自定义mock的数据
            this.dispatchEvent(new Event('readystatechange'));
          }, 0);
        } else {
          xhrSend.apply(this, args);
        }
      };
    },
  },
};
</script>

<style scoped lang="scss">
.video_node {
  width: 100%;
  height: 100%;
  position: relative;

  :deep(.video_player) {
    font-family: 'Montserrat';
    // width: 65vw;
    width: 100%;
    height: 100%;
    // @media screen and (min-width: 1400px) {
    //   width: 55vw;
    // }
    // .demo-menu-button {
    //   position: absolute;
    //   right: 215px;
    //   .vjs-menu-button .vjs-icon-placeholder {
    //     font-weight: 500;
    //     font-size: 16px;
    //     line-height: 150%;
    //   }
    // }

    .Resolution-menu-button {
      position: absolute;
      right: 100px;
      .vjs-menu-button .vjs-icon-placeholder {
        font-weight: 500;
        font-size: 16px;
        line-height: 150%;
      }
    }

    // top_title 自定义组件样式
    .top_title {
      position: absolute;
      top: 0;
      height: 80px !important;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 24px !important;
      background: linear-gradient(360deg, rgba(19, 20, 23, 0) 0%, #131417 100%) !important;
      i {
        font-size: 32px;
        cursor: pointer;
      }
      .current_title {
        widows: calc(100% - 80px);
        font-size: 20px;
        font-weight: 600;
        text-overflow: ellipsis;
        overflow: hidden;
        white-space: nowrap;
      }
    }

    // 缓冲信息显示组件样式
    .vjs-buffering-display {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, 40px);
      background: rgba(0, 0, 0, 0.6);
      color: #ffffff;
      padding: 12px 20px;
      border-radius: 8px;
      font-size: 18px;
      font-weight: 500;
      z-index: 10;
      text-align: center;
      min-width: 200px;
      display: none;

      .buffering-text {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }

      .speed-text {
        font-weight: 600;
        color: #00ff00;
      }
    }

    // 重试按钮显示组件样式
    .vjs-retry-display {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, 40px);
      background: #1e242c60;
      color: #ffffff;
      padding: 16px 16px;
      border-radius: 12px;
      font-size: 18px;
      font-weight: 500;
      z-index: 15;
      text-align: center;
      cursor: pointer;
      display: none;
      border: 2px solid #ffffff;
      transition: all 0.3s ease;

      &:hover {
        background: #1e242cf0;
      }

      .retry-text {
        font-size: 16px;
        font-weight: 500;
        white-space: nowrap;
      }
    }

    .vjs-big-play-button {
      display: none;
    }

    // .vjs-playback-rate{
    //   display: none;
    // }
  }
}

// 播放错误弹不显示
:deep(.vjs-error) {
  .vjs-error-display {
    overflow: hidden;
    display: none;
    z-index: 0;
    .vjs-modal-dialog-content {
      padding-top: 40vh;
    }
  }
}
// 在播放失败时不隐藏控制栏
:deep(.vjs-controls-disabled .vjs-control-bar),
:deep(.vjs-using-native-controls .vjs-control-bar),
:deep(.vjs-error .vjs-control-bar) {
  display: flex !important;
  z-index: 2;
}
</style>
