import { useEffect, useState } from 'react'
import { Button, Modal, Space } from 'antd'
import type { FileItem } from '@/pages/Doc/type.ts'
import { Icon } from '@/components/Icon.tsx'
import { cn } from '@/utils/utils.ts'
import { ClipboardCheck, ClipboardX } from 'lucide-react'
import axios from '@/api'

interface ShareDialogProps {
  file: FileItem
  isOpen: boolean
  onClose: () => void
}

const ShareDialog = ({ file, isOpen, onClose }: ShareDialogProps) => {
  const [shareUrl, setShareUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isCopied, setIsCopied] = useState<boolean | undefined>(undefined)
  const [createInfo, setCreateInfo] = useState('')

  // 检测是否已有分享链接
  useEffect(() => {
    const token = async () =>{
      const res = await axios.post('/doc/findToken', { fileId: file.id })
      if(res.data.code === '1' && res.data.share_token){
        const token = res.data.share_token
        const url = `${window.location.origin}/share/${file.id}?share_token=${token}`
        setShareUrl(url)
      }
    }
    token()
  }, [file])

  const onSubmit = async () => {
    setIsCopied(undefined)
    setIsLoading(true)
    // 模拟生成链接
    try {
      const response = await axios.post('/doc/shareToken', { fileId: file.id })
      if (response && response.data) {
        const token = response.data.share_token
        const url = `${window.location.origin}/share/${file.id}?share_token=${token}`
        setShareUrl(url)
        setIsLoading(false)
        setCreateInfo('')
      }
    } catch (error: any) {
      setIsLoading(false)
      setShareUrl('')
      setCreateInfo('创建分享链接失败，请重试！')
    }
  }

  const handleCopyLink = async () => {
    if (shareUrl) {
      try {
        await navigator.clipboard.writeText(shareUrl)
        setIsCopied(true)
      } catch (error) {
        console.error('复制失败:', error)
        setIsCopied(false)
      }
    }
  }


  return (
    <Modal
      title="分享文档"
      open={isOpen}
      onCancel={onClose}
      width={544} // sm:max-w-lg 约等于 544px
      centered
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={isLoading}
          onClick={onSubmit}
          icon={isLoading ? null : undefined}
        >
          {shareUrl ? '重新生成链接' : '创建分享链接'}
        </Button>,
      ]}
    >
      {/* 描述文字 */}
      <p className="text-gray-500 text-sm mb-2">
        创建分享链接，让其他人可以访问您的文档
      </p>
      <p className="text-red-500 text-xs mb-4">
        请注意：每次创建链接后，上一个链接将会作废
      </p>

      <Space direction="vertical" className="w-full" size={16}>
        {/* 文件信息 */}
        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
          <Icon
            name="FileText"
            className={cn('h-8 w-8', 'text-blue-500')}
          />
          <div>
            <p className="font-medium text-gray-900">{file.name}</p>
            <p className="text-sm text-gray-500">文档</p>
          </div>
        </div>

        {createInfo && (
          <p
            className="text-xs text-red-500 mb-4"
          >
            {createInfo}
          </p>
        )}

        {/* 分享链接显示 */}
        {shareUrl && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-medium text-green-800">
                分享链接已生成
              </div>
              {isCopied !== undefined && (isCopied ?
                  <div className="flex items-center text-s text-green-600">
                    <ClipboardCheck className="mr-1 h-4 w-4"/>
                    <span>链接已复制到剪贴板</span>
                  </div>
                  :
                  <div className="flex items-center text-s text-red-600">
                    <ClipboardX className="mr-1 h-4 w-4"/>
                    <span>复制失败，请手动选择链接进行复制</span>
                  </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              {/* 链接容器 */}
              <div className="relative flex-1 min-w-0 bg-green-100 rounded">
                <div className="px-2 py-1.5 overflow-x-auto scrollbar-hide">
                  <span
                    className="text-xs text-green-600 font-mono whitespace-nowrap">
                    {shareUrl}
                  </span>
                </div>
                {/* 阴影效果，提示可滚动 */}
                <div
                  className="absolute inset-y-0 right-0 w-8 rounded bg-gradient-to-l from-green-200 to-transparent pointer-events-none" />
              </div>
              {/* 复制按钮 */}
              <Button
                size="small"
                type="primary"
                onClick={handleCopyLink}
                className="h-[1.99rem] flex-shrink-0 bg-green-600 hover:bg-green-700 border-green-600"
                icon={<Icon name="Copy" className="h-3 w-3"/>}
              >
                复制
              </Button>
            </div>
          </div>
        )}
      </Space>
    </Modal>
  )
}

export default ShareDialog