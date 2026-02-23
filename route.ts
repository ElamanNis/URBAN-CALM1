import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

export async function POST(req: NextRequest) {
  try {
    const { message, context, systemInstruction } = await req.json();

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: 'Groq API key is not configured' },
        { status: 500 }
      );
    }

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: systemInstruction || 'You are Urban Calm Assistant. You help users find quiet routes and provide mental health tips related to urban noise. Be concise, empathetic, and professional.',
        },
        {
          role: 'user',
          content: context ? `Context: ${context}\n\nUser Question: ${message}` : message,
        },
      ],
      model: 'llama-3.3-70b-versatile',
    });

    return NextResponse.json({
      content: completion.choices[0]?.message?.content || 'No response from AI',
    });
  } catch (error: any) {
    console.error('Groq API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
