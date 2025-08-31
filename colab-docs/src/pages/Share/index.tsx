import axios, { authUtils } from '@/api'
import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { toast } from 'react-hot-toast'
import ShareInvitationDialog from './components/ShareInvitationDialog.tsx'

export default function Share () {
  const params = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [isDialogOpen, setIsDialogOpen] = useState(true)
  const [isLoading, setIsLoading] = useState(false)

  // 获取文件信息，用户信息
  const fileId = params.fileId
  const token = searchParams.get('share_token')
  const collaboratorId = authUtils.getUser()?.id
  const [fileName, setFileName] = useState('')

  useEffect(() => {
    const findName = async () => {
      if (!fileId || !token) {
        console.log('无效的分享链接')
      }
      try {
        const res = await axios.post('/doc/getDocInfo', { fileId })
        if (res.data.code === '1') {
          console.log('获取文件信息成功', res.data)
          if (res.data.share_token !== token) {
            toast.error('分享链接密钥已失效')
            navigate('/doc')
            return
          }
          setFileName(res.data.doc_name)
        }
      } catch (err) {
        console.log('获取文件信息失败', err)
        toast.error('协作文件不存在或已被删除')
      }
    }
    findName()
  }, [token, fileId, navigate])

  const handleConfirm = async () => {
    setIsLoading(true)
    try {
      // TODO: 调用API将用户添加为协作者
      const res = await axios.post('/doc/joinCollaboration', {
        fileId, collaboratorId, role: 'editor',
      })
      if (res.data.code === '1') {
        console.log(`用户 ${collaboratorId} 正在加入文件 ${fileId} 的协作`)
        toast.success('成功加入协作！正在跳转到文档...')
        // 模拟API调用延迟后跳转
        setTimeout(() => {
          navigate(`/doc?fileId=${fileId}`)
        }, 1500)
      } else if (res.data.code === '0') {
        toast.error(res.data.message || '您已是该文档的协作者，无需重复加入')
        setIsLoading(false)
        return
      }
      setIsLoading(false)
      return

    } catch (error) {
      toast.error('加入协作失败，请重试')
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    setIsDialogOpen(false)
    toast('您已取消加入协作', { icon: '🔗' })
    navigate('/doc')
  }

  return (
    <div
      className="w-full h-screen bg-gray-100 flex items-center justify-center">
      <ShareInvitationDialog
        isOpen={isDialogOpen}
        onClose={handleClose}
        onConfirm={handleConfirm}
        isLoading={isLoading}
        fileName={fileName}
      />
    </div>
  )
}