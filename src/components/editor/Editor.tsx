import React, { useRef, useCallback, useState, useEffect, useMemo } from 'react';
import Konva from 'konva';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useCanvas } from '@/hooks/useCanvas';
import { useAuth } from '@/hooks/useAuth';
import { CanvasStage } from './CanvasStage';
import { FloatingToolbar } from './FloatingToolbar';
import { PropertiesPanel } from './PropertiesPanel';
import { AuthModal } from '@/components/AuthModal';
import { toast } from 'sonner';
import { 
  ImagePlus, Layers, ZoomIn, ZoomOut, 
  Grid, Eye, Check, Maximize, 
  Trash2, ChevronLeft, ChevronUp, ChevronDown, MousePointer2, PanelRight,
  Upload, Sparkles, Loader2, Pencil, Link2, GripVertical, Undo2, Redo2, CopyPlus
} from 'lucide-react';
import { publishTemplate, updateExistingTemplate, updateTemplateSlug, getTemplateBySlug } from '@/lib/templates';
import { compressImage } from '@/lib/imageUtils';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ColorPicker } from './ColorPicker';
import { CanvasElement, TemplateData } from '@/types/editor';

type SidebarTab = 'text' | 'style' | 'layers';

// --- Layer Item (extracted so useState is valid) ---
const LayerItem: React.FC<{
  el: CanvasElement;
  isSelected: boolean;
  onSelect: () => void;
  onRename: (name: string) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
  showReorder: boolean;
}> = ({ el, isSelected, onSelect, onRename, onMoveUp, onMoveDown, onDelete, showReorder }) => {
  const [isRenaming, setIsRenaming] = useState(false);
  const defaultLabel = el.type === 'text' ? (el as any).text : el.type;
  const displayName = el.name || defaultLabel;

  return (
    <div
      onClick={onSelect}
      className={cn(
        "group flex items-center gap-2 p-2 rounded-xl border transition-all cursor-pointer active:scale-[0.98]",
        isSelected ? "bg-[#aa4128]/[0.06] border-[#aa4128]/20 shadow-sm" : "border-transparent hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
      )}
    >
      {showReorder && <GripVertical size={12} className="text-[#86868b]/30 shrink-0" />}
      <div className={cn(
        "w-6 h-6 rounded-md flex items-center justify-center text-[9px] font-bold shrink-0",
        isSelected ? "bg-[#aa4128]/10 text-[#aa4128]" : "bg-black/[0.05] dark:bg-white/[0.05] opacity-60"
      )}>
        {el.type.charAt(0).toUpperCase()}
      </div>
      {isRenaming ? (
        <input
          autoFocus
          defaultValue={el.name || ''}
          placeholder={defaultLabel}
          className="text-[11px] font-semibold flex-1 min-w-0 bg-transparent border-b border-[#aa4128] outline-none px-0.5 py-0"
          maxLength={40}
          onClick={(e) => e.stopPropagation()}
          onBlur={(e) => { onRename(e.target.value.trim()); setIsRenaming(false); }}
          onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
        />
      ) : (
        <span
          className="text-[11px] font-semibold flex-1 truncate"
          onDoubleClick={(e) => { e.stopPropagation(); setIsRenaming(true); }}
          title="Double-click to rename"
        >
          {displayName}
        </span>
      )}
      {el.isPlaceholder && (
        <span className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#aa4128]/10 text-[#aa4128] shrink-0">PH</span>
      )}
      {showReorder && (
        <div className="flex flex-col shrink-0 opacity-0 group-hover:opacity-100 transition-all">
          <button onClick={(e) => { e.stopPropagation(); onMoveUp(); }} className="p-0.5 text-[#86868b] hover:text-[#aa4128] transition-colors" title="Move forward">
            <ChevronUp size={11} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onMoveDown(); }} className="p-0.5 text-[#86868b] hover:text-[#aa4128] transition-colors" title="Move backward">
            <ChevronDown size={11} />
          </button>
        </div>
      )}
      <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1 text-[#86868b] dark:text-[#98989d] hover:text-red-500 dark:hover:text-red-400 transition-all shrink-0" title="Delete">
        <Trash2 size={12} />
      </button>
    </div>
  );
};

