'use client'

import { useEffect, useState } from 'react'
import { Button, message } from 'antd'
import { DownloadOutlined, WifiOutlined, DisconnectOutlined } from '@ant-design/icons'

interface PWAInstallProps {
  className?: string
}

export default function PWAInstall({ className }: PWAInstallProps) {
  const [isOnline, setIsOnline] = useState(true)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('Service Worker registered:', registration)
          
          // Check for updates
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed') {
                  if (navigator.serviceWorker.controller) {
                    message.info('New version available! Refresh to update.')
                  }
                }
              })
            }
          })
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error)
        })
    }

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    // Check if already installed
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
    }

    // Monitor online/offline status
    const handleOnline = () => {
      setIsOnline(true)
      message.success('You are back online!')
    }

    const handleOffline = () => {
      setIsOnline(false)
      message.warning('You are offline. Some features may be limited.')
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Set initial online status
    setIsOnline(navigator.onLine)

    // Check if app is already installed
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true)
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      message.info('App installation is not available in this browser.')
      return
    }

    const result = await deferredPrompt.prompt()
    console.log('Install prompt result:', result)

    if (result.outcome === 'accepted') {
      message.success('App installed successfully!')
    } else {
      message.info('App installation cancelled.')
    }

    setDeferredPrompt(null)
  }

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        message.success('Notifications enabled!')
        
        // Subscribe to push notifications
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.ready
          if (registration.pushManager) {
            try {
              const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
              })
              console.log('Push subscription:', subscription)
              // Send subscription to server
            } catch (error) {
              console.error('Failed to subscribe to push notifications:', error)
            }
          }
        }
      } else {
        message.warning('Notifications permission denied.')
      }
    }
  }

  if (isInstalled) {
    return (
      <div className={className}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isOnline ? (
            <WifiOutlined style={{ color: '#52c41a' }} />
          ) : (
            <DisconnectOutlined style={{ color: '#ff4d4f' }} />
          )}
          <span style={{ fontSize: '12px', color: isOnline ? '#52c41a' : '#ff4d4f' }}>
            {isOnline ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className={className} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        {isOnline ? (
          <WifiOutlined style={{ color: '#52c41a' }} />
        ) : (
          <DisconnectOutlined style={{ color: '#ff4d4f' }} />
        )}
        <span style={{ fontSize: '12px', color: isOnline ? '#52c41a' : '#ff4d4f' }}>
          {isOnline ? 'Online' : 'Offline'}
        </span>
      </div>
      
      {deferredPrompt && (
        <Button
          type="primary"
          size="small"
          icon={<DownloadOutlined />}
          onClick={handleInstallClick}
        >
          Install App
        </Button>
      )}
      
      <Button
        type="default"
        size="small"
        onClick={requestNotificationPermission}
      >
        Enable Notifications
      </Button>
    </div>
  )
}
