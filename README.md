# 🚀 ColabDocs - 实时协同文档平台

<div align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Ant%20Design-0170FE?style=for-the-badge&logo=antdesign&logoColor=white" alt="Ant Design" />
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT" />
</div>

## 📝 项目简介

ColabDocs 是一个功能强大的在线协同文档平台，让多人实时编辑同一文档成为可能。无论您是远程工作团队、学生小组还是创意合作者，ColabDocs 都能为您提供流畅的协作体验。

## ✨ 核心功能

- 📄 **实时协同编辑**：多用户可同时编辑同一文档，变更即时同步
- 👆 **实时光标追踪**：查看其他用户的鼠标位置和选择区域
- 🎯 **文档管理**：轻松创建、编辑和删除文档
- 🔄 **自动保存**：编辑内容自动保存，无需担心数据丢失
- 🔗 **便捷分享**：一键分享文档链接，设置权限
- 🔒 **安全认证**：支持 JWT 和 OAuth2.0 多种登录方式

## 🛠️ 技术栈

- **前端框架**:
  - Vite + React + TypeScript 
- **编辑器**:
  - [Tiptap](https://tiptap.dev/) - 基于 ProseMirror 的富文本编辑器框架
- **协同编辑**:
  - [Hocuspocus](https://tiptap.dev/hocuspocus) - 实时协作服务器
- **UI 组件**:
  - [Ant Design](https://ant.design/) - 企业级 UI 设计语言和组件库
  - [shadcn/ui](https://ui.shadcn.com/) - 精美的 UI 组件集合
- **认证与授权**:
  - JSON Web Token (JWT)
  - OAuth 2.0

## 🚀 快速开始

### 前置条件

- Node.js (v18+)
- npm

### 安装步骤

1. 克隆仓库
```bash
git clone https://github.com/fu-wen-bin/colabDocs.git
cd colabDocs
```

2. 分别安装前后端依赖
```bash
# 分别进入colab-docs、server文件夹安装
npm install
```

3. 启动开发服务器以及node后端服务器
```bash
# 进入colab-docs文件夹启动前端服务
npm run dev

# 进入server文件夹启动后端服务
node index.js
```

4. 打开浏览器访问 `http://localhost:5173`

## 📸 界面预览

![文档编辑界面](https://via.placeholder.com/800x450?text=ColabDocs+Editor+Interface)
![文档管理界面](https://via.placeholder.com/800x450?text=Document+Management)

## 📖 使用指南

### 创建新文档
1. 登录您的账户
2. 点击主界面上的 "➕ 新建文档"

### 邀请协作者
1. 打开您想要分享的文档
2. 点击三个点菜单种的 "分享" 按钮
3. 复制分享链接

### 删除文档
1. 选择想删除的文档
2. 进入选择菜单，选择删除

### 实时协作
- 文档中的所有更改将实时同步到所有参与者
- 不同用户的光标会以不同颜色显示
- 工具栏右侧显示当前在线的协作者数量和头像列表
  
## 📜 许可证

该项目采用 MIT 许可证 - 详情请参阅 [LICENSE](LICENSE) 文件
---

⭐ 如果您喜欢这个项目，请给它一个星标！⭐
