import localforage from 'localforage'

// Configure localforage for better IndexedDB usage
localforage.config({
  name: 'ATStudentSuite',
  version: 1.0,
  storeName: 'app_data',
  description: 'AT Student Suite offline storage'
})

/**
 * Generic cache service using IndexedDB via localforage.
 * Provides offline-first data persistence with background sync capabilities.
 */

export async function saveToCache<T>(key: string, data: T): Promise<void> {
  try {
    await localforage.setItem(key, data)
  } catch (error) {
    console.error(`Failed to save ${key} to cache:`, error)
  }
}

export async function getFromCache<T>(key: string): Promise<T | null> {
  try {
    return await localforage.getItem<T>(key)
  } catch (error) {
    console.error(`Failed to get ${key} from cache:`, error)
    return null
  }
}

export async function removeFromCache(key: string): Promise<void> {
  try {
    await localforage.removeItem(key)
  } catch (error) {
    console.error(`Failed to remove ${key} from cache:`, error)
  }
}

export async function clearCache(): Promise<void> {
  try {
    await localforage.clear()
  } catch (error) {
    console.error('Failed to clear cache:', error)
  }
}

/**
 * Cache with expiration support.
 * Stores data with timestamp and checks expiration on retrieval.
 */
interface CacheItem<T> {
  data: T
  timestamp: number
  ttl: number // Time to live in milliseconds
}

export async function saveWithExpiration<T>(
  key: string, 
  data: T, 
  ttlMs: number = 5 * 60 * 1000 // Default 5 minutes
): Promise<void> {
  const item: CacheItem<T> = {
    data,
    timestamp: Date.now(),
    ttl: ttlMs
  }
  
  await saveToCache(key, item)
}

export async function getWithExpiration<T>(key: string): Promise<T | null> {
  try {
    const item = await localforage.getItem<CacheItem<T>>(key)
    
    if (!item) return null
    
    const isExpired = Date.now() - item.timestamp > item.ttl
    if (isExpired) {
      await removeFromCache(key)
      return null
    }
    
    return item.data
  } catch (error) {
    console.error(`Failed to get ${key} with expiration:`, error)
    return null
  }
}

/**
 * Optimistic update helper.
 * Updates cache immediately for better UX, then syncs with server.
 */
export async function optimisticUpdate<T>(
  key: string,
  updateFn: (current: T | null) => T,
  serverSync: () => Promise<T>
): Promise<T> {
  // Get current cached data
  const currentData = await getFromCache<T>(key)
  
  // Apply optimistic update
  const optimisticData = updateFn(currentData)
  await saveToCache(key, optimisticData)
  
  try {
    // Sync with server
    const serverData = await serverSync()
    await saveToCache(key, serverData)
    return serverData
  } catch (error) {
    // Revert on error
    await saveToCache(key, currentData)
    throw error
  }
}