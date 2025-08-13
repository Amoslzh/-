import DOMPurify from 'dompurify'

/**
 * 清理注入脚本，会修改源数据，不要提供有循环引用的数据，会死循环，也不能JSON序列化
 */
export function clean<T>(data: T): T {
  try {
    const type = typeof data
    if (type === 'string') {
      return DOMPurify.sanitize(data)
    } else if (data instanceof Array) {
      return data.map(clean) as any
    } else if (type === 'object' && data) {
      const keys = Object.keys(data)
      for (const key of keys) {
        (<any>data)[key] = clean((<any>data)[key])
      }
      return data
    } else {
      return data
    }
  } catch (err) {
    console.error('clean error------' + err)
    return data 
  }
 
}
