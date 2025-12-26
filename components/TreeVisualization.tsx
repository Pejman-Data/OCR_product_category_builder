
import React, { useState } from 'react';
import { HierarchyNode } from '../types';
import { ChevronRight, ChevronDown, Folder, FileText } from 'lucide-react';

interface TreeNodeProps {
  node: HierarchyNode;
}

const TreeNode: React.FC<TreeNodeProps> = ({ node }) => {
  const [isOpen, setIsOpen] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="ml-4">
      <div 
        className="flex items-center py-1 px-2 hover:bg-slate-700 rounded-md cursor-pointer group transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="mr-2">
          {hasChildren ? (
            isOpen ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />
          ) : (
            <div className="w-4" />
          )}
        </span>
        <span className="mr-2">
          {hasChildren ? (
            <Folder size={18} className="text-blue-400 fill-blue-400/20" />
          ) : (
            <FileText size={18} className="text-slate-400" />
          )}
        </span>
        <span className={`text-sm ${hasChildren ? 'font-semibold text-slate-200' : 'text-slate-300'}`}>
          {node.name}
        </span>
        <span className="ml-auto text-[10px] text-slate-500 opacity-0 group-hover:opacity-100 uppercase tracking-widest font-mono">
          Level {node.level}
        </span>
      </div>
      
      {isOpen && hasChildren && (
        <div className="border-l border-slate-700 ml-3">
          {node.children.map((child, idx) => (
            <TreeNode key={`${child.fullPath}-${idx}`} node={child} />
          ))}
        </div>
      )}
    </div>
  );
};

interface TreeVisualizationProps {
  roots: HierarchyNode[];
}

export const TreeVisualization: React.FC<TreeVisualizationProps> = ({ roots }) => {
  if (roots.length === 0) return <div className="text-slate-500 italic">No hierarchy data to display.</div>;

  return (
    <div className="bg-slate-800/50 rounded-xl p-4 overflow-auto max-h-[600px] border border-slate-700">
      {roots.map((root, idx) => (
        <TreeNode key={`${root.fullPath}-${idx}`} node={root} />
      ))}
    </div>
  );
};
