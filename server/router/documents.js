const Router = require('@koa/router')
const router = new Router()
const crypto = require('crypto')
const { verify, sign } = require('../utils/jwt.js')

const {
  findContent,
  getOwnedDocumentList,
  getCollaboratedDocumentList,
  createDocument,
  deleteDocument,
  renameDocument,
  duplicateDocument,
  getDocumentForDownload, shareDocumentToken, fineToken, isUserCollaborator,
  addCollaborator,
} = require('../controllers/Documents')
const jwt = require('jsonwebtoken')

// 1. 定义一个高密度的字符集 (URL 安全)
// 包含大小写字母、数字 (62个字符)，比 Base64 少了 + 和 /
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
// 或者更短但更安全的 Base62 (同上) 或 Base58 (排除 0, O, I, l 等易混淆字符)
// const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'; // Base58

function generateShortToken (length = 8) {
  let result = ''
  const bytes = crypto.randomBytes(length) // 生成 length 个随机字节

  // 将每个字节映射到字符集中的一个字符
  // 注意：这里简单取模可能会引入轻微偏差，但对于分享Token通常可接受
  // 更精确的方法是拒绝采样 (rejection sampling)，但更复杂
  for (let i = 0; i < length; i++) {
    result += chars[bytes[i] % chars.length]
  }
  return result
}

// 使用示例
//const shortToken = generateShortToken(8); // 生成 8 个字符的 Token
//console.log(shortToken); // 输出类似: "aB3xK9mP"

router.prefix('/doc') // 路由前缀，所有路由都以 /doc 开头

// 获取文档内容
router.post('/getContent', verify(), async (ctx) => {
  // 获取请求携带的数据
  const { fileId } = ctx.request.body

  // 参数校验
  if (!fileId) {
    ctx.body = {
      code: '0',
      message: '文件ID不能为空',
    }
    return
  }

  console.log('获取文档内容 - 文件ID:', fileId)

  try {
    const res = await findContent({ fileId })
    console.log('文档内容查询结果：', res)
    if (res && res.length > 0 && res[0].content) {
      ctx.body = {
        code: '1', // 成功状态码
        message: '内容查询成功',
        content: res[0].content, // 返回字符串格式的文档内容（JSON字符串）
        y_state: res[0].y_state, // 返回Yjs状态
        success: true, // 添加 success 字段
      }
    } else {
      ctx.body = {
        code: '0',
        message: '文档不存在或内容为空',
        content: null,
        success: false,
      }
    }
  } catch (error) {
    console.error('获取文档内容出错:', error)
    ctx.body = {
      code: '-1',
      message: '查询失败: ' + error.message,
      content: null,
      success: false,
    }
  }
})

// 获取文档基本信息
router.post('/getDocInfo', async (ctx) => {
  const { fileId } = ctx.request.body
  // 参数校验
  if (!fileId) {
    ctx.body = {
      code: '0',
      message: '文件ID不能为空',
    }
    return
  }
  try {
    const res = await fineToken({ fileId })
    if (res && res.length > 0) {
      ctx.body = {
        code: '1',
        message: '获取文档信息成功',
        doc_name: res[0].doc_name,
        share_token: res[0].share_token,
      }
    }
  } catch (error) {
    console.log('获取文档信息失败:', error)
    ctx.body = {
      code: '-1',
      message: '获取文档信息失败: ',
    }
  }

})

router.post('/joinCollaboration', verify(), async (ctx) => {
  const { fileId, collaboratorId, role } = ctx.request.body

  try {
    const isCollab = await isUserCollaborator(collaboratorId, fileId)
    if (isCollab) {
      ctx.body = {
        code: '0',
        message: '您已是该文档协作者，无需重复加入',
      }

    } else {
      const addCollab = await addCollaborator({ fileId, collaboratorId, role })
      if (addCollab.success) {
        ctx.body = {
          code: '1',
          message: '加入协作成功',
        }
      }
    }
  } catch (error) {
    ctx.body = {
      code: '-1',
      message: '加入协作失败: ',
    }
    console.log('加入协作失败:', error)
  }
})

