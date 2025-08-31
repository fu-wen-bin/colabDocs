import { create } from 'zustand'
import type { FileItem } from '@/pages/Doc/type'

interface MenuCallbacks {
  onShare?: (file: FileItem) => void
  onDelete?: (file: FileItem) => void
  onRename?: (file: FileItem) => void
  onDuplicate?: (file: FileItem) => void
  onDownload?: (file: FileItem) => void
}

interface MenuState {
  isVisible: boolean
  position: { x: number; y: number } | null
  targetFile: FileItem | null
  callbacks: MenuCallbacks

  showMenu: (
    file: FileItem,
    position: { x: number; y: number },
    callbacks: MenuCallbacks
  ) => void
  hideMenu: () => void
}

export const useMenuStore = create<MenuState>((set) => ({
  isVisible: false,
  position: null,
  targetFile: null,
  callbacks: {},

  showMenu: (file, position, callbacks) =>
    set({
      isVisible: true,
      position,
      targetFile: file,
      callbacks: callbacks || {},
    }),

  hideMenu: () =>
    set({
      isVisible: false,
      position: null,
      targetFile: null,
      callbacks: {},
    }),
}))
