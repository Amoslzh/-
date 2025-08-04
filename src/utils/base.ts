export interface PlainUserKeyChain {
    masterKey: any;
    rsaPriKey: any;
    rsaPubKey: any;
  }
  export interface OperatorInfo {
    operatorId: string;
    operatorName: string;
    operatorStatus?: number;
    userName?: string;
  }
  export interface CompanyInfo {
    companyId: string;
    companyName: string;
    ownerId?: string;
    paymentStatus?: string;
    memberId?: string;
  }
  export interface KeyUnit {
    enterpriseEncryptKey: string | undefined;
    userEncryptKey: string | undefined;
    shareKey: string | undefined;
  }
  export interface AppContext {
    clientToken?: string;
    operatorInfo?: OperatorInfo;
    companyInfo?: any;
    keyUnit?: KeyUnit;
    userKeyChain?: PlainUserKeyChain; // 用户秘钥链
    dataEncryptor: any | undefined;
  }
  
  const base = window.microApp?.getData() || {};
  export function getBase() {
    return base;
  }
  
  export function getAppContext(): AppContext {
    return getBase().appContext || {};
  }
  
  export function getUser() {
    return (getAppContext() || {}).operatorInfo;
  }
  
  export function getDataEncryptor() {
    return getAppContext().dataEncryptor;
  }
  
  export async function requireLogin() {
    getBase().bus.$emit('tokenError');
  }
  
  export async function getLanguage() {
    return getBase().get('lang');
  }
  