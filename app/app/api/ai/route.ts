import { NextRequest, NextResponse } from 'next/server';
import { AIService } from '@/lib/ai-service';

export async function POST(req: NextRequest) {
  try {
    const { prompt, existingFiles } = await req.json();
    const aiService = AIService.getInstance();
    const response = await aiService.generateCode(prompt, existingFiles);
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('AI API Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate response' },
      { status: 500 }
    );
  }
}