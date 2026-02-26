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
    const { query, category, limit = 5 } = await request.json();

    if (!query) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    const client = await getMongoClient();
    const db = client.db();

    // Build filter for KB search
    const filter: any = {
      $text: { $search: query },
    };

    if (category) {
      filter.category = category;
    }

    // Search knowledge base articles
    const kbArticles = await db
      .collection('knowledge_base')
      .find(filter)
      .limit(limit)
      .toArray();

    // If text search fails, fallback to regex search
    let results = kbArticles;
    if (results.length === 0) {
      results = await db
        .collection('knowledge_base')
        .find({
          $or: [
            { title: { $regex: query, $options: 'i' } },
            { content: { $regex: query, $options: 'i' } },
            { tags: { $in: [new RegExp(query, 'i')] } },
          ],
        })
        .limit(limit)
        .toArray();
    }

    // Transform for response
    const articles = results.map((article: any) => ({
      id: article._id,
      title: article.title,
      content: article.content,
      category: article.category,
      tags: article.tags || [],
      helpful: article.helpful || 0,
      createdAt: article.createdAt,
      updatedAt: article.updatedAt,
    }));

    return NextResponse.json({
      articles,
      count: articles.length,
      query,
      message: `Found ${articles.length} relevant KB articles. Share these with the user for self-service resolution.`,
    });
  } catch (error) {
    console.error('[KB Search Error]:', error);
    return NextResponse.json(
      { error: 'Failed to search knowledge base' },
      { status: 500 }
    );
  }
}
