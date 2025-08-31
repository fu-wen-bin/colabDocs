import React, { useCallback, useEffect, useState } from 'react'
import { Icon } from '@/components/Icon'
import { cn } from '@/utils/utils.ts'
import { useSidebar } from '@/stores/sidebarStore.ts'
import type { FileItem } from '@/pages/Doc/type.ts'
import axios from '@/api'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'
import { useEditorStore } from '@/stores/editorStore.ts'
import { useMenuStore } from '@/stores/menuStore.ts'

interface SharedDocumentsProps {
  onShare: (file: FileItem) => void
  onDelete: (file: FileItem) => void
  onRename: (file: FileItem) => void
  onDuplicate: (file: FileItem) => void
  onDownload: (file: FileItem) => void
}

const SharedDocuments = ({
  onShare,
  onDelete,
  onRename,
  onDuplicate,
  onDownload,
}: SharedDocumentsProps) => {
  const [sharedDocs, setSharedDocs] = useState<FileItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isExpanded = useSidebar(state => state.isExpanded)
  const onToggle = useSidebar(state => state.onToggle)
  const setFileId = useEditorStore(state => state.setFileId)
  const navigate = useNavigate()
  const fileId = useEditorStore((state) => state.fileId)
  const { showMenu, hideMenu } = useMenuStore()

  // 加载分享文档
  const loadSharedDocuments = useCallback(async () => {
    if (!isExpanded) return // 只有展开时才加载

    setLoading(true)
    setError(null)

    try {
      const response = await axios.post('/doc/getColList')
      if (response.data?.code === '1') {
        // 接收后端返回的数据转换为前端需要的格式
        console.log(response.data)
        const sharedFileList = response.data.data.map((doc: any) => ({
          id: doc.id,
          name: doc.doc_name,
          type: 'file' as const,
          created_at: doc.created_at,
          updated_at: doc.updated_at,
        }))
        setSharedDocs(sharedFileList)
        if(response.data.message === '获取协作文档列表成功') {
          toast.success(response.data.message)
        }else{
          toast('暂未加入任何协作文档', { icon: '📂' })
        }
      }
    } catch (error) {
      toast.error('获取失败，请检查网络或重试')
      console.error('获取协作文件列表失败:', error)
    } finally {
      setLoading(false)
    }
  }, [isExpanded])

  // 当展开状态改变时加载数据
  useEffect(() => {
    loadSharedDocuments()
  }, [loadSharedDocuments])

  return (
    <div className="border-t border-gray-200">
      {/* 标题栏 */}
      <div
        className="flex items-center justify-between p-2 cursor-pointer hover:bg-gray-50"
        onClick={onToggle}
      >
        <h4 className="text-sm font-medium flex items-center text-gray-700">
          <Icon name={isExpanded ? 'ChevronDown' : 'ChevronRight'}
                className="h-4 w-4 mr-1"/>
          <Icon name="Share2" className="h-4 w-4 mr-1 text-purple-600"/>
          分享文档
          {sharedDocs.length > 0 && (
            <span
              className="ml-1 text-xs bg-purple-100 text-purple-600 px-1.5 py-0.5 rounded-full">
              {sharedDocs.length}
            </span>
          )}
        </h4>

        {isExpanded && (
          <button
            className="p-1 rounded hover:bg-gray-100 text-gray-500 hover:text-purple-500 transition-colors"
            onClick={(e) => {
              e.stopPropagation()
              loadSharedDocuments()
            }}
            title="刷新"
          >
            <Icon name="RefreshCw" className="h-3 w-3"/>
          </button>
        )}
      </div>

      {/* 内容区域 */}
      {isExpanded && (
        <div className="pb-2">
          {loading && (
            <div
              className="flex items-center justify-center py-4 text-sm text-gray-500">
              <Icon name="Loader" className="h-4 w-4 animate-spin mr-2"/>
              加载中...
            </div>
          )}

          {error && <div
            className="px-4 py-2 text-sm text-red-500 text-center">{error}</div>}

          {!loading && !error && sharedDocs.length === 0 && (
            <div
              className="px-4 py-4 text-sm text-gray-500 text-center">暂无分享文档</div>
          )}

          {!loading && !error && sharedDocs.length > 0 && (
            <div className="space-y-1">
              {sharedDocs.map((doc) => {
                // 判断当前文档是否被选中
                const isSelected = doc.id === fileId

                return (
                  <div
                    key={doc.id}
                    className={cn(
                      'mx-2 px-2 py-2 rounded-md cursor-pointer relative',
                      'group',
                      isSelected
                        ? 'bg-purple-50 border border-purple-200'
                        : 'hover:bg-purple-50 border border-transparent hover:border-purple-200 transition-all',
                    )}
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation()
                      hideMenu() // 点击文件时关闭菜单
                      setFileId(doc.id)
                      // 导航到文档编辑页面
                      navigate(`/doc?fileId=${doc.id}`)
                    }}
                  >
                    <div className="flex items-start space-x-2">
                      {/* 文档图标 */}
                      <Icon
                        name="FileText"
                        className="h-4 w-4 mt-0.5 flex-shrink-0 text-purple-500"
                      />

                      {/* 文档信息 */}
                      <div className="flex-1 min-w-0 mr-3">
                        {/* 文件名显示 */}
                        <span
                          className={cn(
                            'block truncate font-medium transition-all duration-300',
                            isSelected
                              ? 'text-blue-700 dark:text-blue-300 font-medium'
                              : 'text-slate-700 dark:text-slate-300 group-hover:text-blue-700 dark:group-hover:text-blue-300',
                          )}
                        >
                          {doc.name}
                        </span>
                      </div>

                      {/* 快捷操作按钮 - 三个点菜单 */}
                      <div
                        className={cn(
                          'flex items-center space-x-1 opacity-0 group-hover:opacity-100',
                          'transition-all duration-300 transform translate-x-2 group-hover:translate-x-0',
                          'z-[100]',
                        )}
                      >
                        <button
                          className="p-1 cursor-pointer bg-none rounded-full dark:hover:bg-slate-700 text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-300 transition-colors"
                          onClick={(e) => {
                            e.stopPropagation()
                            const rect = e.currentTarget.getBoundingClientRect()
                            showMenu(
                              doc,
                              { x: rect.right + 5, y: rect.top },
                              { onShare, onDelete, onRename, onDuplicate, onDownload }
                            )
                          }}
                          title="更多操作"
                        >
                          <Icon name="EllipsisVertical" className="h-4 w-4" />
                        </button>
                      </div>

                      {/* 选中状态的光晕效果 */}
                      {isSelected && (
                        <div
                          className={cn(
                            'absolute inset-0 rounded-lg pointer-events-none',
                            'bg-blue-500/5 dark:bg-blue-400/8',
                          )}
                        />
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default SharedDocuments
