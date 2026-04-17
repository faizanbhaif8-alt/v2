'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FiFile, FiFolder, FiChevronRight, FiChevronDown } from 'react-icons/fi';
import { FileStructure } from '@/types';

interface FileListPreviewProps {
  files: FileStructure[];
  onFileClick?: (file: FileStructure) => void;
}

const FileListPreview: React.FC<FileListPreviewProps> = ({ files, onFileClick }) => {
  const [expandedFolders, setExpandedFolders] = React.useState<Set<string>>(new Set());

  const toggleFolder = (path: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedFolders(newExpanded);
  };

  const renderFileTree = (items: FileStructure[], level: number = 0) => {
    return items.map((item) => (
      <div key={item.path} style={{ marginLeft: level * 20 }}>
        <div
          className="flex items-center space-x-2 p-2 rounded-lg hover:bg-white/10 cursor-pointer transition-all"
          onClick={() => {
            if (item.type === 'folder') {
              toggleFolder(item.path);
            } else if (onFileClick) {
              onFileClick(item);
            }
          }}
        >
          {item.type === 'folder' && (
            <>
              {expandedFolders.has(item.path) ? (
                <FiChevronDown className="w-4 h-4" />
              ) : (
                <FiChevronRight className="w-4 h-4" />
              )}
            </>
          )}
          {item.type === 'folder' ? (
            <FiFolder className="w-4 h-4 text-yellow-500" />
          ) : (
            <FiFile className="w-4 h-4 text-blue-400" />
          )}
          <span className="text-sm">{item.path.split('/').pop()}</span>
        </div>
        {item.type === 'folder' && expandedFolders.has(item.path) && item.children && (
          <div>{renderFileTree(item.children, level + 1)}</div>
        )}
      </div>
    ));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl p-4 max-h-96 overflow-y-auto scrollbar-custom"
    >
      <h3 className="text-sm font-semibold mb-3">Generated Files</h3>
      {renderFileTree(files)}
    </motion.div>
  );
};

export default FileListPreview;