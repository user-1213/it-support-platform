import { Chroma } from 'langchain/vectorstores/chroma';
import { OpenAIEmbeddings } from 'langchain/embeddings/openai';
import { Db } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

let vectorStore: Chroma;
let embeddings: OpenAIEmbeddings;

export async function initializeVectorDB() {
  try {
    embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small',
    });

    vectorStore = await Chroma.fromExistingCollection(embeddings, {
      collectionName: process.env.CHROMA_COLLECTION_NAME || 'kb_vectors',
      url: `http://${process.env.CHROMA_SERVER_HOST || 'localhost'}:${process.env.CHROMA_SERVER_PORT || 8000}`,
    }).catch(async () => {
      // Collection doesn't exist, will be created on first insert
      console.log('Creating new Chroma collection...');
      return Chroma.fromDocuments([], embeddings, {
        collectionName: process.env.CHROMA_COLLECTION_NAME || 'kb_vectors',
        url: `http://${process.env.CHROMA_SERVER_HOST || 'localhost'}:${process.env.CHROMA_SERVER_PORT || 8000}`,
      });
    });

    console.log('✓ Vector store initialized');
  } catch (error) {
    console.error('Error initializing vector store:', error);
    throw error;
  }
}

export async function addDocumentsToVectorStore(documents: Array<{ content: string; metadata?: Record<string, any> }>) {
  try {
    if (!vectorStore) {
      throw new Error('Vector store not initialized');
    }

    const docs = documents.map((doc) => ({
      pageContent: doc.content,
      metadata: doc.metadata || {},
    }));

    await vectorStore.addDocuments(docs);
    console.log(`Added ${documents.length} documents to vector store`);
  } catch (error) {
    console.error('Error adding documents to vector store:', error);
    throw error;
  }
}

export async function searchSimilarDocuments(query: string, k: number = 5) {
  try {
    if (!vectorStore) {
      throw new Error('Vector store not initialized');
    }

    const results = await vectorStore.similaritySearchWithScore(query, k);
    return results.map(([doc, score]) => ({
      content: doc.pageContent,
      metadata: doc.metadata,
      similarity: score,
    }));
  } catch (error) {
    console.error('Error searching vector store:', error);
    throw error;
  }
}

// RAG: Retrieve similar PAST TICKETS from MongoDB using semantic search
export async function searchPastTickets(db: Db, query: string, k: number = 5) {
  try {
    if (!embeddings) {
      throw new Error('Embeddings not initialized');
    }

    // Get embedding for the query
    const queryEmbedding = await embeddings.embedQuery(query);

    // Search MongoDB for resolved tickets with semantic similarity
    const pastTickets = await db
      .collection('tickets')
      .aggregate([
        {
          $match: {
            status: 'Resolved',
            description: { $exists: true },
          },
        },
        {
          $addFields: {
            similarity: {
              $let: {
                vars: {
                  docEmbedding: { $arrayElemAt: ['$embedding', 0] },
                },
                in: {
                  $reduce: {
                    input: { $range: [0, { $size: queryEmbedding }] },
                    initialValue: 0,
                    in: {
                      $add: [
                        '$$value',
                        {
                          $multiply: [
                            { $arrayElemAt: [queryEmbedding, '$$this'] },
                            { $arrayElemAt: ['$$docEmbedding', '$$this'] },
                          ],
                        },
                      ],
                    },
                  },
                },
              },
            },
          },
        },
        { $sort: { similarity: -1 } },
        { $limit: k },
        {
          $project: {
            title: 1,
            description: 1,
            category: 1,
            priority: 1,
            status: 1,
            suggestedResolution: 1,
            resolutionNotes: 1,
            createdAt: 1,
            similarity: 1,
          },
        },
      ])
      .toArray();

    return pastTickets;
  } catch (error) {
    console.error('Error searching past tickets:', error);
    return [];
  }
}

// Store embedding for a ticket (called when ticket is created/updated)
export async function storeTicketEmbedding(db: Db, ticketId: string, text: string) {
  try {
    if (!embeddings) {
      throw new Error('Embeddings not initialized');
    }

    const embedding = await embeddings.embedQuery(text);

    await db.collection('tickets').updateOne(
      { _id: ticketId },
      { $set: { embedding } }
    );
  } catch (error) {
    console.error('Error storing ticket embedding:', error);
  }
}

export function getVectorStore() {
  if (!vectorStore) {
    throw new Error('Vector store not initialized');
  }
  return vectorStore;
}

export function getEmbeddings() {
  if (!embeddings) {
    throw new Error('Embeddings not initialized');
  }
  return embeddings;
}
