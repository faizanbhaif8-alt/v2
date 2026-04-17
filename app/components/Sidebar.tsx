'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiChevronLeft,
  FiChevronRight,
  FiFolder,
  FiClock,
  FiGitBranch,
  FiPlus,
  FiTrash2,
} from 'react-icons/fi';
import { Project } from '@/types';

interface SidebarProps {
  projects: Project[];
  currentProject: Project | null;
  onSelectProject: (project: Project) => void;
  onNewProject: () => void;
  onDeleteProject: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  projects,
  currentProject,
  onSelectProject,
  onNewProject,
  onDeleteProject,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'history' | 'versions'>('history');

  return (
    <motion.div
      animate={{ width: isCollapsed ? 80 : 320 }}
      className="glass border-r border-white/20 dark:border-white/10 h-screen sticky top-0 flex flex-col"
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      <div className="p-4 border-b border-white/20 dark:border-white/10">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-lg font-semibold"
            >
              Projects
            </motion.h2>
          )}
          <div className="flex items-center space-x-2">
            <button
              onClick={onNewProject}
              className="p-2 rounded-lg glass hover:bg-white/20 transition-all"
              aria-label="New Project"
            >
              <FiPlus className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-2 rounded-lg glass hover:bg-white/20 transition-all"
              aria-label={isCollapsed ? 'Expand' : 'Collapse'}
            >
              {isCollapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {!isCollapsed && (
        <>
          <div className="p-4 border-b border-white/20 dark:border-white/10">
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveTab('history')}
                className={`flex-1 py-2 px-3 rounded-lg transition-all ${
                  activeTab === 'history'
                    ? 'bg-blue-500 text-white'
                    : 'glass hover:bg-white/20'
                }`}
              >
                <FiClock className="inline mr-2" />
                History
              </button>
              <button
                onClick={() => setActiveTab('versions')}
                className={`flex-1 py-2 px-3 rounded-lg transition-all ${
                  activeTab === 'versions'
                    ? 'bg-purple-500 text-white'
                    : 'glass hover:bg-white/20'
                }`}
              >
                <FiGitBranch className="inline mr-2" />
                Versions
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-custom p-4">
            {activeTab === 'history' && (
              <div className="space-y-2">
                {projects.map((project) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-3 rounded-lg glass cursor-pointer transition-all ${
                      currentProject?.id === project.id
                        ? 'border-2 border-blue-500'
                        : 'hover:bg-white/20'
                    }`}
                    onClick={() => onSelectProject(project)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <FiFolder className="w-4 h-4 text-blue-500" />
                        <div>
                          <p className="font-medium text-sm">{project.name}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(project.updatedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteProject(project.id);
                        }}
                        className="p-1 rounded hover:bg-red-500/20 text-red-500"
                      >
                        <FiTrash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {activeTab === 'versions' && currentProject && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold mb-3">Version History</h3>
                {currentProject.versions.map((version) => (
                  <motion.div
                    key={version.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-lg glass hover:bg-white/20 cursor-pointer"
                  >
                    <div className="flex items-center space-x-3">
                      <FiGitBranch className="w-4 h-4 text-purple-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{version.description}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(version.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
};

export default Sidebar;