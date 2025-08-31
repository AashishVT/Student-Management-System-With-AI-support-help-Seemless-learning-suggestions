/**
 * Offline sync queue for handling network failures.
 * Queues operations when offline and syncs when connection is restored.
 */

import { saveToCache, getFromCache } from '@/services/cache'

interface QueueItem {
  id: string
  operation: 'create' | 'update' | 'delete'
  resource: 'student' | 'course' | 'assignment'
  data: any
  timestamp: number
  retries: number
}

class OfflineSyncQueue {
  private queue: QueueItem[] = []
  private isProcessing = false
  private maxRetries = 3

  async init() {
    // Load existing queue from cache
    const cachedQueue = await getFromCache<QueueItem[]>('syncQueue')
    if (cachedQueue) {
      this.queue = cachedQueue
    }

    // Listen for online events to process queue
    window.addEventListener('online', this.processQueue.bind(this))
    
    // Process queue if already online
    if (navigator.onLine) {
      await this.processQueue()
    }
  }

  /**
   * Add an operation to the sync queue.
   * Used when network requests fail due to offline status.
   */
  async addToQueue(
    operation: QueueItem['operation'],
    resource: QueueItem['resource'],
    data: any
  ): Promise<void> {
    const item: QueueItem = {
      id: `${Date.now()}-${Math.random()}`,
      operation,
      resource,
      data,
      timestamp: Date.now(),
      retries: 0
    }

    this.queue.push(item)
    await this.saveQueue()
    
    console.log(`Added ${operation} ${resource} to sync queue:`, item.id)
  }

  /**
   * Process all items in the queue.
   * Called automatically when connection is restored.
   */
  async processQueue(): Promise<void> {
    if (this.isProcessing || !navigator.onLine || this.queue.length === 0) {
      return
    }

    this.isProcessing = true
    console.log(`Processing sync queue with ${this.queue.length} items`)

    const itemsToProcess = [...this.queue]
    
    for (const item of itemsToProcess) {
      try {
        await this.processItem(item)
        this.removeFromQueue(item.id)
        console.log(`Successfully synced ${item.operation} ${item.resource}:`, item.id)
      } catch (error) {
        console.error(`Failed to sync ${item.operation} ${item.resource}:`, error)
        
        // Increment retry count
        const queueIndex = this.queue.findIndex(q => q.id === item.id)
        if (queueIndex !== -1) {
          this.queue[queueIndex].retries++
          
          // Remove item if max retries exceeded
          if (this.queue[queueIndex].retries >= this.maxRetries) {
            this.removeFromQueue(item.id)
            console.error(`Max retries exceeded for ${item.operation} ${item.resource}, removing from queue`)
          }
        }
      }
    }

    await this.saveQueue()
    this.isProcessing = false
  }

  /**
   * Process a single queue item by making the appropriate API call.
   */
  private async processItem(item: QueueItem): Promise<void> {
    const { operation, resource, data } = item

    // Import api service dynamically to avoid circular dependencies
    const { api } = await import('@/services/api')

    switch (resource) {
      case 'student':
        switch (operation) {
          case 'create':
            await api.createStudent(data)
            break
          case 'update':
            await api.updateStudent(data.id, data)
            break
          case 'delete':
            await api.deleteStudent(data.id)
            break
        }
        break
        
      case 'course':
        switch (operation) {
          case 'delete':
            await api.deleteCourse(data.id)
            break
          // Add other course operations as needed
        }
        break
        
      // Add other resource types as needed
    }
  }

  private removeFromQueue(id: string): void {
    this.queue = this.queue.filter(item => item.id !== id)
  }

  private async saveQueue(): Promise<void> {
    await saveToCache('syncQueue', this.queue)
  }

  /**
   * Get current queue status for UI display.
   */
  getQueueStatus(): { pending: number; failed: number } {
    const pending = this.queue.filter(item => item.retries < this.maxRetries).length
    const failed = this.queue.filter(item => item.retries >= this.maxRetries).length
    
    return { pending, failed }
  }

  /**
   * Manually retry failed items.
   */
  async retryFailed(): Promise<void> {
    this.queue.forEach(item => {
      if (item.retries >= this.maxRetries) {
        item.retries = 0 // Reset retry count
      }
    })
    
    await this.saveQueue()
    await this.processQueue()
  }

  /**
   * Clear all items from the queue.
   */
  async clearQueue(): Promise<void> {
    this.queue = []
    await this.saveQueue()
  }
}

// Export singleton instance
export const syncQueue = new OfflineSyncQueue()

// Initialize on app start
syncQueue.init().catch(console.error)