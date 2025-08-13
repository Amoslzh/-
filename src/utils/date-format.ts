import dayjs from 'dayjs';

export default class DateFormat {
  static getYMDHM(seconds: number | undefined | null): string {
    if (seconds !== undefined && seconds !== null) {
      return dayjs.unix(seconds).format('YYYY-MM-DD HH:mm');
    }
    return '';
  }

  // 时间戳例如：1654759290807
  static getDMYHM(seconds: number | undefined | null): string {
    if (seconds !== undefined && seconds !== null) {
      return dayjs(seconds).format('DD-MM-YYYY HH:mm');
    }
    return '';
  }

  static getHM(seconds: number | undefined | null): string {
    if (seconds !== undefined && seconds !== null) {
      return dayjs.unix(seconds).format('HH:mm');
    }
    return '';
  }

  static getYMD(seconds: number | undefined | null): string {
    if (seconds !== undefined && seconds !== null) {
      return dayjs.unix(seconds).format('YYYY-MM-DD');
    }
    return '';
  }
}
