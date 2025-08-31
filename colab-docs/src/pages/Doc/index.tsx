import { Suspense, useEffect, useMemo } from 'react'
import DocumentSidebar from '../../components/DocumentSidebar'
import { useSearchParams } from 'react-router'
import MainContainer from '@/pages/Doc/MainContainer.tsx'
import Page from '@/pages/Doc/Page.tsx'
import { useEditorStore } from '@/stores/editorStore.ts'

export default function Doc () {
  const [searchParams] = useSearchParams()
  const setFileId = useEditorStore((state) => state.setFileId)
  const cleanupEditor = useEditorStore((state) => state.cleanupEditor)

  // 从查询参数获取 fileId
  const fileId = searchParams.get('fileId')

  // 使用 useEffect 来设置 fileId，避免在渲染期间设置状态
  useEffect(() => {
    setFileId(fileId)
  }, [fileId, setFileId])

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      cleanupEditor()
    }
  }, [cleanupEditor])

  // 根据是否有 fileId 来决定渲染哪个组件
  const mainContent = useMemo(() => {
    if (fileId) {
      // 存在则渲染编辑器组件
      return <MainContainer/>
    } else {
      return <Page/>
    }
  }, [fileId])

  return (
    <div
      className="transition-all duration-300 flex h-screen bg-white dark:bg-slate-900 overflow-hidden">
      {/* 侧边栏区域 - 固定宽度设计 */}
      <Suspense>
        <DocumentSidebar/>
      </Suspense>

      {/* 主内容区域 */}
      {mainContent}

    </div>
  )
}