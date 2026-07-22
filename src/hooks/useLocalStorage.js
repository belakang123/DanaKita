import { useState, useEffect } from 'react'

/**
 * useLocalStorage — Hook untuk sinkronisasi state dengan localStorage
 * Offline-First: semua data disimpan di device, tidak perlu server.
 *
 * @param {string} key  - kunci penyimpanan di localStorage
 * @param {*} initial   - nilai awal jika belum ada data
 */
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (e) {
      console.warn('localStorage full:', e)
    }
  }, [key, value])

  return [value, setValue]
}

export default useLocalStorage
