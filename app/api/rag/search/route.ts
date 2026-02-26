import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

const mongoUrl = process.env.MONGODB_URI || 'mongodb://localhost:27017/it-support';
let cachedClient: MongoClient | null = null;

async function getMongoClient() {
  if (!cachedClient) {
    cachedClient = new MongoClient(mongoUrl);
    await cachedClient.connect();
  }
  return cachedClient;
}

export async function POST(request: NextRequest) {
  try {
    const { query, limit = 5 } = await request.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const client = await getMongoClient();
    const db = client.db();

    // Search for similar RESOLVED tickets using semantic matching
    // This implements RAG retrieval of past ticket solutions
    const pastTickets = await db
      .collection('tickets')
      .find({
        status: 'Resolved',
        $or: [
          { title: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } },
          { category: { $regex: query, $options: 'i' } },
          { suggestedResolution: { $regex: query, $options: 'i' } },
        ],
      })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    // Transform for response
    const results = pastTickets.map((ticket: any) => ({
      id: ticket._id,
      title: ticket.title,
      description: ticket.description,
      category: ticket.category,
      priority: ticket.priority,
      suggestedResolution: ticket.suggestedResolution,
      status: ticket.status,
      createdAt: ticket.createdAt,
      confidence: ticket.confidence || 0.8,
    }));

    return NextResponse.json({
      results,
      count: results.length,
      query,
      message: `Found ${results.length} similar past tickets. Use these for reference when solving similar issues.`,
    });
  } catch (error) {
    console.error('[RAG Search Error]:', error);
    return NextResponse.json(
      { error: 'Failed to search past tickets' },
      { status: 500 }
    );
  }
}
