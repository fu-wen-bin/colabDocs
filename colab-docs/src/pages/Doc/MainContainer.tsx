import Editor from '@/Editor'
import { Card } from 'antd'
import { EditorContext } from '@tiptap/react'
import { Toolbar } from '@/components/tiptap-ui-primitive/toolbar'
import {
  MainToolbarContent,
} from '@/components/tiptap-templates/simple/toolbar-content'
import { useTipTap, useEditorStore } from '@/stores/editorStore.ts'
import { useRef } from 'react'

export default function MainContainer () {
  const editor = useTipTap()
  const mainRef = useRef<HTMLDivElement>(null)
  const fileId = useEditorStore((state) => state.fileId)

  return (

    <main
      ref={mainRef}
      className="flex-1 flex border-[1px] rounded-l-2xl flex-col bg-white dark:bg-slate-900 relative min-w-0 overflow-auto"
      data-side-shadow="left"
    >
      <div
        className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
      >
        <EditorContext.Provider value={{ editor }}>
          <Toolbar
            className=" rounded-tl-2xl tiptap-toolbar fixed-toolbar pointer-events-auto">
            {editor && fileId && (
              <MainToolbarContent/>
            )}
          </Toolbar>
        </EditorContext.Provider>
      </div>

      {/* 正文容器 */}
      <div className="w-full flex-1 border-none">
        <Card
          className="overflow-hidden h-full rounded-none border-none"
          style={{ overflow: 'visible' }}
        >
          <Editor/>
        </Card>
      </div>
    </main>
  )
}