// 获取拥有文档列表
router.post('/getOwnList', verify(), async (ctx) => {
  try {
    // 从JWT中获取用户ID
    const access_token = ctx.headers.authorization
    const decoded = jwt.verify(access_token, 'ColabDocs')

    const userId = decoded.id

    console.log('获取文档列表 - 用户ID:', userId)

    // 查询用户的文档列表 - 分别获取拥有的和协作的文档
    const ownedDocs = await getOwnedDocumentList(userId)

    ctx.body = {
      code: '1',
      message: '获取文档列表成功',
      data: ownedDocs,        // 用户拥有的文档
    }
  } catch (error) {
    console.error('获取文档列表失败:', error)
    ctx.body = {
      code: '-1',
      message: '获取拥有文档列表失败: ' + error.message,
    }
  }
})

// 获取拥有文档列表
router.post('/getColList', verify(), async (ctx) => {
  try {
    // 从JWT中获取用户ID
    const access_token = ctx.headers.authorization
    const decoded = jwt.verify(access_token, 'ColabDocs')

    const userId = decoded.id

    console.log('获取文档列表 - 用户ID:', userId)

    const collaboratedDocs = await getCollaboratedDocumentList(userId)
    console.log(collaboratedDocs)

    // 判断数组是否为空
    if (!collaboratedDocs || collaboratedDocs.length === 0) {
      ctx.body = {
        code: '1',
        message: '暂未加入任何协作文档',
        data: collaboratedDocs,    // 用户作为协作者的文档
      }
      return
    }

    ctx.body = {
      code: '1',
      message: '获取协作文档列表成功',
      data: collaboratedDocs,    // 用户作为协作者的文档
    }
  } catch (error) {
    console.error('获取协作文档列表失败:', error)
    ctx.body = {
      code: '-1',
      message: '获取协作文档列表失败: ' + error.message,
    }
  }
})

// 创建文档
router.post('/create', verify(), async (ctx) => {
  const { name } = ctx.request.body

  // 参数校验
  if (!name || !name.trim()) {
    ctx.body = {
      code: '0',
      message: '文档名称不能为空',
    }
    return
  }

  try {
    // 从JWT中获取用户ID
    const access_token = ctx.headers.authorization
    const decoded = jwt.verify(access_token, 'ColabDocs')

    const userId = decoded.id

    console.log('创建文档 - 用户ID:', userId, '文档名:', name)

    // 创建文档
    const result = await createDocument({
      name: name.trim(),
      userId,
    })

    ctx.body = {
      code: '1',
      message: '文档创建成功',
      data: {
        documentId: result.documentId,
      },
    }
  } catch (error) {
    console.error('创建文档失败:', error)
    ctx.body = {
      code: '-1',
      message: '创建文档失败: ' + error.message,
    }
  }
})

// 删除文档
router.post('/delete', verify(), async (ctx) => {
  const { fileId } = ctx.request.body

  // 参数校验
  if (!fileId) {
    ctx.body = {
      code: '0',
      message: '文件ID不能为空',
    }
    return
  }

  try {
    // 从JWT中获取用户ID
    const access_token = ctx.headers.authorization
    const decoded = jwt.verify(access_token, 'ColabDocs')

    const userId = decoded.id

    console.log('删除文档 - 文件ID:', fileId, '用户ID:', userId)

    // 删除文档
    const result = await deleteDocument({
      fileId,
      userId,
    })

    ctx.body = {
      code: '1',
      message: '文档删除成功',
      data: result,
    }
  } catch (error) {
    console.error('删除文档失败:', error)
    ctx.body = {
      code: '-1',
      message: error.message || '删除文档失败',
    }
  }
})

