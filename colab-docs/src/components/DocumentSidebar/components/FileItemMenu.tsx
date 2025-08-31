import React, { useEffect, useRef } from 'react'
import { Icon } from '@/components/Icon.tsx'
import { cn } from '@/utils/utils.ts'
import { useMenuStore } from '@/stores/menuStore.ts'


// 全局菜单组件
export const GlobalFileMenu: React.FC = () => {
  const { isVisible, position, targetFile, callbacks, hideMenu } = useMenuStore()
  const menuRef = useRef<HTMLDivElement>(null)

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current) return
      if (!menuRef.current.contains(event.target as Node)) {
        hideMenu()
      }
    }

    if (isVisible) {
      // 延迟添加事件，避免立即触发
      setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside)
      }, 0)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isVisible, hideMenu])

  if (!isVisible || !position || !targetFile) return null

  // 边界检测，防止菜单超出视口
  const adjustPosition = () => {
    const menuWidth = 180
    const menuHeight = 220
    let { x, y } = position

    if (x + menuWidth > window.innerWidth) {
      x = window.innerWidth - menuWidth - 10
    }
    if (y + menuHeight > window.innerHeight) {
      y = window.innerHeight - menuHeight - 10
    }

    return { x, y }
  }

  const adjustedPosition = adjustPosition()

  const menuItems = [
    {
      icon: 'Share2',
      label: '分享',
      action: () => callbacks.onShare?.(targetFile),
      show: !!callbacks.onShare,
      className: 'text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20',
    },
    {
      icon: 'Download',
      label: '下载',
      action: () => callbacks.onDownload?.(targetFile),
      show: !!callbacks.onDownload && targetFile.type === 'file',
      className: 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20',
    },
    {
      icon: 'Pencil',
      label: '重命名',
      action: () => callbacks.onRename?.(targetFile),
      show: !!callbacks.onRename,
      className: 'text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-800',
    },
    {
      icon: 'Copy',
      label: '复制为副本',
      action: () => callbacks.onDuplicate?.(targetFile),
      show: !!callbacks.onDuplicate,
      className: 'text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800',
    },
    {
      icon: 'Trash',
      label: '删除',
      action: () => callbacks.onDelete?.(targetFile),
      show: !!callbacks.onDelete,
      className: 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20',
      divider: true,
    },
  ].filter((item) => item.show)

  const handleMenuItemClick = (action: () => void) => (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    action()
    hideMenu()
  }

  return (
    <div
      ref={menuRef}
      className="fixed z-[9999] bg-white dark:bg-slate-800 shadow-lg rounded-lg border border-gray-200 dark:border-slate-700 py-1 min-w-[180px] animate-in fade-in zoom-in-95 duration-100"
      style={{
        left: `${adjustedPosition.x}px`,
        top: `${adjustedPosition.y}px`,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {menuItems.map((item, index) => (
        <div key={item.label}>
          {item.divider && index > 0 && (
            <div className="border-t border-gray-200 dark:border-slate-700 my-1" />
          )}
          <button
            className={cn(
              'cursor-pointer w-full text-left px-3 py-2 text-sm flex items-center transition-colors',
              'dark:text-slate-300 dark:hover:text-white',
              item.className,
            )}
            onClick={handleMenuItemClick(item.action)}
          >
            <Icon name={item.icon as any} className="h-4 w-4 mr-2" />
            {item.label}
          </button>
        </div>
      ))}
    </div>
  )
}