export const Editor: React.FC = () => {
  const { slug: editSlug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const stageRef = useRef<Konva.Stage>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const bgImageInputRef = useRef<HTMLInputElement>(null);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editCustomSlug, setEditCustomSlug] = useState<string | null>(null);
  const templateLoaded = useRef(false);
  
  const [camera, setCamera] = useState({ x: 0, y: 0, z: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const lastTouchDist = useRef<number | null>(null);
  const lastTouchCenter = useRef<{ x: number; y: number } | null>(null);

  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);
  const [originalSlug, setOriginalSlug] = useState<string | null>(null);
  const [customSlug, setCustomSlug] = useState('');
  const [savedCustomSlug, setSavedCustomSlug] = useState<string | null>(null);
  const [isEditingSlug, setIsEditingSlug] = useState(false);
  const [slugSaving, setSlugSaving] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [activeTab, setActiveTab] = useState<SidebarTab>('style');
  const [showGrid, setShowGrid] = useState(true);
  const [isPreview, setIsPreview] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [publishStep, setPublishStep] = useState<null | 'name' | 'registration'>(null);
  const [publishMode, setPublishMode] = useState<'new' | 'publish-as-new'>('new');
  const [publishName, setPublishName] = useState('');
  const [hasRegLink, setHasRegLink] = useState(false);
  const [regLinkInput, setRegLinkInput] = useState('');
  const [eventNameInput, setEventNameInput] = useState('');
  const [isPrivateInput, setIsPrivateInput] = useState(false);

  const { user } = useAuth();

  // Apply saved theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(savedTheme);
  }, []);

  // Detect mobile
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Close sidebar when switching to desktop
  useEffect(() => {
    if (!isMobile) setSidebarOpen(false);
  }, [isMobile]);

  const {
    elements, selectedId, setSelectedId, canvasSize, setCanvasSize,
    backgroundColor, setBackgroundColor, backgroundImage, setBackgroundImage,
    addElement, updateElement, deleteElement, duplicateElement,
    moveElement, getSelectedElement, clearSelection, exportTemplate,
    templateName, setTemplateName, registrationLink, setRegistrationLink,
    eventName, setEventName, isPrivate, setIsPrivate,
    undo, redo, canUndo, canRedo,
    importTemplate, clearSavedState,
  } = useCanvas();

  // Load template for editing when editSlug is present
  useEffect(() => {
    if (!editSlug || templateLoaded.current) return;
    templateLoaded.current = true;
    const loadTemplate = async () => {
      const data = await getTemplateBySlug(editSlug);
      if (data) {
        if (data.deleted_at) {
          toast.error('This template is in the trash. Please restore it before editing.');
          return;
        }
        clearSavedState();
        importTemplate({
          elements: data.elements,
          backgroundColor: data.backgroundColor,
          backgroundImage: data.backgroundImage,
          width: data.width,
          height: data.height,
          name: data.name,
          registrationLink: data.registrationLink,
          eventName: data.eventName,
          isPrivate: data.isPrivate,
        });
        setEditingSlug(data.slug);
        // Preserve custom slug info for re-publish
        setOriginalSlug(data.slug);
        setPublishedSlug(data.slug);
        if (data.custom_slug) {
          setEditCustomSlug(data.custom_slug);
          setCustomSlug(data.custom_slug);
          setSavedCustomSlug(data.custom_slug);
        }
        setTimeout(fitToScreen, 200);
      } else {
        toast.error('Template not found');
        navigate('/dashboard');
      }
    };
    loadTemplate();
  }, [editSlug]);

  const selectedElement = getSelectedElement();
  const reversedElements = useMemo(() => [...elements].reverse(), [elements]);

  const fitToScreen = useCallback(() => {
    if (!viewportRef.current) return;
    const padding = isMobile ? 60 : 120;
    const { clientWidth, clientHeight } = viewportRef.current;
    const newZoom = Math.min((clientWidth - padding) / canvasSize.width, (clientHeight - padding) / canvasSize.height, 1);
    setCamera({ 
      x: (clientWidth - (canvasSize.width * newZoom)) / 2, 
      y: (clientHeight - (canvasSize.height * newZoom)) / 2, 
      z: newZoom 
    });
  }, [canvasSize, isMobile]);

  useEffect(() => { setTimeout(fitToScreen, 100); }, [fitToScreen]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const inInput = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target.isContentEditable;
      if (e.code === 'Space' && !e.repeat && !inInput) { e.preventDefault(); setIsSpacePressed(true); }
      if (e.code === 'Delete' || e.code === 'Backspace') {
        if (selectedId && !inInput) deleteElement(selectedId);
      }
      // Undo: Ctrl/Cmd+Z
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ' && !e.shiftKey && !inInput) {
        e.preventDefault(); undo();
      }
      // Redo: Ctrl/Cmd+Shift+Z or Ctrl+Y
      if (((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'KeyZ') || ((e.ctrlKey || e.metaKey) && e.code === 'KeyY')) {
        if (!inInput) { e.preventDefault(); redo(); }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setIsSpacePressed(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => { window.removeEventListener('keydown', handleKeyDown); window.removeEventListener('keyup', handleKeyUp); };
  }, [selectedId, deleteElement, undo, redo]);

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = -e.deltaY * 0.001;
      const newZoom = Math.min(Math.max(camera.z + delta, 0.25), 2.5);
      setCamera(prev => ({ ...prev, z: newZoom }));
    } else {
      // Ordinary wheel scrolling must not send the canvas drifting around the workspace.
    }
  };

  // Touch handlers for mobile pan/pinch
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      lastTouchDist.current = Math.hypot(dx, dy);
      lastTouchCenter.current = {
        x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
      };
    } else if (e.touches.length === 1) {
      lastMousePos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastTouchDist.current !== null) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const scaleDelta = dist / lastTouchDist.current;
      const center = {
        x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
      };
      
      setCamera(prev => {
        const newZ = Math.min(Math.max(prev.z * scaleDelta, 0.25), 2.5);
        const panX = lastTouchCenter.current ? center.x - lastTouchCenter.current.x : 0;
        const panY = lastTouchCenter.current ? center.y - lastTouchCenter.current.y : 0;
        return { x: prev.x + panX, y: prev.y + panY, z: newZ };
      });

      lastTouchDist.current = dist;
      lastTouchCenter.current = center;
    }
    // Single-finger panning removed — Canva-style: use two-finger gesture to pan/zoom.
    // This prevents canvas panning from conflicting with element dragging on mobile.
  }, []);

  const handleTouchEnd = useCallback(() => {
    lastTouchDist.current = null;
    lastTouchCenter.current = null;
  }, []);

  const pendingPublishRef = useRef(false);

  const doPublish = useCallback(async (userId: string, overrides?: { name?: string; registrationLink?: string; eventName?: string; isPrivate?: boolean }) => {
    setIsPublishing(true);
    try {
      const tpl = exportTemplate();
      if (overrides?.name) tpl.name = overrides.name;
      if (overrides?.registrationLink !== undefined) tpl.registrationLink = overrides.registrationLink || undefined;
      if (overrides?.eventName !== undefined) (tpl as any).eventName = overrides.eventName || undefined;
      if (overrides?.isPrivate !== undefined) tpl.isPrivate = overrides.isPrivate;
      const creatorName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || undefined;

      let result: { slug: string } | null;
      if (editingSlug) {
        // Update existing template
        result = await updateExistingTemplate(editingSlug, tpl, userId, creatorName);
      } else {
        // Create new template
        result = await publishTemplate(tpl, userId, creatorName);
      }
      if (result) {
        setEditingSlug(result.slug);
        setOriginalSlug(result.slug);
        setPublishedSlug(result.slug);
        if (!editingSlug) {
          setCustomSlug('');
          setSavedCustomSlug(null);
        }
        const displaySlug = (editingSlug && (editCustomSlug || savedCustomSlug)) || result.slug;
        setPublishedUrl(`${window.location.origin}/dp/${displaySlug}`);
        toast.success(editingSlug ? 'Template updated!' : 'Published successfully!');
      } else {
        toast.error('Publish failed. Please try again.');
      }
    } catch { toast.error('Publish failed. Please try again.'); } 
    finally { setIsPublishing(false); }
  }, [exportTemplate, user, editingSlug]);

  const doPublishAsNew = useCallback(async (userId: string, overrides?: { name?: string; registrationLink?: string; eventName?: string; isPrivate?: boolean }) => {
    setIsPublishing(true);
    try {
      const tpl = exportTemplate();
      if (overrides?.name) tpl.name = overrides.name;
      if (overrides?.registrationLink !== undefined) tpl.registrationLink = overrides.registrationLink || undefined;
      if (overrides?.eventName !== undefined) (tpl as any).eventName = overrides.eventName || undefined;
      if (overrides?.isPrivate !== undefined) tpl.isPrivate = overrides.isPrivate;
      const creatorName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || undefined;

      // Always create a new template
      const result = await publishTemplate(tpl, userId, creatorName);
      if (result) {
        // Switch editor to the new template
        setEditingSlug(result.slug);
        setOriginalSlug(result.slug);
        setPublishedSlug(result.slug);
        setCustomSlug('');
        setSavedCustomSlug(null);
        setEditCustomSlug(null);
        setPublishedUrl(`${window.location.origin}/dp/${result.slug}`);
        toast.success('Published as a new template!');
        // Update URL to reflect the new template
        navigate(`/editor/${result.slug}`, { replace: true });
      } else {
        toast.error('Publish failed. Please try again.');
      }
    } catch { toast.error('Publish failed. Please try again.'); }
    finally { setIsPublishing(false); }
  }, [exportTemplate, user, navigate]);

  const startPublishWizard = useCallback((mode: 'new' | 'publish-as-new' = 'new') => {
    setPublishMode(mode);
    setPublishName(templateName);
    setRegLinkInput(registrationLink || '');
    setHasRegLink(!!registrationLink);
    setEventNameInput(eventName || '');
    setIsPrivateInput(!!isPrivate);
    setPublishStep('name');
  }, [templateName, registrationLink, eventName, isPrivate]);

  const handlePublish = useCallback(async () => {
    if (elements.length === 0) return toast.error('Canvas is empty. Add elements first.');
    if (!user) {
      pendingPublishRef.current = true;
      setShowAuthModal(true);
      return;
    }
    startPublishWizard('new');
  }, [elements, user, startPublishWizard]);

  const handlePublishAsNew = useCallback(async () => {
    if (elements.length === 0) return toast.error('Canvas is empty. Add elements first.');
    if (!user) {
      pendingPublishRef.current = true;
      setShowAuthModal(true);
      return;
    }
    startPublishWizard('publish-as-new');
  }, [elements, user, startPublishWizard]);

  const handleDirectUpdate = useCallback(async () => {
    if (elements.length === 0) return toast.error('Canvas is empty. Add elements first.');
    if (!user) {
      pendingPublishRef.current = true;
      setShowAuthModal(true);
      return;
    }
    startPublishWizard('new');
  }, [elements, user, startPublishWizard]);

  const handlePublishConfirm = useCallback(() => {
    if (!user) return;
    const finalName = publishName.trim();
    const finalLink = hasRegLink ? regLinkInput.trim() : '';
    const finalEventName = hasRegLink ? eventNameInput.trim() : '';
    const finalPrivate = isPrivateInput;
    // Update editor state for future edits
    setTemplateName(finalName);
    setRegistrationLink(finalLink);
    setEventName(finalEventName);
    setIsPrivate(finalPrivate);
    setPublishStep(null);
    // Publish with overrides (bypasses stale state)
    doPublish(user.id, { name: finalName, registrationLink: finalLink, eventName: finalEventName, isPrivate: finalPrivate });
  }, [user, publishName, hasRegLink, regLinkInput, eventNameInput, isPrivateInput, doPublish, setTemplateName, setRegistrationLink, setEventName, setIsPrivate]);

  const handlePublishAsNewConfirm = useCallback(() => {
    if (!user) return;
    const finalName = publishName.trim();
    const finalLink = hasRegLink ? regLinkInput.trim() : '';
    const finalEventName = hasRegLink ? eventNameInput.trim() : '';
    const finalPrivate = isPrivateInput;
    // Update editor state for future edits
    setTemplateName(finalName);
    setRegistrationLink(finalLink);
    setEventName(finalEventName);
    setIsPrivate(finalPrivate);
    setPublishStep(null);
    // Publish as a brand new template
    doPublishAsNew(user.id, { name: finalName, registrationLink: finalLink, eventName: finalEventName, isPrivate: finalPrivate });
  }, [user, publishName, hasRegLink, regLinkInput, eventNameInput, isPrivateInput, doPublishAsNew, setTemplateName, setRegistrationLink, setEventName, setIsPrivate]);

  // After successful login, show the publish wizard
  useEffect(() => {
    if (user && pendingPublishRef.current) {
      pendingPublishRef.current = false;
      setShowAuthModal(false);
      startPublishWizard();
    }
  }, [user, startPublishWizard]);

  // Open sidebar on selection (mobile)
  useEffect(() => {
    if (isMobile && selectedId) setSidebarOpen(true);
  }, [selectedId, isMobile]);

  const showSidebar = isPreview ? false : (isMobile ? sidebarOpen : true);

  return (
    <div className="h-[100dvh] flex flex-col bg-[#faf8f5] dark:bg-[#1c1715] text-[#28211e] dark:text-[#faf0e5] selection:bg-[#aa4128]/30 font-sans tracking-tight overflow-hidden transition-colors duration-300">
      
      {/* TOP NAVIGATION BAR */}
      <header className="h-14 px-3 md:px-5 bg-[#fffcf9]/95 dark:bg-[#251e1b]/95 backdrop-blur-2xl border-b border-[#e7dfd6] dark:border-[#493a32] flex items-center justify-between z-[100] safe-top shrink-0">
        <div className="flex items-center gap-2 md:gap-4 min-w-0">
          <Link to="/" className="shrink-0 p-1.5 -ml-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors active:scale-95">
            <ChevronLeft size={18} className="text-[#86868b]" />
          </Link>
          <div className="min-w-0 hidden sm:flex items-center gap-1.5 group">
            {isEditingName ? (
              <input
                autoFocus
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                onBlur={() => setIsEditingName(false)}
                onKeyDown={(e) => { if (e.key === 'Enter') setIsEditingName(false); }}
                className="text-[13px] font-semibold leading-tight bg-transparent border-b border-[#aa4128] outline-none px-0.5 py-0 max-w-[160px]"
                maxLength={60}
              />
            ) : (
              <button
                onClick={() => setIsEditingName(true)}
                className="text-[13px] font-semibold leading-tight truncate block max-w-[200px] hover:text-[#aa4128] transition-colors text-left"
              >
                {templateName}
              </button>
            )}
            {!isEditingName && (
              <Pencil size={11} className="text-[#86868b]/0 group-hover:text-[#86868b]/60 transition-colors shrink-0 cursor-pointer" onClick={() => setIsEditingName(true)} />
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 md:gap-2">
          {/* Undo / Redo */}
          <div className="flex items-center gap-0.5">
            <button
              onClick={undo}
              disabled={!canUndo}
              className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 transition-all active:scale-95 disabled:opacity-20 disabled:pointer-events-none"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 size={15} className="text-[#86868b]" />
            </button>
            <button
              onClick={redo}
              disabled={!canRedo}
              className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 transition-all active:scale-95 disabled:opacity-20 disabled:pointer-events-none"
              title="Redo (Ctrl+Shift+Z)"
            >
              <Redo2 size={15} className="text-[#86868b]" />
            </button>
          </div>

          <div className="w-px h-4 bg-black/[0.08] dark:bg-white/[0.08]" />

          {/* Design / Preview toggle */}
          <div className="flex items-center bg-black/[0.03] dark:bg-white/[0.03] rounded-full p-0.5">
            <button 
              className={cn("h-7 rounded-full text-[11px] px-2.5 md:px-3 flex items-center gap-1.5 font-medium transition-all", !isPreview && "bg-white dark:bg-[#2c2c2e] shadow-sm")}
              onClick={() => setIsPreview(false)}
            >
              <MousePointer2 size={12} />
              <span className="hidden sm:inline">Design</span>
            </button>
            <button 
              className={cn("h-7 rounded-full text-[11px] px-2.5 md:px-3 flex items-center gap-1.5 font-medium transition-all", isPreview && "bg-white dark:bg-[#2c2c2e] shadow-sm")}
              onClick={() => setIsPreview(true)}
            >
              <Eye size={12} />
              <span className="hidden sm:inline">Preview</span>
            </button>
          </div>

          {/* Mobile sidebar toggle */}
          {isMobile && (
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={cn(
                "h-8 w-8 rounded-lg flex items-center justify-center transition-all active:scale-95",
                sidebarOpen ? "bg-[#aa4128]/10 text-[#aa4128]" : "hover:bg-black/5 dark:hover:bg-white/5"
              )}
            >
              <PanelRight size={16} />
            </button>
          )}

          <div className="w-px h-4 bg-black/[0.08] dark:bg-white/[0.08] hidden md:block" />
          
          {editingSlug ? (
            <div className="flex items-center gap-1.5">
              <Button
                onClick={handlePublishAsNew}
                disabled={isPublishing}
                className="h-8 bg-transparent hover:bg-[#aa4128]/10 text-[#aa4128] border border-[#aa4128]/30 text-[11px] md:text-[12px] px-3 md:px-4 rounded-full font-semibold transition-all active:scale-95"
              >
                <CopyPlus size={13} className="mr-1" />
                <span className="hidden sm:inline">Publish New</span>
                <span className="sm:hidden">New</span>
              </Button>
              <Button 
                onClick={handleDirectUpdate} 
                disabled={isPublishing} 
                className="h-8 bg-[#aa4128] hover:bg-[#963820] text-white text-[11px] md:text-[12px] px-3 md:px-4 rounded-full font-semibold transition-all shadow-lg shadow-[#aa4128]/20 active:scale-95"
              >
                {isPublishing ? 'Updating...' : 'Update'}
              </Button>
            </div>
          ) : (
            <Button 
              onClick={handlePublish} 
              disabled={isPublishing} 
              className="h-8 bg-[#aa4128] hover:bg-[#963820] text-white text-[11px] md:text-[12px] px-3 md:px-4 rounded-full font-semibold transition-all shadow-lg shadow-[#aa4128]/20 active:scale-95"
            >
              {isPublishing ? 'Publishing...' : 'Publish'}
            </Button>
          )}
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {!isPreview && (
            <div className="relative z-20 flex min-h-[68px] shrink-0 items-center justify-between gap-3 border-b border-[#e7dfd6] dark:border-[#493a32] bg-[#fffcf9] dark:bg-[#251e1b] px-3 md:px-5">
              <div className="hidden min-w-[112px] flex-col sm:flex">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#aa4128] dark:text-[#ffad91]">Workspace</span>
                <span className="mt-0.5 text-[12px] font-semibold">Design canvas</span>
              </div>
              <div className="flex min-w-0 flex-1 items-center justify-center">
                <FloatingToolbar
                  onAddElement={addElement} hasSelection={!!selectedId}
                  onPublish={handlePublish}
                  onDelete={() => selectedId && deleteElement(selectedId)}
                  onDuplicate={() => selectedId && duplicateElement(selectedId)}
                  onMoveUp={() => selectedId && moveElement(selectedId, 'up')}
                  onMoveDown={() => selectedId && moveElement(selectedId, 'down')}
                />
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <span className="hidden xl:inline mr-2 text-[10px] font-mono text-[#635a54] dark:text-[#d0bdb0]">{canvasSize.width} × {canvasSize.height}</span>
                <button onClick={undo} disabled={!canUndo} title="Undo" className="grid size-9 place-items-center rounded-lg text-[#635a54] transition hover:bg-[#f3eee8] hover:text-[#aa4128] disabled:opacity-25 dark:text-[#d0bdb0] dark:hover:bg-[#322823]"><Undo2 size={16}/></button>
                <button onClick={redo} disabled={!canRedo} title="Redo" className="grid size-9 place-items-center rounded-lg text-[#635a54] transition hover:bg-[#f3eee8] hover:text-[#aa4128] disabled:opacity-25 dark:text-[#d0bdb0] dark:hover:bg-[#322823]"><Redo2 size={16}/></button>
              </div>
            </div>
          )}
        {/* BOUNDED CANVAS WORKSPACE */}
        <div 
          ref={viewportRef}
          className="flex-1 relative bg-[#f3eee8] dark:bg-[#1c1715] overflow-hidden"
          style={{ cursor: isSpacePressed ? 'grabbing' : 'default', touchAction: 'none' }}
          onWheel={handleWheel}
          onMouseDown={(e) => {
            if (e.button === 1 || isSpacePressed) setIsPanning(true);
            if ((e.target as HTMLElement).id === "void") clearSelection();
          }}
          onMouseMove={(e) => {
            if (isPanning) setCamera(p => ({ ...p, x: p.x + (e.clientX - lastMousePos.current.x), y: p.y + (e.clientY - lastMousePos.current.y) }));
            lastMousePos.current = { x: e.clientX, y: e.clientY };
          }}
          onMouseUp={() => setIsPanning(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {showGrid && (
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.06]" 
                 style={{ backgroundImage: `radial-gradient(#000 0.5px, transparent 0.5px)`, backgroundSize: '24px 24px' }} />
          )}

          <div 
            id="void"
            style={{
              transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.z})`,
              transformOrigin: '0 0',
              willChange: 'transform',
            }}
            className="absolute top-0 left-0"
          >
            <div 
              className="relative shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] dark:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)]"
              style={{ width: canvasSize.width, height: canvasSize.height, backgroundColor }}
            >
              {backgroundImage && <img src={backgroundImage} className="absolute inset-0 w-full h-full object-cover pointer-events-none" alt="bg" />}
              <CanvasStage
                elements={elements} selectedId={isPreview ? null : selectedId} onSelect={isPreview ? () => {} : setSelectedId}
                onUpdate={updateElement} canvasSize={canvasSize} backgroundColor={backgroundColor}
                backgroundImage={backgroundImage} stageRef={stageRef} userImage={null} zoom={camera.z}
                isPreview={isPreview}
              />
            </div>
          </div>

          {/* EMPTY STATE — Upload prompt when canvas is blank */}
          {!backgroundImage && elements.length === 0 && (
            <div className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none">
              <motion.button
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => bgImageInputRef.current?.click()}
                className="pointer-events-auto group flex flex-col items-center gap-5 p-10 md:p-14 rounded-3xl bg-white/70 dark:bg-[#000000] backdrop-blur-2xl border-2 border-dashed border-black/[0.08] dark:border-white/[0.08] hover:border-[#aa4128]/40 dark:hover:border-[#aa4128]/40 transition-all duration-300 shadow-xl cursor-pointer active:scale-[0.98] max-w-[90vw]"
              >
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-[#86868b]/15 flex items-center justify-center group-hover:bg-[#86868b]/25 transition-colors">
                  <Upload size={28} className="text-[#000000] dark:text-[#ffffff]" />
                </div>
                <div className="text-center space-y-1.5">
                  <p className="text-[15px] md:text-[17px] font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">Upload your frame</p>
                  <p className="text-[12px] md:text-[13px] text-[#86868b] max-w-[240px] leading-relaxed">
                    Start by uploading the base image for your DP template
                  </p>
                </div>
                <span className="text-[11px] font-medium text-[#86868b]/60 mt-1">PNG, JPG up to 10MB</span>
              </motion.button>
            </div>
          )}

          {/* ZOOM HUD - Bottom left, visible on all devices */}
          <div className="absolute bottom-[76px] md:bottom-6 left-3 md:left-6 flex items-center gap-1 bg-white/90 dark:bg-[#1c1c1e]/90 backdrop-blur-xl border border-[#e7dfd6] dark:border-[#493a32] p-1 rounded-full shadow-2xl z-50">
            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full" onClick={() => setCamera({...camera, z: Math.max(camera.z - 0.1, 0.25)})}><ZoomOut size={13} /></Button>
            <span className="text-[10px] font-bold w-10 text-center opacity-60 tabular-nums">{Math.round(camera.z * 100)}%</span>
            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full" onClick={() => setCamera({...camera, z: Math.min(camera.z + 0.1, 2.5)})}><ZoomIn size={13} /></Button>
            <div className="w-px h-3.5 bg-black/[0.08] dark:bg-white/[0.08] mx-0.5" />
            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full" onClick={fitToScreen}><Maximize size={13} /></Button>
            <div className="w-px h-3.5 bg-black/[0.08] dark:bg-white/[0.08] mx-0.5 hidden md:block" />
            <Button variant="ghost" size="icon" className={cn("h-7 w-7 rounded-full hidden md:flex", showGrid && "text-[#aa4128]")} onClick={() => setShowGrid(!showGrid)}><Grid size={13} /></Button>
          </div>

        </div>

        </div>

        {/* SIDEBAR - Slide in on mobile, fixed on desktop */}
        <AnimatePresence>
          {showSidebar && (
            <>
              {/* Mobile overlay */}
              {isMobile && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/20 z-[55] lg:hidden"
                  onClick={() => setSidebarOpen(false)}
                />
              )}
              
              <motion.div 
                initial={isMobile ? { x: 300 } : false}
                animate={{ x: 0 }}
                exit={isMobile ? { x: 300 } : undefined}
                transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                className={cn(
                  "bg-[#fffcf9] dark:bg-[#251e1b] border-l border-[#e7dfd6] dark:border-[#493a32] flex flex-col z-[60] shadow-[-12px_0_32px_rgba(40,33,30,0.04)] dark:shadow-[-12px_0_32px_rgba(0,0,0,0.18)]",
                  isMobile 
                    ? "absolute right-0 top-0 bottom-0 w-[85vw] max-w-[360px] shadow-2xl" 
                    : "w-[320px]"
                )}
              >
                <div className="px-4 pt-5 pb-2 shrink-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#aa4128] dark:text-[#ffad91]">Inspector</p>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <h2 className="text-[16px] font-semibold tracking-tight">{activeTab === 'layers' ? 'Layers' : activeTab === 'text' ? 'Text' : selectedElement ? 'Style & layout' : 'Canvas settings'}</h2>
                    {selectedElement && <span className="max-w-[120px] truncate rounded-full bg-[#fae8dc] dark:bg-[#422920] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#963820] dark:text-[#ffad91]">{selectedElement.type}</span>}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#635a54] dark:text-[#d0bdb0]">
                    {activeTab === 'layers' ? 'Select, rename and organise every element.' : activeTab === 'text' ? 'Edit copy, typography and text formatting.' : selectedElement ? 'Adjust dimensions, placement and appearance.' : 'Configure the artboard and its background.'}
                  </p>
                </div>
                <div className="mx-4 mt-2 mb-3 grid grid-cols-3 gap-1 rounded-xl border border-[#e7dfd6] dark:border-[#493a32] bg-[#f3eee8] dark:bg-[#1c1715] p-1 shrink-0">
                  {(['text', 'style', 'layers'] as const).map((tab) => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                      className={cn("rounded-lg py-2 text-[10px] font-semibold capitalize tracking-wide transition-all",
                        activeTab === tab ? "bg-[#fffcf9] dark:bg-[#322823] text-[#aa4128] shadow-sm" : "text-[#635a54] dark:text-[#d0bdb0] hover:bg-black/[0.03] dark:hover:bg-white/[0.04]")}>
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto p-4 overscroll-contain">
                  {activeTab !== 'layers' ? (
                    !selectedId ? (
                      activeTab === 'style' ? <div className="space-y-8 px-1 py-2">
                        {/* Canvas info */}
                        <div className="space-y-4">
                          <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#86868b]">Artboard</h3>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <span className="text-[10px] text-[#86868b] font-medium">Width</span>
                              <div className="bg-black/[0.03] dark:bg-white/[0.03] px-3 py-2 rounded-xl text-[12px] font-mono">{canvasSize.width}px</div>
                            </div>
                            <div className="space-y-1.5">
                              <span className="text-[10px] text-[#86868b] font-medium">Height</span>
                              <div className="bg-black/[0.03] dark:bg-white/[0.03] px-3 py-2 rounded-xl text-[12px] font-mono">{canvasSize.height}px</div>
                            </div>
                          </div>
                        </div>

                        {/* Background fill */}
                        <div className="space-y-3">
                          <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#86868b]">Background</h3>
                          <ColorPicker value={backgroundColor} onChange={setBackgroundColor} />
                        </div>

                        {/* Upload frame */}
                        <div className="space-y-3">
                          <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#86868b]">Frame Image</h3>
                          <button 
                            onClick={() => bgImageInputRef.current?.click()} 
                            className="group w-full h-28 rounded-2xl border-2 border-dashed border-black/[0.06] dark:border-white/[0.06] flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[#aa4128]/40 hover:bg-[#aa4128]/[0.02] transition-all active:scale-[0.98]"
                          >
                            {backgroundImage ? (
                              <div className="flex items-center gap-3">
                                <div className="w-16 h-16 rounded-xl overflow-hidden bg-black/5 dark:bg-white/5">
                                  <img src={backgroundImage} alt="Frame" className="w-full h-full object-cover" />
                                </div>
                                <div className="text-left">
                                  <p className="text-[12px] font-semibold">Change Frame</p>
                                  <p className="text-[10px] text-[#86868b]">Tap to replace</p>
                                </div>
                              </div>
                            ) : (
                              <>
                                <Upload size={20} className="text-[#86868b] group-hover:text-[#aa4128] transition-colors" />
                                <span className="text-[11px] font-semibold text-[#86868b]">Upload Base Frame</span>
                                <span className="text-[9px] text-[#86868b]/60">PNG, JPG up to 10MB</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Empty state guide */}
                        {elements.length === 0 && !backgroundImage && (
                          <div className="mt-4 p-4 rounded-2xl bg-[#aa4128]/[0.04] border border-[#aa4128]/10">
                            <div className="flex items-start gap-3">
                              <Sparkles size={16} className="text-[#aa4128] mt-0.5 shrink-0" />
                              <div className="space-y-1">
                                <p className="text-[12px] font-semibold">Getting started</p>
                                <p className="text-[11px] text-[#86868b] leading-relaxed">
                                  Upload a frame image, then add shapes from the toolbar below. Mark shapes as placeholders so users can insert their photos.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Registration link status (managed via publish flow) */}
                        {registrationLink && (
                          <div className="p-3 rounded-2xl bg-emerald-500/[0.04] border border-emerald-500/10">
                            <div className="flex items-center gap-2">
                              <Link2 size={13} className="text-emerald-500 shrink-0" />
                              <div className="min-w-0 flex-1">
                                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-600 dark:text-emerald-400">Event Link Active</p>
                                <p className="text-[11px] text-[#86868b] truncate mt-0.5">{registrationLink}</p>
                              </div>
                              <button onClick={() => setRegistrationLink('')} className="text-[#86868b] hover:text-red-500 transition-colors shrink-0 p-1">
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        )}

                        <div className={cn(
                          "p-3 rounded-2xl border",
                          isPrivate ? "bg-amber-500/[0.04] border-amber-500/10" : "bg-[#aa4128]/[0.04] border-[#aa4128]/10"
                        )}>
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className={cn(
                                "text-[10px] font-bold uppercase tracking-[0.1em]",
                                isPrivate ? "text-amber-600 dark:text-amber-400" : "text-[#aa4128] dark:text-[#ffad91]"
                              )}>
                                Template Visibility
                              </p>
                              <p className="text-[11px] text-[#86868b] mt-0.5">
                                {isPrivate ? 'Hidden from homepage and explore.' : 'Visible on homepage and explore.'}
                              </p>
                            </div>
                            <span className={cn(
                              "inline-flex rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em]",
                              isPrivate ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            )}>
                              {isPrivate ? 'Private' : 'Public'}
                            </span>
                          </div>
                        </div>


                      </div> : (
                        <div className="rounded-xl border border-[#e7dfd6] dark:border-[#493a32] bg-[#f3eee8] dark:bg-[#1c1715] p-4">
                          <p className="text-[12px] font-semibold">Select a text layer</p>
                          <p className="mt-1 text-[11px] leading-relaxed text-[#635a54] dark:text-[#d0bdb0]">Choose a text element from the canvas or Layers to edit its content and typography.</p>
                        </div>
                      )
                    ) : (
                      <PropertiesPanel element={selectedElement!} activeSection={activeTab} onUpdate={(updates) => updateElement(selectedId, updates)} onClose={clearSelection} />
                    )
                  ) : (
                    <div className="space-y-1 px-1">
                      {elements.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                          <Layers size={24} className="text-[#86868b]/30 mb-3" />
                          <p className="text-[12px] font-medium text-[#86868b]">No layers yet</p>
                          <p className="text-[10px] text-[#86868b]/60 mt-1">Add elements from the toolbar</p>
                        </div>
                      ) : (
                        reversedElements.map((el) => (
                          <LayerItem
                            key={el.id}
                            el={el}
                            isSelected={selectedId === el.id}
                            onSelect={() => setSelectedId(el.id)}
                            onRename={(name) => updateElement(el.id, { name: name || undefined } as any)}
                            onMoveUp={() => moveElement(el.id, 'up')}
                            onMoveDown={() => moveElement(el.id, 'down')}
                            onDelete={() => deleteElement(el.id)}
                            showReorder={elements.length > 1}
                          />
                        ))
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      <input ref={bgImageInputRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          setUploadProgress(0);
          const isReplace = !!backgroundImage;
          const { dataUrl, width, height } = await compressImage(file, {
            maxWidth: 2048,
            maxHeight: 2048,
            quality: 0.85,
            onProgress: (pct) => setUploadProgress(pct),
          });
          setCanvasSize({ width, height });
          setBackgroundImage(dataUrl);
          setTimeout(fitToScreen, 100);
        } catch (err) {
          console.error('Image processing failed:', err);
          toast.error('Failed to process image. Try a smaller file.');
        } finally {
          setUploadProgress(null);
          e.target.value = '';
        }
      }} />

      {/* UPLOAD PROGRESS OVERLAY */}
      <AnimatePresence>
        {uploadProgress !== null && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[250] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-[#1c1c1e] rounded-3xl p-8 max-w-xs w-full shadow-2xl border border-black/5 dark:border-white/10 text-center space-y-5"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#aa4128]/10 flex items-center justify-center mx-auto">
                <Loader2 size={28} className="text-[#aa4128] animate-spin" />
              </div>
              <div>
                <h3 className="text-base font-bold tracking-tight">Processing Image</h3>
                <p className="text-[#86868b] text-[12px] mt-1">Optimizing for best quality…</p>
              </div>
              <div className="space-y-2">
                <div className="w-full h-2 bg-black/[0.06] dark:bg-white/[0.06] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-[#aa4128] rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                  />
                </div>
                <p className="text-[11px] font-semibold text-[#86868b]">{Math.round(uploadProgress)}%</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PUBLISH SUCCESS MODAL */}
      <AnimatePresence>
        {publishedUrl && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xl p-0 sm:p-4" 
            onClick={() => { setPublishedUrl(null); setIsEditingSlug(false); }}
          >
            <motion.div 
              initial={{ y: 60, opacity: 0 }} 
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: 'spring', damping: 32, stiffness: 400 }}
              className="bg-white dark:bg-[#1c1c1e] w-full sm:max-w-[440px] sm:rounded-[28px] rounded-t-[28px] shadow-2xl border-t sm:border border-black/5 dark:border-white/[0.08] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Success banner */}
              <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-green-400/5 to-transparent dark:from-emerald-500/[0.06] dark:via-green-400/[0.03]" />
                <div className="relative px-7 pt-8 pb-6 text-center">
                  <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', damping: 14, stiffness: 200, delay: 0.15 }}
                    className="w-[52px] h-[52px] bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-[16px] flex items-center justify-center mx-auto shadow-xl shadow-green-500/25 dark:shadow-green-500/15"
                  >
                    <Check size={26} strokeWidth={3} />
                  </motion.div>
                  <h2 className="text-[20px] font-bold tracking-tight mt-4">You're Live!</h2>
                  <p className="text-[13px] text-[#86868b] mt-1 leading-relaxed">Your template is published and ready to share</p>
                </div>
              </div>

              <div className="px-7 pb-7 space-y-4">
                {/* Original URL — always visible */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#86868b] flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Original Link
                  </label>
                  <div className="flex bg-[#f5f5f7] dark:bg-white/[0.04] rounded-2xl items-center border border-black/[0.04] dark:border-white/[0.06] overflow-hidden transition-all focus-within:border-[#aa4128]/30 focus-within:ring-2 focus-within:ring-[#aa4128]/10">
                    <input 
                      value={`${window.location.origin}/dp/${originalSlug}`} 
                      readOnly 
                      className="bg-transparent flex-1 pl-4 pr-2 py-3 text-[13px] font-medium outline-none truncate text-[#1d1d1f] dark:text-[#f5f5f7]" 
                      onFocus={(e) => e.target.select()}
                    />
                    <Button 
                      onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/dp/${originalSlug}`); toast.success("Link copied!"); }} 
                      className="bg-[#aa4128] hover:bg-[#963820] rounded-xl h-9 px-4 text-[11px] font-bold text-white shrink-0 mr-1.5 shadow-sm shadow-[#aa4128]/20 active:scale-95 transition-all"
                    >
                      Copy
                    </Button>
                  </div>
                </div>

                {/* Custom URL — shown after saving */}
                <AnimatePresence>
                  {savedCustomSlug && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-1.5 overflow-hidden"
                    >
                      <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#aa4128] flex items-center gap-1.5">
                        <Link2 size={10} />
                        Custom Link
                      </label>
                      <div className="flex bg-[#aa4128]/[0.03] dark:bg-[#aa4128]/[0.06] rounded-2xl items-center border border-[#aa4128]/15 dark:border-[#aa4128]/20 overflow-hidden transition-all focus-within:border-[#aa4128]/30 focus-within:ring-2 focus-within:ring-[#aa4128]/10">
                        <input 
                          value={`${window.location.origin}/dp/${savedCustomSlug}`} 
                          readOnly 
                          className="bg-transparent flex-1 pl-4 pr-2 py-3 text-[13px] font-medium outline-none truncate text-[#aa4128] dark:text-[#ffad91]" 
                          onFocus={(e) => e.target.select()}
                        />
                        <Button 
                          onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/dp/${savedCustomSlug}`); toast.success("Custom link copied!"); }} 
                          className="bg-[#aa4128] hover:bg-[#963820] rounded-xl h-9 px-4 text-[11px] font-bold text-white shrink-0 mr-1.5 shadow-sm shadow-[#aa4128]/20 active:scale-95 transition-all"
                        >
                          Copy
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Divider */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-black/[0.05] dark:bg-white/[0.05]" />
                  <span className="text-[10px] font-semibold text-[#86868b]/60 uppercase tracking-wider">{savedCustomSlug ? 'edit' : 'add'}</span>
                  <div className="flex-1 h-px bg-black/[0.05] dark:bg-white/[0.05]" />
                </div>

                {/* Custom slug editor */}
                <div className="space-y-3">
                  <button 
                    onClick={() => setIsEditingSlug(!isEditingSlug)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all active:scale-[0.98]",
                      isEditingSlug 
                        ? "border-[#aa4128]/20 bg-[#aa4128]/[0.03] dark:bg-[#aa4128]/[0.06]" 
                        : "border-black/[0.04] dark:border-white/[0.06] bg-[#f5f5f7] dark:bg-white/[0.04] hover:border-[#aa4128]/20"
                    )}
                  >
                    <div className={cn(
                      "w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
                      isEditingSlug ? "bg-[#aa4128]/10 text-[#aa4128]" : "bg-black/[0.04] dark:bg-white/[0.06] text-[#86868b]"
                    )}>
                      <Link2 size={16} />
                    </div>
                    <div className="text-left flex-1">
                      <p className={cn("text-[13px] font-semibold", isEditingSlug ? "text-[#aa4128]" : "")}>
                        {savedCustomSlug ? 'Change Custom URL' : 'Customize URL'}
                      </p>
                      <p className="text-[11px] text-[#86868b]">
                        {savedCustomSlug ? 'Update your branded link' : 'Make it memorable & branded'}
                      </p>
                    </div>
                    <Pencil size={14} className={cn("transition-colors", isEditingSlug ? "text-[#aa4128]" : "text-[#86868b]/40")} />
                  </button>
                  
                  <AnimatePresence>
                    {isEditingSlug && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-3 pt-1">
                          <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.06] bg-[#f5f5f7] dark:bg-white/[0.04] overflow-hidden transition-all focus-within:border-[#aa4128]/30 focus-within:ring-2 focus-within:ring-[#aa4128]/10">
                            <div className="flex items-center px-4 pt-2">
                              <span className="text-[10px] font-semibold text-[#86868b] select-none uppercase tracking-wider">URL Preview</span>
                            </div>
                            <div className="flex items-center px-4 pb-3 pt-1">
                              <span className="text-[12px] text-[#86868b] shrink-0 select-none font-medium">/dp/</span>
                              <input
                                autoFocus
                                value={customSlug}
                                onChange={(e) => setCustomSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30))}
                                className="bg-transparent flex-1 text-[14px] font-bold outline-none min-w-0 text-[#1d1d1f] dark:text-[#f5f5f7]"
                                placeholder="my-event-2026"
                                maxLength={30}
                              />
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-[10px] text-[#86868b] leading-relaxed">
                              {customSlug.length < 3 
                                ? <span className="text-amber-500">Min 3 characters</span> 
                                : customSlug === savedCustomSlug 
                                  ? <span>Current custom URL</span>
                                  : <span className="text-emerald-500">{customSlug.length}/30 — looks good!</span>
                              }
                            </p>
                            <Button
                              disabled={slugSaving || customSlug === savedCustomSlug || customSlug.length < 3}
                              onClick={async () => {
                                if (!user || !originalSlug) return;
                                setSlugSaving(true);
                                const result = await updateTemplateSlug(originalSlug, customSlug, user.id);
                                if (result) {
                                  setSavedCustomSlug(result.custom_slug);
                                  toast.success('Custom URL saved!');
                                  setIsEditingSlug(false);
                                } else {
                                  toast.error('That URL is taken. Try another.');
                                }
                                setSlugSaving(false);
                              }}
                              className="h-9 bg-[#aa4128] hover:bg-[#963820] rounded-xl px-5 text-[12px] font-bold text-white shadow-sm shadow-[#aa4128]/20 active:scale-95 transition-all disabled:opacity-40"
                            >
                              {slugSaving ? <Loader2 size={14} className="animate-spin" /> : savedCustomSlug ? 'Update' : 'Save'}
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Both links info */}
                {savedCustomSlug && (
                  <p className="text-[10px] text-[#86868b] text-center leading-relaxed">
                    Both links are active — share either one
                  </p>
                )}

                {/* Done button */}
                <button 
                  onClick={() => { setPublishedUrl(null); setIsEditingSlug(false); }}
                  className="w-full py-3 text-[13px] font-semibold text-[#86868b] hover:text-[#ffffff] dark:hover:text-[#000000] transition-colors active:scale-[0.98] rounded-2xl hover:bg-black dark:hover:bg-white"
                >
                  Done
                </button>
              </div>

              {/* Safe area padding for mobile */}
              <div className="safe-bottom" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AUTH MODAL */}
      <AuthModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        message="Sign in to publish your template"
      />

      {/* PUBLISH WIZARD — 2-step popup (Name → Settings) */}
      <AnimatePresence>
        {publishStep && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xl p-0 sm:p-4"
            onClick={() => setPublishStep(null)}
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: 'spring', damping: 32, stiffness: 400 }}
              className="bg-white dark:bg-[#1c1c1e] w-full sm:max-w-[440px] sm:rounded-[28px] rounded-t-[28px] shadow-2xl border-t sm:border border-black/5 dark:border-white/[0.08] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Step indicator */}
              <div className="flex items-center gap-2 px-7 pt-6 pb-2">
                <div className={cn("h-1 flex-1 rounded-full transition-colors duration-300", "bg-[#aa4128]")} />
                <div className={cn("h-1 flex-1 rounded-full transition-colors duration-300", publishStep === 'registration' ? "bg-[#aa4128]" : "bg-black/[0.06] dark:bg-white/[0.06]")} />
              </div>

              <AnimatePresence mode="wait">
                {publishStep === 'name' && (
                  <motion.div
                    key="name-step"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="px-7 pt-4 pb-7 space-y-5"
                  >
                    <div className="text-center space-y-1.5">
                      <div className="w-12 h-12 rounded-2xl bg-[#aa4128]/10 flex items-center justify-center mx-auto mb-3">
                        <Pencil size={22} className="text-[#aa4128]" />
                      </div>
                      <h2 className="text-[20px] font-bold tracking-tight">Name your template</h2>
                      <p className="text-[13px] text-[#86868b] leading-relaxed">Give your template a memorable name</p>
                    </div>

                    <div className="space-y-2">
                      <input
                        autoFocus
                        value={publishName}
                        onChange={(e) => setPublishName(e.target.value)}
                        placeholder="e.g. Birthday Party 2026"
                        maxLength={60}
                        className="w-full bg-[#f5f5f7] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] rounded-2xl px-4 py-3.5 text-[15px] font-semibold outline-none focus:border-[#aa4128]/30 focus:ring-2 focus:ring-[#aa4128]/10 transition-all placeholder:text-[#86868b]/40"
                      />
                      <p className="text-[10px] text-[#86868b] text-right">{publishName.length}/60</p>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => setPublishStep(null)}
                        className="flex-1 py-3 rounded-2xl text-[13px] font-semibold text-[#86868b] bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-all active:scale-[0.98]"
                      >
                        Cancel
                      </button>
                      <button
                        disabled={!publishName.trim()}
                        onClick={() => setPublishStep('registration')}
                        className="flex-1 py-3 rounded-2xl text-[13px] font-bold text-white bg-[#aa4128] hover:bg-[#963820] shadow-lg shadow-[#aa4128]/20 transition-all active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
                      >
                        Continue
                      </button>
                    </div>
                  </motion.div>
                )}

                {publishStep === 'registration' && (
                  <motion.div
                    key="registration-step"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="px-7 pt-4 pb-7 space-y-5"
                  >
                    <div className="text-center space-y-1.5">
                      <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center mx-auto mb-3">
                        <Link2 size={22} className="text-purple-500" />
                      </div>
                      <h2 className="text-[20px] font-bold tracking-tight">Template settings</h2>
                      <p className="text-[13px] text-[#86868b] leading-relaxed">
                        Choose how this template should be shared.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2.5">
                        <div>
                          <h3 className="text-[13px] font-semibold">Registration link</h3>
                          <p className="text-[12px] text-[#86868b] mt-0.5">Do you have an event or registration link?</p>
                        </div>
                        <div className="flex bg-black/[0.03] dark:bg-white/[0.03] rounded-xl p-1 gap-1">
                          <button
                            onClick={() => { setHasRegLink(true); }}
                            className={cn(
                              "flex-1 py-2.5 rounded-lg text-[12px] font-bold transition-all",
                              hasRegLink ? "bg-white dark:bg-[#2c2c2e] shadow-sm text-purple-600 dark:text-purple-400" : "text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7]"
                            )}
                          >
                            Yes, I have one
                          </button>
                          <button
                            onClick={() => { setHasRegLink(false); setRegLinkInput(''); setEventNameInput(''); }}
                            className={cn(
                              "flex-1 py-2.5 rounded-lg text-[12px] font-bold transition-all",
                              !hasRegLink ? "bg-white dark:bg-[#2c2c2e] shadow-sm text-[#1d1d1f] dark:text-[#f5f5f7]" : "text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7]"
                            )}
                          >
                            No, skip
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <div>
                          <h3 className="text-[13px] font-semibold">Privacy</h3>
                          <p className="text-[12px] text-[#86868b] mt-0.5">Hide this template from homepage and explore?</p>
                        </div>
                        <div className="flex bg-black/[0.03] dark:bg-white/[0.03] rounded-xl p-1 gap-1">
                          <button
                            onClick={() => setIsPrivateInput(false)}
                            className={cn(
                              "flex-1 py-2.5 rounded-lg text-[12px] font-bold transition-all",
                              !isPrivateInput ? "bg-white dark:bg-[#2c2c2e] shadow-sm text-emerald-600 dark:text-emerald-400" : "text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7]"
                            )}
                          >
                            Public
                          </button>
                          <button
                            onClick={() => setIsPrivateInput(true)}
                            className={cn(
                              "flex-1 py-2.5 rounded-lg text-[12px] font-bold transition-all",
                              isPrivateInput ? "bg-white dark:bg-[#2c2c2e] shadow-sm text-amber-600 dark:text-amber-400" : "text-[#86868b] hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7]"
                            )}
                          >
                            Private
                          </button>
                        </div>
                        <p className="text-[10px] text-[#86868b] leading-relaxed">
                          {isPrivateInput
                            ? 'Private templates still work with their direct link, but they will not appear on the homepage or explore page.'
                            : 'Public templates can be discovered on the homepage and explore page.'}
                        </p>
                      </div>
                    </div>

                    {/* Link input — only if yes */}
                    <AnimatePresence>
                      {hasRegLink && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-3">
                            {/* Event name */}
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#86868b]">Event Name</label>
                              <input
                                autoFocus
                                value={eventNameInput}
                                onChange={(e) => setEventNameInput(e.target.value)}
                                placeholder="e.g. Tech Conference 2026"
                                maxLength={80}
                                className="w-full bg-[#f5f5f7] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] rounded-2xl px-4 py-3 text-[14px] font-medium outline-none focus:border-purple-500/30 focus:ring-2 focus:ring-purple-500/10 transition-all placeholder:text-[#86868b]/40"
                              />
                            </div>
                            {/* Registration link */}
                            <div className="space-y-1.5">
                              <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#86868b]">Registration Link</label>
                              <div className="flex items-center gap-2 bg-[#f5f5f7] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] rounded-2xl px-4 py-3 focus-within:border-purple-500/30 focus-within:ring-2 focus-within:ring-purple-500/10 transition-all">
                                <Link2 size={15} className="text-[#86868b] shrink-0" />
                                <input
                                  value={regLinkInput}
                                  onChange={(e) => setRegLinkInput(e.target.value)}
                                  placeholder="https://event-link.com/register"
                                  className="bg-transparent flex-1 text-[14px] font-medium outline-none min-w-0 placeholder:text-[#86868b]/40"
                                />
                              </div>
                            </div>
                            <p className="text-[10px] text-[#86868b] leading-relaxed">
                              After downloading, users will see: "Don't forget to register for <b>{eventNameInput || 'your event'}</b>"
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex gap-3">
                      <button
                        onClick={() => setPublishStep('name')}
                        className="flex-1 py-3 rounded-2xl text-[13px] font-semibold text-[#86868b] bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-all active:scale-[0.98]"
                      >
                        Back
                      </button>
                      <button
                        disabled={(hasRegLink && (!regLinkInput.trim() || !eventNameInput.trim())) || isPublishing}
                        onClick={publishMode === 'publish-as-new' ? handlePublishAsNewConfirm : handlePublishConfirm}
                        className="flex-1 py-3 rounded-2xl text-[13px] font-bold text-white bg-[#aa4128] hover:bg-[#963820] shadow-lg shadow-[#aa4128]/20 transition-all active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2"
                      >
                        {isPublishing ? <Loader2 size={15} className="animate-spin" /> : (publishMode === 'publish-as-new' ? <CopyPlus size={15} /> : (editingSlug ? <Check size={15} /> : <Upload size={15} />))}
                        {isPublishing ? (editingSlug && publishMode !== 'publish-as-new' ? 'Updating...' : 'Publishing...') : (publishMode === 'publish-as-new' ? 'Publish as New' : (editingSlug ? 'Update Template' : 'Publish'))}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Safe area for mobile */}
              <div className="safe-bottom" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Editor;