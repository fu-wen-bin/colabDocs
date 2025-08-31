import './editor.css'
import {
  SimpleEditor,
} from './components/tiptap-templates/simple/simple-editor'
import TableOfContents from './components/TableOfContents'
import { useTipTap, useTocVisible, useEditorStore } from '@/stores/editorStore.ts'


export default function Editor () {
  const editor = useTipTap()
  const isTocVisible = useTocVisible()
  const fileId = useEditorStore((state) => state.fileId)

  return (
    <div className="box-border flex h-full w-full relative">
      {/* 左侧目录栏 - 只在有编辑器和 fileId 时显示 */}
      {fileId && (
        <div
          className={`box-border toc-sidebar h-full overflow-y-auto border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 transition-all duration-300 ${
            isTocVisible ? 'w-64' : 'w-0'
          }`}
        >
          {isTocVisible && <TableOfContents editor={editor}/>}
        </div>
      )}

      {/* 编辑器区域 */}
      <div className="min-h-screen flex-1 overflow-x-auto">
        <div
          className="editor-container"
          style={{
            maxWidth: '100%',
            width: '100%',
            margin: '0 auto',
            height: 'auto',
            padding: '0',
          }}
        >
          <SimpleEditor
            showToolbar={false}
          />
        </div>
      </div>
    </div>
  )
}