import { Octokit } from '@octokit/rest';
import { FileStructure } from '@/types';

export class GitHubService {
  private octokit: Octokit;
  
  constructor(token: string) {
    this.octokit = new Octokit({ auth: token });
  }

  async createRepository(name: string, description: string = 'Created with AI Code Assistant'): Promise<string> {
    try {
      const response = await this.octokit.repos.createForAuthenticatedUser({
        name,
        description,
        private: false,
        auto_init: true,
      });

      return response.data.clone_url;
    } catch (error) {
      console.error('GitHub Create Repo Error:', error);
      throw new Error('Failed to create repository');
    }
  }

  async pushFiles(repoName: string, files: FileStructure[], commitMessage: string = 'Initial commit from AI Assistant'): Promise<string> {
    try {
      const username = (await this.octokit.users.getAuthenticated()).data.login;
      
      // Get the default branch
      const repo = await this.octokit.repos.get({
        owner: username,
        repo: repoName,
      });
      
      const branch = repo.data.default_branch;
      
      // Get current commit SHA
      const ref = await this.octokit.git.getRef({
        owner: username,
        repo: repoName,
        ref: `heads/${branch}`,
      });
      
      const currentCommitSha = ref.data.object.sha;

      // Create blobs for each file
      const blobs = await Promise.all(
        files.map(async (file) => {
          const blob = await this.octokit.git.createBlob({
            owner: username,
            repo: repoName,
            content: Buffer.from(file.content).toString('base64'),
            encoding: 'base64',
          });
          
          return {
            path: file.path,
            sha: blob.data.sha,
            mode: '100644' as const,
            type: 'blob' as const,
          };
        })
      );

      // Create tree
      const tree = await this.octokit.git.createTree({
        owner: username,
        repo: repoName,
        base_tree: currentCommitSha,
        tree: blobs,
      });

      // Create commit
      const commit = await this.octokit.git.createCommit({
        owner: username,
        repo: repoName,
        message: commitMessage,
        tree: tree.data.sha,
        parents: [currentCommitSha],
      });

      // Update reference
      await this.octokit.git.updateRef({
        owner: username,
        repo: repoName,
        ref: `heads/${branch}`,
        sha: commit.data.sha,
      });

      return commit.data.sha;
    } catch (error) {
      console.error('GitHub Push Error:', error);
      throw new Error('Failed to push files to GitHub');
    }
  }

  async getFileContent(repoName: string, path: string): Promise<string> {
    try {
      const username = (await this.octokit.users.getAuthenticated()).data.login;
      
      const response = await this.octokit.repos.getContent({
        owner: username,
        repo: repoName,
        path,
      });

      if ('content' in response.data) {
        return Buffer.from(response.data.content, 'base64').toString();
      }
      
      throw new Error('Not a file');
    } catch (error) {
      console.error('GitHub Get File Error:', error);
      throw new Error('Failed to fetch file content');
    }
  }
}