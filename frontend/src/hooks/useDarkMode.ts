'use client'

import { useState, useEffect } from 'react'

export const useDarkMode = () => {
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [isSystemDark, setIsSystemDark] = useState(false)
  const [isManualOverride, setIsManualOverride] = useState(false)

  useEffect(() => {
    // localStorage から保存された設定を読み込み
    const savedTheme = localStorage.getItem('theme')
    const savedIsManualOverride = localStorage.getItem('isManualOverride') === 'true'
    
    // システムのダークモード設定を検出
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    setIsSystemDark(mediaQuery.matches)
    
    // 初期値を設定（手動設定が優先、なければシステム設定）
    if (savedIsManualOverride && savedTheme) {
      setIsDarkMode(savedTheme === 'dark')
      setIsManualOverride(true)
    } else {
      setIsDarkMode(mediaQuery.matches)
      setIsManualOverride(false)
    }
    
    // システム設定の変更を監視（手動オーバーライドが無効の場合のみ）
    const handleChange = (e: MediaQueryListEvent) => {
      setIsSystemDark(e.matches)
      if (!isManualOverride) {
        setIsDarkMode(e.matches)
      }
    }

    mediaQuery.addEventListener('change', handleChange)
    
    // クリーンアップ
    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [isManualOverride])

  // ダークモード状態が変更されたときにHTML属性を更新
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light')
  }, [isDarkMode])

  // 手動でダークモードを切り替える関数
  const toggleDarkMode = () => {
    const newMode = !isDarkMode
    setIsDarkMode(newMode)
    setIsManualOverride(true)
    
    // localStorage に保存
    localStorage.setItem('theme', newMode ? 'dark' : 'light')
    localStorage.setItem('isManualOverride', 'true')
  }

  // システム設定に戻す関数
  const resetToSystemTheme = () => {
    setIsDarkMode(isSystemDark)
    setIsManualOverride(false)
    
    // localStorage から削除
    localStorage.removeItem('theme')
    localStorage.removeItem('isManualOverride')
  }

  return {
    isDarkMode,
    isSystemDark,
    isManualOverride,
    setIsDarkMode,
    toggleDarkMode,
    resetToSystemTheme,
  }
}