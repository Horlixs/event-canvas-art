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
      "grid size-9 place-items-center rounded-lg text-[#635a54] hover:text-[#aa4128] dark:text-[#c9b9ae] dark:hover:text-[#ffad91] hover:bg-[#f3eee8] dark:hover:bg-[#302620] transition-colors disabled:opacity-25 disabled:cursor-not-allowed active:bg-[#fae8dc] dark:active:bg-[#422920]",
      className
    )}
    onClick={onClick}
    disabled={disabled}
    title={label}
  >
    {icon}
  </motion.button>
);

const Divider = () => <div className="w-px h-5 bg-[#dfd5cb] dark:bg-[#40332d] mx-1" />;

export const FloatingToolbar: React.FC<FloatingToolbarProps> = (props) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-0.5 p-1 bg-[#f3eee8] dark:bg-[#171412] rounded-xl border border-[#e7dfd6] dark:border-[#40332d]"
    >
      <div className="flex items-center">
        <ToolButton icon={<Square size={16} strokeWidth={1.9}/>} label="Square" onClick={() => props.onAddElement('rect')} />
        <ToolButton icon={<Circle size={16} strokeWidth={1.9}/>} label="Circle" onClick={() => props.onAddElement('circle')} />
        <ToolButton icon={<Hexagon size={16} strokeWidth={1.9}/>} label="Polygon" onClick={() => props.onAddElement('polygon')} />
        <ToolButton icon={<Type size={16} strokeWidth={1.9}/>} label="Text" onClick={() => props.onAddElement('text')} />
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