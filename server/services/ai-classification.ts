import { OpenAI } from 'openai';
import { searchSimilarDocuments, searchPastTickets } from './vector-db';
import { Db } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface ClassificationResult {
  category: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  confidence: number;
  suggestedResolution?: string;
  relatedArticles: Array<{ content: string; similarity: number }>;
  similarPastTickets: Array<{
    title: string;
    description: string;
    category: string;
    suggestedResolution?: string;
    similarity: number;
  }>;
}

const ISSUE_CATEGORIES = [
  'Software',
  'Network',
  'Hardware',
  'Account',
  'Performance',
  'Security',
  'Email',
  'Other',
];

const PRIORITY_KEYWORDS = {
  critical: ['crash', 'down', 'broken', 'critical', 'urgent', 'emergency', 'loss of data'],
  high: ['error', 'fail', 'not working', 'issue', 'problem', 'cannot', 'slow'],
  medium: ['question', 'help needed', 'unclear', 'confused', 'need assistance'],
  low: ['enhancement', 'suggestion', 'feedback', 'how to', 'information'],
};

export const aiClassificationService = {
  async classifyTicket(issueDescription: string, db?: Db): Promise<ClassificationResult> {
    try {
      // RAG: Search for similar tickets in knowledge base
      const relatedArticles = await searchSimilarDocuments(issueDescription, 3);

      // RAG: Search for similar PAST RESOLVED TICKETS for better insights
      let similarPastTickets: any[] = [];
      if (db) {
        similarPastTickets = await searchPastTickets(db, issueDescription, 3);
      }

      // Extract category using LLM with context from past tickets
      const pastTicketContext =
        similarPastTickets.length > 0
          ? `\n\nPast similar tickets:\n${similarPastTickets
              .slice(0, 2)
              .map((t: any) => `- ${t.title}: ${t.description.substring(0, 100)}`)
              .join('\n')}`
          : '';

      const categoryResponse = await openai.chat.completions.create({
        model: process.env.OPENAI_LLM_MODEL || 'gpt-4-turbo',
        messages: [
          {
            role: 'system',
            content: `You are an IT support classifier. Classify the issue into ONE category: ${ISSUE_CATEGORIES.join(', ')}. 
            Consider historical data and similar past tickets. Respond with ONLY the category name.`,
          },
          {
            role: 'user',
            content: issueDescription + pastTicketContext,
          },
        ],
        max_tokens: 50,
        temperature: 0.3,
      });

      const category =
        categoryResponse.choices[0].message.content?.trim() || 'Other';

      // Determine priority
      const priority = determinePriority(issueDescription);

      // Generate suggested resolution from past tickets using RAG
      let suggestedResolution: string | undefined;
      if (similarPastTickets.length > 0) {
        const topTicket = similarPastTickets[0];
        suggestedResolution = `Based on ${topTicket.title}: ${topTicket.suggestedResolution || topTicket.description.substring(0, 100)}`;
      } else if (relatedArticles.length > 0) {
        suggestedResolution = `KB Article found: ${relatedArticles[0].content.substring(0, 100)}...`;
      }

      // Calculate confidence (40% similarity + 30% category score + 30% past ticket success rate)
      const similarityScore =
        relatedArticles.length > 0 ? relatedArticles[0].similarity : 0;
      const pastTicketScore =
        similarPastTickets.length > 0 ? similarPastTickets[0].similarity || 0.7 : 0;
      const categoryScore = ISSUE_CATEGORIES.includes(category) ? 1 : 0.5;

      const confidence =
        similarityScore * 0.25 + pastTicketScore * 0.25 + categoryScore * 0.5;

      return {
        category,
        priority,
        confidence: Math.min(confidence, 1),
        suggestedResolution,
        relatedArticles: relatedArticles.map((a) => ({
          content: a.content.substring(0, 200),
          similarity: a.similarity,
        })),
        similarPastTickets: similarPastTickets.map((t: any) => ({
          title: t.title,
          description: t.description.substring(0, 150),
          category: t.category,
          suggestedResolution: t.suggestedResolution,
          similarity: t.similarity,
        })),
      };
    } catch (error) {
      console.error('Classification error:', error);
      return {
        category: 'Other',
        priority: 'medium',
        confidence: 0,
        relatedArticles: [],
        similarPastTickets: [],
      };
    }
  },
};

function determinePriority(
  description: string
): 'critical' | 'high' | 'medium' | 'low' {
  const lower = description.toLowerCase();

  for (const [priority, keywords] of Object.entries(PRIORITY_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return priority as 'critical' | 'high' | 'medium' | 'low';
    }
  }

  return 'medium';
}
