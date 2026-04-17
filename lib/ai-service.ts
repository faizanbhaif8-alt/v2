import axios from 'axios';
import { FileStructure, AIResponse } from '@/types';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const DEEPSEEK_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const DEEPSEEK_OFFICIAL_URL = 'https://chat.deepseek.com';

export class AIService {
  private static instance: AIService;
  
  private constructor() {}

  static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  async generateCode(prompt: string, existingFiles?: FileStructure[]): Promise<AIResponse> {
    try {
      const response = await axios.post(
        OPENROUTER_API_KEY ? DEEPSEEK_API_URL : DEEPSEEK_OFFICIAL_URL,
        {
          model: 'deepseek/deepseek-chat',
          messages: [
            {
              role: 'system',
              content: `You are an expert AI code assistant. When asked to create an application:
              1. First, analyze the requirements and list all files you plan to create
              2. Provide the file structure in a clear format
              3. Generate complete, production-ready code for each file
              4. Include proper error handling and best practices
              5. Use modern syntax and patterns
              
              Format your response with:
              - A clear file tree structure
              - Complete code for each file with proper syntax highlighting
              - Explanations for complex logic`
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 4000,
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const aiContent = response.data.choices[0].message.content;
      const files = this.parseFilesFromResponse(aiContent);

      return {
        content: aiContent,
        files,
      };
    } catch (error) {
      console.error('AI Service Error:', error);
      // Fallback to official website redirect
      return {
        content: `I'm having trouble connecting to the AI service. Please visit DeepSeek official chat at: ${DEEPSEEK_OFFICIAL_URL}`,
        error: 'API_ERROR',
      };
    }
  }

  async modifyFiles(prompt: string, files: FileStructure[]): Promise<AIResponse> {
    try {
      const response = await axios.post(
        OPENROUTER_API_KEY ? DEEPSEEK_API_URL : DEEPSEEK_OFFICIAL_URL,
        {
          model: 'deepseek/deepseek-chat',
          messages: [
            {
              role: 'system',
              content: `You are an expert AI code assistant. Modify the existing files based on the user's request.
              Only provide the files that need to be modified or added.
              Format your response with the file path and the complete updated content.`
            },
            {
              role: 'user',
              content: `Current files: ${JSON.stringify(files, null, 2)}\n\nRequest: ${prompt}`
            }
          ],
          temperature: 0.7,
          max_tokens: 4000,
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const aiContent = response.data.choices[0].message.content;
      const modifiedFiles = this.parseFilesFromResponse(aiContent);

      return {
        content: aiContent,
        files: modifiedFiles,
      };
    } catch (error) {
      console.error('AI Service Error:', error);
      return {
        content: `I'm having trouble modifying the files. Please visit DeepSeek official chat at: ${DEEPSEEK_OFFICIAL_URL}`,
        error: 'API_ERROR',
      };
    }
  }

  async fixBug(error: string, file: FileStructure): Promise<AIResponse> {
    try {
      const response = await axios.post(
        OPENROUTER_API_KEY ? DEEPSEEK_API_URL : DEEPSEEK_OFFICIAL_URL,
        {
          model: 'deepseek/deepseek-chat',
          messages: [
            {
              role: 'system',
              content: `You are an expert debugger. Fix the bug in the provided file and return the corrected version.`
            },
            {
              role: 'user',
              content: `File: ${file.path}\nContent: ${file.content}\nError: ${error}`
            }
          ],
          temperature: 0.5,
          max_tokens: 4000,
        },
        {
          headers: {
            'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const aiContent = response.data.choices[0].message.content;
      const fixedFiles = this.parseFilesFromResponse(aiContent);

      return {
        content: aiContent,
        files: fixedFiles,
      };
    } catch (error) {
      console.error('AI Service Error:', error);
      return {
        content: `I'm having trouble fixing the bug. Please visit DeepSeek official chat at: ${DEEPSEEK_OFFICIAL_URL}`,
        error: 'API_ERROR',
      };
    }
  }

  private parseFilesFromResponse(response: string): FileStructure[] {
    const files: FileStructure[] = [];
    const fileRegex = /```(\w+)?\s*:\s*([^\n]+)\n([\s\S]*?)```/g;
    let match;

    while ((match = fileRegex.exec(response)) !== null) {
      const [, language, path, content] = match;
      files.push({
        path: path.trim(),
        content: content.trim(),
        type: 'file',
      });
    }

    return files;
  }
}