import { MessageService } from '../services/messageService'
import { AppError } from '../middleware/errorHandler'

export class CleanupJob {
  private messageService: MessageService

  constructor() {
    this.messageService = new MessageService()
  }

  /**
   * 古いストリーミングメッセージをクリーンアップ
   * デフォルトでは30分以上前の進行中ストリーミングを削除
   */
  async cleanupOrphanedStreams(olderThanMinutes: number = 30): Promise<{
    cleanedCount: number;
    timestamp: Date;
  }> {
    try {
      const cleanedCount = await this.messageService.cleanupOrphanedStreamingMessages(olderThanMinutes)
      const timestamp = new Date()

      if (cleanedCount > 0) {
        console.log(`[CleanupJob] Cleaned ${cleanedCount} orphaned streaming messages at ${timestamp.toISOString()}`)
      }

      return { cleanedCount, timestamp }
    } catch (error) {
      console.error('[CleanupJob] Error during cleanup:', error)
      throw new AppError('Cleanup job failed', 500, error)
    }
  }

  /**
   * 定期的なクリーンアップを開始
   * デフォルトでは5分ごとに実行
   */
  startPeriodicCleanup(intervalMinutes: number = 5, olderThanMinutes: number = 30): NodeJS.Timeout {
    console.log(`[CleanupJob] Starting periodic cleanup every ${intervalMinutes} minutes`)

    // 初回実行
    this.cleanupOrphanedStreams(olderThanMinutes).catch(error => {
      console.error('[CleanupJob] Initial cleanup failed:', error)
    })

    // 定期実行
    const interval = setInterval(async () => {
      try {
        await this.cleanupOrphanedStreams(olderThanMinutes)
      } catch (error) {
        console.error('[CleanupJob] Periodic cleanup failed:', error)
      }
    }, intervalMinutes * 60 * 1000)

    return interval
  }

  /**
   * 定期クリーンアップを停止
   */
  stopPeriodicCleanup(interval: NodeJS.Timeout): void {
    clearInterval(interval)
    console.log('[CleanupJob] Periodic cleanup stopped')
  }
}

// シングルトンインスタンス
export const cleanupJob = new CleanupJob()