// 重命名文档
router.post('/rename', verify(), async (ctx) => {
  const { fileId, newName } = ctx.request.body

  // 参数校验
  if (!fileId || !newName || !newName.trim()) {
    ctx.body = {
      code: '0',
      message: '参数不完整',
    }
    return
  }

  try {
    // 从JWT中获取用户ID
    const access_token = ctx.headers.authorization
    const decoded = jwt.verify(access_token, 'ColabDocs')

    const userId = decoded.id

    console.log('重命名文档 - 文件ID:', fileId, '新名称:', newName)

    // 重命名文档
    const result = await renameDocument({
      fileId,
      newName: newName.trim(),
      userId,
    })

    ctx.body = {
      code: '1',
      message: '重命名成功',
      data: result,
    }
  } catch (error) {
    console.error('重命名文档失败:', error)
    ctx.body = {
      code: '-1',
      message: error.message || '重命名失败',
    }
  }
})

// 复制文档
router.post('/duplicate', verify(), async (ctx) => {
  const { fileId, newName } = ctx.request.body

  // 参数校验
  if (!fileId || !newName || !newName.trim()) {
    ctx.body = {
      code: '0',
      message: '参数不完整',
    }
    return
  }

  try {
    // 从JWT中获取用户ID
    const access_token = ctx.headers.authorization
    const decoded = jwt.verify(access_token, 'ColabDocs')

    const userId = decoded.id

    console.log('复制文档 - 原文件ID:', fileId, '新名称:', newName)

    // 复制文档
    const result = await duplicateDocument({
      fileId,
      newName: newName.trim(),
      userId,
    })

    ctx.body = {
      code: '1',
      message: '文档复制成功',
      data: {
        documentId: result.documentId,
      },
    }
  } catch (error) {
    console.error('复制文档失败:', error)
    ctx.body = {
      code: '-1',
      message: error.message || '复制文档失败',
    }
  }
})

// 生成token存入数据库供前端使用
router.post('/shareToken', verify(), async (ctx) => {
  const { fileId } = ctx.request.body
  // 参数校验
  if (!fileId) {
    ctx.body = {
      code: '0',
      message: '文件ID不能为空',
    }
    return
  }
  // 随机生成的token
  try {
    const share_token = generateShortToken(8)
    const result = await shareDocumentToken({ share_token, fileId })
    if (result.affectedRows === 1) {
      ctx.body = {
        code: '1',
        message: '生成分享链接成功',
        share_token,
      }
    }
  } catch (error) {
    console.log('生成分享链接失败:', error)
    ctx.body = {
      code: '-1',
      message: '生成分享链接失败',
    }
  }

})

// 查询文档token
router.post('/findToken', verify(), async (ctx) => {
  const { fileId } = ctx.request.body
  // 参数校验
  if (!fileId) {
    ctx.body = {
      code: '0',
      message: '文件ID不能为空',
    }
    return
  }
  try {
    const result = await fineToken({ fileId })
    if (result && result.length > 0) {
      ctx.body = {
        code: '1',
        message: '查询成功',
        share_token: result[0].share_token,
      }
    }
  } catch {
    ctx.body = {
      code: '-1',
      message: '查询失败',
    }
  }

})

// 下载文档
router.post('/download', verify(), async (ctx) => {
  const { fileId } = ctx.request.body

  // 参数校验
  if (!fileId) {
    ctx.body = {
      code: '0',
      message: '文件ID不能为空',
    }
    return
  }

  try {
    // 从JWT中获取用户ID
    const access_token = ctx.headers.authorization
    const decoded = jwt.verify(access_token, 'ColabDocs')

    const userId = decoded.id

    console.log('下载文档 - 文件ID:', fileId)

    // 获取文档内容
    const document = await getDocumentForDownload({
      fileId,
      userId,
    })

    // 将JSON内容转换为Markdown或其他格式
    // 这里简单地返回JSON内容，实际使用时可以根据需要转换格式
    const content = JSON.stringify(JSON.parse(document.content), null, 2)
    console.log(content)

    // 设置响应头
    ctx.set('Content-Type', 'application/json')
    ctx.set('Content-Disposition',
      `attachment; filename="${document.doc_name}.json"`)

    // 返回文件内容
    ctx.body = content
  } catch (error) {
    console.error('下载文档失败:', error)
    ctx.body = {
      code: '-1',
      message: error.message || '下载文档失败',
    }
  }
})

module.exports = router