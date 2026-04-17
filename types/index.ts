export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  files?: FileStructure[];
}

export interface FileStructure {
  path: string;
  content: string;
  type: 'file' | 'folder';
  children?: FileStructure[];
}

export interface Project {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  messages: Message[];
  files: FileStructure[];
  versions: ProjectVersion[];
  githubRepo?: string;
}

export interface ProjectVersion {
  id: string;
  timestamp: Date;
  description: string;
  files: FileStructure[];
  commitHash?: string;
}

export interface GitHubConfig {
  token: string;
  username: string;
  repoName: string;
}

export interface AIResponse {
  content: string;
  files?: FileStructure[];
  error?: string;
}