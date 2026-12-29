import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, CopyPlus, Eye, MousePointer2, PanelRight, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface EditorHeaderProps {
  templateName: string;
  isEditingName: boolean;
  onTemplateNameChange: (name: string) => void;
  onEditingNameChange: (editing: boolean) => void;
  isPreview: boolean;
  onPreviewChange: (preview: boolean) => void;
  isMobile: boolean;
  sidebarOpen: boolean;
  onSidebarToggle: () => void;
  editingSlug: string | null;
  isPublishing: boolean;
  onPublish: () => void;
  onPublishAsNew: () => void;
  onUpdate: () => void;
}

export const EditorHeader: React.FC<EditorHeaderProps> = ({
  templateName,
  isEditingName,
  onTemplateNameChange,
  onEditingNameChange,
  isPreview,
  onPreviewChange,
  isMobile,
  sidebarOpen,
  onSidebarToggle,
  editingSlug,
  isPublishing,
  onPublish,
  onPublishAsNew,
  onUpdate,
}) => (
  <header className="studio-topbar h-14 px-3 md:px-5 bg-[#fffcf9] dark:bg-[#211b18] border-b border-[#e7dfd6] dark:border-[#40332d] flex items-center justify-between z-[100] safe-top shrink-0">
    <div className="flex items-center gap-2 md:gap-4 min-w-0">
      <Link to="/" className="shrink-0 p-1.5 -ml-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors active:scale-95">
        <ChevronLeft size={18} className="text-[#86868b]" />
      </Link>
      <div className="min-w-0 hidden sm:flex items-center gap-1.5 group">
        {isEditingName ? (
          <input
            autoFocus
            value={templateName}
            onChange={(e) => onTemplateNameChange(e.target.value)}
            onBlur={() => onEditingNameChange(false)}
            onKeyDown={(e) => { if (e.key === 'Enter') onEditingNameChange(false); }}
            className="text-[13px] font-semibold leading-tight bg-transparent border-b border-[#aa4128] outline-none px-0.5 py-0 max-w-[160px]"
            maxLength={60}
          />
        ) : (
          <button
            onClick={() => onEditingNameChange(true)}
            className="text-[13px] font-semibold leading-tight truncate block max-w-[200px] hover:text-[#aa4128] transition-colors text-left"
          >
            {templateName}
          </button>
        )}
        {!isEditingName && (
          <Pencil size={11} className="text-[#86868b]/0 group-hover:text-[#86868b]/60 transition-colors shrink-0 cursor-pointer" onClick={() => onEditingNameChange(true)} />
        )}
      </div>
    </div>

    <div className="flex items-center gap-1.5 md:gap-2">
      <div className="flex items-center bg-black/[0.03] dark:bg-white/[0.03] rounded-full p-0.5">
        <button
          className={cn("h-7 rounded-full text-[11px] px-2.5 md:px-3 flex items-center gap-1.5 font-medium transition-all", !isPreview && "bg-white dark:bg-[#2c2c2e] shadow-sm")}
          onClick={() => onPreviewChange(false)}
        >
          <MousePointer2 size={12} />
          <span className="hidden sm:inline">Design</span>
        </button>
        <button
          className={cn("h-7 rounded-full text-[11px] px-2.5 md:px-3 flex items-center gap-1.5 font-medium transition-all", isPreview && "bg-white dark:bg-[#2c2c2e] shadow-sm")}
          onClick={() => onPreviewChange(true)}
        >
          <Eye size={12} />
          <span className="hidden sm:inline">Preview</span>
        </button>
      </div>

      {isMobile && (
        <button
          onClick={onSidebarToggle}
          className={cn(
            "h-8 w-8 rounded-lg flex items-center justify-center transition-all active:scale-95",
            sidebarOpen ? "bg-[#aa4128]/10 text-[#aa4128]" : "hover:bg-black/5 dark:hover:bg-white/5"
          )}
          aria-label={sidebarOpen ? "Close inspector" : "Open inspector"}
        >
          <PanelRight size={16} />
        </button>
      )}

      <div className="w-px h-4 bg-black/[0.08] dark:bg-white/[0.08] hidden md:block" />

      {editingSlug ? (
        <div className="flex items-center gap-1.5">
          <Button
            onClick={onPublishAsNew}
            disabled={isPublishing}
            className="h-8 bg-transparent hover:bg-[#aa4128]/10 text-[#aa4128] border border-[#aa4128]/30 text-[11px] md:text-[12px] px-3 md:px-4 rounded-full font-semibold transition-all active:scale-95"
          >
            <CopyPlus size={13} className="mr-1" />
            <span className="hidden sm:inline">Publish New</span>
            <span className="sm:hidden">New</span>
          </Button>
          <Button
            onClick={onUpdate}
            disabled={isPublishing}
            className="h-8 bg-[#aa4128] hover:bg-[#963820] text-white text-[11px] md:text-[12px] px-3 md:px-4 rounded-full font-semibold transition-all shadow-lg shadow-[#aa4128]/20 active:scale-95"
          >
            {isPublishing ? 'Updating...' : 'Update'}
          </Button>
        </div>
      ) : (
        <Button
          onClick={onPublish}
          disabled={isPublishing}
          className="h-8 bg-[#aa4128] hover:bg-[#963820] text-white text-[11px] md:text-[12px] px-3 md:px-4 rounded-full font-semibold transition-all shadow-lg shadow-[#aa4128]/20 active:scale-95"
        >
          {isPublishing ? 'Publishing...' : 'Publish'}
        </Button>
      )}
    </div>
  </header>
);
