import { Button, Modal } from 'antd'
import { Icon } from '@/components/Icon.tsx'
import { cn } from '@/utils/utils.ts'

interface ShareInvitationDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  isLoading: boolean
  fileName: string 
}

const ShareInvitationDialog = ({ isOpen, onClose, onConfirm, isLoading, fileName }: ShareInvitationDialogProps) => {
  return (
    <Modal
      title="加入协作"
      open={isOpen}
      onCancel={onClose}
      width={544}
      centered
      closable={false}
      maskClosable={false}
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={isLoading}
          onClick={onConfirm}
        >
          加入协作
        </Button>,
      ]}
    >
      <p className="text-gray-500 text-sm mb-4">
        您被邀请加入此文档的协作
      </p>
      <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
        <Icon
          name="FileText"
          className={cn('h-8 w-8', 'text-blue-500')}
        />
        <div>
          {/* TODO: 从API获取真实的文档名称 */}
          <p className="font-medium text-gray-900">{fileName}</p>
          <p className="text-sm text-gray-500">文档</p>
        </div>
      </div>
    </Modal>
  )
}

export default ShareInvitationDialog

