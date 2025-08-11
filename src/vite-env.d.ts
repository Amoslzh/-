/// <reference types="vite/client" />

declare global {
  var window: Window & {
    microApp?: {
      getData(): {
        appContext?: {
          clientToken?: string;
          operatorInfo?: {
            operatorId: string;
            operatorName: string;
            operatorStatus?: number;
            userName?: string;
          };
          companyInfo?: Record<string, unknown>;
          keyUnit?: {
            enterpriseEncryptKey: string | undefined;
            userEncryptKey: string | undefined;
            shareKey: string | undefined;
          };
          userKeyChain?: Record<string, unknown>;
          dataEncryptor?: Record<string, unknown>;
        };
        bus?: {
          $on(event: string, callback: (data: Record<string, unknown>) => void): void;
          $emit(event: string, data?: Record<string, unknown>): void;
        };
        get?(key: string): unknown;
      };
    };
    unmount?: () => void;
  };

  interface Window {
    microApp?: {
      getData(): {
        appContext?: {
          clientToken?: string;
          operatorInfo?: {
            operatorId: string;
            operatorName: string;
            operatorStatus?: number;
            userName?: string;
          };
          companyInfo?: Record<string, unknown>;
          keyUnit?: {
            enterpriseEncryptKey: string | undefined;
            userEncryptKey: string | undefined;
            shareKey: string | undefined;
          };
          userKeyChain?: Record<string, unknown>;
          dataEncryptor?: Record<string, unknown>;
        };
        bus?: {
          $on(event: string, callback: (data: Record<string, unknown>) => void): void;
          $emit(event: string, data?: Record<string, unknown>): void;
        };
        get?(key: string): unknown;
      };
    };
    unmount?: () => void;
  }
}

export {};
