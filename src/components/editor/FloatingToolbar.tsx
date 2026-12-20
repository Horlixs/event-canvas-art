import React from 'react';
import { motion } from 'framer-motion';
import { 
  Square, Circle, Hexagon, Type, 
  Share2, Trash2, Copy, ChevronUp, ChevronDown 
} from 'lucide-react';
import { ShapeType } from '@/types/editor';
import { cn } from '@/lib/utils';

interface FloatingToolbarProps {
  onAddElement: (type: ShapeType) => void;
  onPublish: () => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  hasSelection: boolean;
  isPublishing?: boolean;
}

const ToolButton = ({ icon, label, onClick, disabled = false, className = "" }: any) => (
  <motion.button
    whileTap={{ scale: 0.9 }}
    className={cn(
      "p-2 md:p-2.5 rounded-xl text-[#635a54] hover:text-[#28211e] dark:text-[#d0bdb0] dark:hover:text-[#faf0e5] hover:bg-[#f3eee8] dark:hover:bg-[#322823] transition-all disabled:opacity-20 disabled:cursor-not-allowed active:bg-[#fae8dc] dark:active:bg-[#422920]",
      className
    )}
    onClick={onClick}
    disabled={disabled}
    title={label}
  >
    {icon}
  </motion.button>
);

const Divider = () => <div className="w-px h-5 bg-black/[0.06] dark:bg-white/[0.06] mx-0.5" />;

export const FloatingToolbar: React.FC<FloatingToolbarProps> = (props) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-0.5 md:gap-1 p-1 md:p-1.5 bg-[#fffcf9]/95 dark:bg-[#251e1b]/95 backdrop-blur-2xl rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] border border-[#e7dfd6] dark:border-[#493a32]"
    >
      <div className="flex items-center">
        <ToolButton icon={<Square size={17} strokeWidth={2}/>} label="Square" onClick={() => props.onAddElement('rect')} />
        <ToolButton icon={<Circle size={17} strokeWidth={2}/>} label="Circle" onClick={() => props.onAddElement('circle')} />
        <ToolButton icon={<Hexagon size={17} strokeWidth={2}/>} label="Polygon" onClick={() => props.onAddElement('polygon')} />
        <ToolButton icon={<Type size={17} strokeWidth={2}/>} label="Text" onClick={() => props.onAddElement('text')} />
      </div>

      {props.hasSelection && (
        <>
          <Divider />
          <div className="flex items-center">
            <ToolButton icon={<Copy size={15}/>} label="Duplicate" onClick={props.onDuplicate} disabled={!props.hasSelection} />
            <ToolButton icon={<ChevronUp size={15}/>} label="Move Up" onClick={props.onMoveUp} disabled={!props.hasSelection} />
            <ToolButton icon={<ChevronDown size={15}/>} label="Move Down" onClick={props.onMoveDown} disabled={!props.hasSelection} />
            <Divider />
            <ToolButton 
              icon={<Trash2 size={15}/>} 
              label="Delete" 
              onClick={props.onDelete} 
              disabled={!props.hasSelection}
              className="hover:text-red-500 hover:bg-red-500/10 active:bg-red-500/15" 
            />
          </div>
        </>
      )}
    </motion.div>
  );
};