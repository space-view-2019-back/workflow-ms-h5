import SnowflakeId from 'snowflake-id'

const snowflakeId = new SnowflakeId()

/**
 * 位运算快速生成UUID
 */
export function getUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}
/**
 * 生成雪花算法id
 */
export function getSnowFlakeId(): string {
  return snowflakeId.generate()
}
