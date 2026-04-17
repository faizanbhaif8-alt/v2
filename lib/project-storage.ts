import { Project, ProjectVersion, FileStructure } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export class ProjectStorage {
  private static readonly STORAGE_KEY = 'ai_code_assistant_projects';

  static saveProject(project: Project): void {
    const projects = this.getAllProjects();
    const existingIndex = projects.findIndex(p => p.id === project.id);
    
    if (existingIndex >= 0) {
      projects[existingIndex] = {
        ...project,
        updatedAt: new Date(),
      };
    } else {
      projects.push({
        ...project,
        id: uuidv4(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(projects));
  }

  static getAllProjects(): Project[] {
    const projectsJson = localStorage.getItem(this.STORAGE_KEY);
    if (!projectsJson) return [];
    
    try {
      const projects = JSON.parse(projectsJson);
      return projects.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt),
        versions: p.versions.map((v: any) => ({
          ...v,
          timestamp: new Date(v.timestamp),
        })),
        messages: p.messages.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        })),
      }));
    } catch (error) {
      console.error('Failed to parse projects:', error);
      return [];
    }
  }

  static getProject(id: string): Project | undefined {
    return this.getAllProjects().find(p => p.id === id);
  }

  static deleteProject(id: string): void {
    const projects = this.getAllProjects().filter(p => p.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(projects));
  }

  static createVersion(projectId: string, description: string, files: FileStructure[]): void {
    const project = this.getProject(projectId);
    if (!project) return;

    const version: ProjectVersion = {
      id: uuidv4(),
      timestamp: new Date(),
      description,
      files: JSON.parse(JSON.stringify(files)), // Deep clone
    };

    project.versions.push(version);
    this.saveProject(project);
  }

  static restoreVersion(projectId: string, versionId: string): Project | undefined {
    const project = this.getProject(projectId);
    if (!project) return undefined;

    const version = project.versions.find(v => v.id === versionId);
    if (!version) return undefined;

    project.files = JSON.parse(JSON.stringify(version.files));
    project.updatedAt = new Date();
    this.saveProject(project);

    return project;
  }
}