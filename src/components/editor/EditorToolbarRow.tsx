import React from 'react';
import { Redo2, Undo2 } from 'lucide-react';
import { FloatingToolbar } from './FloatingToolbar';

interface EditorToolbarRowProps {
  isPreview: boolean;
  onAddElement: (type: any) => void;
  hasSelection: boolean;
  onPublish: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const EditorToolbarRow: React.FC<EditorToolbarRowProps> = ({
  isPreview,
  onAddElement,
  hasSelection,
  onPublish,
  onDelete,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}) => {
  if (isPreview) return null;

  return (
    <div className="studio-toolbar-row relative z-20 flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-[#e7dfd6] dark:border-[#40332d] bg-[#fffcf9] dark:bg-[#211b18] px-3 md:px-5">
      <div className="hidden min-w-[112px] flex-col sm:flex">
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#aa4128] dark:text-[#ffad91]">Workspace</span>
        <span className="mt-0.5 text-[12px] font-semibold">Design canvas</span>
      </div>
      <div className="flex min-w-0 flex-1 items-center justify-center px-2">
        <FloatingToolbar
          onAddElement={onAddElement}
          hasSelection={hasSelection}
          onPublish={onPublish}
          onDelete={onDelete}
          onDuplicate={onDuplicate}
          onMoveUp={onMoveUp}
          onMoveDown={onMoveDown}
        />
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button onClick={onUndo} disabled={!canUndo} title="Undo" className="grid size-9 place-items-center rounded-lg text-[#635a54] transition hover:bg-[#f3eee8] hover:text-[#aa4128] disabled:opacity-25 dark:text-[#d0bdb0] dark:hover:bg-[#322823]"><Undo2 size={16} /></button>
        <button onClick={onRedo} disabled={!canRedo} title="Redo" className="grid size-9 place-items-center rounded-lg text-[#635a54] transition hover:bg-[#f3eee8] hover:text-[#aa4128] disabled:opacity-25 dark:text-[#d0bdb0] dark:hover:bg-[#322823]"><Redo2 size={16} /></button>
      </div>
    </div>
  );
};
