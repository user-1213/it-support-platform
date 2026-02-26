# RAG (Retrieval-Augmented Generation) Implementation

## Overview

Your IT Support Platform includes a sophisticated **RAG system** that retrieves past ticket solutions and knowledge base articles to assist with current ticket resolution. This document explains how RAG works in your project.

## What is RAG?

RAG combines two powerful techniques:
1. **Retrieval** - Finding similar past tickets and KB articles using semantic search
2. **Augmented Generation** - Using retrieved context to generate better AI responses

## RAG Components in Your Project

### 1. Vector Database (Chroma + OpenAI Embeddings)

**Location:** `server/services/vector-db.ts`

#### Key Functions:

- `initializeVectorDB()` - Initializes Chroma with OpenAI embeddings
- `searchSimilarDocuments()` - Searches KB articles for similar content
- `searchPastTickets()` - Searches MongoDB for semantically similar RESOLVED tickets
- `storeTicketEmbedding()` - Stores embeddings when tickets are created

#### How It Works:

1. Each ticket description is converted to a vector embedding using OpenAI's `text-embedding-3-small` model
2. These embeddings are stored in MongoDB for retrieval
3. When a new ticket arrives, its embedding is compared against past tickets
4. Similar tickets (by semantic meaning, not just keywords) are retrieved

```typescript
// Example: Searching past resolved tickets
const pastTickets = await searchPastTickets(db, userQuery, 5);
// Returns top 5 semantically similar resolved tickets
```

### 2. AI Classification Service with RAG

**Location:** `server/services/ai-classification.ts`

#### Enhanced Features:

- Uses both KB articles AND past tickets for context
- Confidence scoring incorporates similarity metrics
- Suggests resolutions based on historical solutions

#### Classification Flow:

```
User Ticket Description
         ↓
    [Embed Query]
         ↓
[Search Past Tickets] + [Search KB Articles]
         ↓
[LLM with Context] → Generate Category & Priority
         ↓
[Calculate Confidence Score]
         ↓
[Return Suggestions + Similar Past Tickets]
```

#### Confidence Calculation:

```
Confidence = (KB_Similarity × 0.25) + 
             (Past_Ticket_Similarity × 0.25) + 
             (Category_Match × 0.5)
```

### 3. RAG API Endpoints

#### Endpoint 1: Search Past Tickets
```http
POST /api/rag/search

Request:
{
  "query": "Cannot connect to network",
  "limit": 5
}

Response:
{
  "results": [
    {
      "id": "ticket_id",
      "title": "Network connectivity issue",
      "description": "User unable to connect to VPN...",
      "category": "Network",
      "suggestedResolution": "Restart network adapter and reconnect",
      "confidence": 0.92
    }
  ],
  "count": 3,
  "message": "Found 3 similar past tickets..."
}
```

#### Endpoint 2: Search Knowledge Base
```http
POST /api/rag/kb-articles

Request:
{
  "query": "VPN connection",
  "category": "Network",
  "limit": 5
}

Response:
{
  "articles": [
    {
      "id": "kb_id",
      "title": "VPN Setup Guide",
      "content": "Step-by-step VPN configuration...",
      "category": "Network",
      "tags": ["vpn", "remote", "access"],
      "helpful": 156
    }
  ],
  "count": 2,
  "message": "Found 2 relevant KB articles..."
}
```

## How RAG Improves Your Platform

### 1. Better Ticket Classification

When a new ticket arrives:
```
OLD WAY: Classify based only on current description
NEW WAY: Classify considering similar past tickets that were solved
RESULT: More accurate category and priority assignment
```

### 2. Suggested Resolutions

Agents see solutions that worked for similar past issues:
```
"User is locked out of email"
    ↓
[RAG searches past tickets]
    ↓
Found: "Password reset resolved lockout in 12 past tickets"
    ↓
Agent Dashboard suggests: "Try password reset (94% success rate)"
```

### 3. Self-Service Opportunities

Customers can view KB articles matching their issue:
```
User creates ticket → RAG finds KB article → 
"Would you like to try this solution first?"
```

### 4. Knowledge Preservation

Every resolved ticket becomes training data:
```
Resolved Ticket → Embedding Stored → Future tickets leverage this solution
```

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│                   NEW TICKET CREATED                     │
└─────────────────┬───────────────────────────────────────┘
                  │
                  ▼
        ┌─────────────────────┐
        │  Create Embedding   │ (OpenAI API)
        └─────────┬───────────┘
                  │
        ┌─────────┴────────────┐
        │                      │
        ▼                      ▼
   [Store in DB]      [Search for Similar]
                              │
                    ┌─────────┴──────────┐
                    │                    │
                    ▼                    ▼
            [Past Tickets]          [KB Articles]
            (Resolved only)         (All status)
                    │                    │
                    └─────────┬──────────┘
                              │
                              ▼
                    ┌─────────────────────┐
                    │  AI Classification  │
                    │  + RAG Context      │
                    └─────────┬───────────┘
                              │
            ┌─────────────────┼──────────────────┐
            │                 │                  │
            ▼                 ▼                  ▼
       [Category]      [Priority]        [Suggestions]
```

## RAG in Different Dashboards

### Employee Dashboard

When an employee creates a ticket:
```
1. Ticket submitted
2. RAG searches for similar past tickets
3. Employee sees: "Other users solved similar issues - view solutions"
4. Link to KB articles for self-service resolution
```

### Agent Dashboard

When an agent views a ticket:
```
1. Main ticket details shown
2. "AI Suggested Solutions" section shows:
   - Related past tickets with resolutions
   - KB articles matching the issue
   - Success rate of suggested solutions
```

### Admin Dashboard

Analytics include:
```
- Most common issue categories (based on RAG classifications)
- Top solutions (from past tickets)
- Self-service success rate (KB articles that prevented escalation)
```

## RAG Configuration

### Environment Variables

```env
# OpenAI Embeddings
OPENAI_API_KEY=sk_your_key_here
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_LLM_MODEL=gpt-4-turbo

# Chroma Vector DB
CHROMA_SERVER_HOST=localhost
CHROMA_SERVER_PORT=8000
CHROMA_COLLECTION_NAME=kb_vectors

# MongoDB
MONGODB_URI=mongodb://localhost:27017/it-support
```

### Tuning RAG Parameters

#### In `ai-classification.ts`, adjust:

```typescript
// Number of past tickets to retrieve
const similarPastTickets = await searchPastTickets(db, query, 5);
// Change 5 to higher/lower as needed

// Confidence weights (currently 25/25/50)
const confidence =
  similarityScore * 0.25 +      // KB similarity
  pastTicketScore * 0.25 +      // Past ticket similarity
  categoryScore * 0.5;           // Category match
```

#### In endpoints, adjust:

```typescript
// Default number of results
const limit = request.query.limit || 5;
```

## Best Practices

### 1. Maintain Knowledge Base Quality

- Regularly review and update KB articles
- Remove outdated solutions
- Tag articles clearly for searchability

### 2. Use Resolved Tickets as Training

- Include resolution notes when closing tickets
- Categorize properly for better RAG matching
- Note which solutions worked best

### 3. Monitor RAG Effectiveness

```typescript
// Track suggestion acceptance rate
const suggestedTickets = results.filter(t => t.suggestedResolution);
const acceptedSuggestions = suggestedTickets.filter(t => t.wasHelpful);
const acceptanceRate = acceptedSuggestions.length / suggestedTickets.length;
console.log(`RAG suggestion acceptance: ${acceptanceRate * 100}%`);
```

### 4. Improve Over Time

- Collect feedback on suggested solutions
- Adjust similarity thresholds
- Add more KB articles in common categories

## RAG Limitations & Improvements

### Current Implementation

✓ Uses OpenAI embeddings for semantic search  
✓ Searches both KB and past tickets  
✓ Confidence scoring includes multiple factors  
✓ Real-time retrieval during ticket classification  

### Potential Enhancements

- Fine-tune embeddings with your domain-specific data
- Implement semantic chunking for large documents
- Add multi-language support
- Use hybrid search (semantic + keyword)
- Implement re-ranking of results
- Add contextual filters (agent skill, department)

## Monitoring RAG Performance

### Key Metrics to Track

1. **Average Similarity Score**: Higher = better matches
2. **Suggestion Adoption Rate**: % of agents using suggestions
3. **Resolution Time**: Time to close with/without suggestions
4. **Customer Satisfaction**: CSAT for self-service KB articles
5. **False Positives**: Irrelevant suggestions

### Query RAG Performance

```typescript
// Check RAG effectiveness
const resolvedWithRAG = await db.collection('tickets').countDocuments({
  status: 'Resolved',
  usedSuggestedResolution: true
});

const totalResolved = await db.collection('tickets').countDocuments({
  status: 'Resolved'
});

console.log(`RAG Suggestion Adoption: ${(resolvedWithRAG / totalResolved * 100).toFixed(2)}%`);
```

## Troubleshooting RAG

### Issue: Not finding relevant past tickets

**Solutions:**
1. Check if Chroma is running: `chroma run --path ./chroma-data`
2. Verify OpenAI API key is valid
3. Ensure tickets have embeddings stored
4. Increase similarity threshold

### Issue: Slow RAG searches

**Solutions:**
1. Reduce number of past tickets retrieved
2. Add database indexes on frequently searched fields
3. Cache frequently accessed results
4. Use Chroma persistence for faster access

### Issue: Irrelevant suggestions

**Solutions:**
1. Improve KB article quality and tagging
2. Adjust confidence thresholds
3. Fine-tune embedding model
4. Add domain-specific prompts to LLM

## RAG API Usage Examples

### JavaScript/React Example

```javascript
// Search for similar past tickets
async function findPastSolutions(description) {
  const response = await fetch('/api/rag/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      query: description, 
      limit: 5 
    })
  });
  return response.json();
}

// In Agent Dashboard
const similar = await findPastSolutions(currentTicket.description);
console.log(`Found ${similar.count} similar past tickets`);
similar.results.forEach(ticket => {
  console.log(`✓ ${ticket.title}: ${ticket.suggestedResolution}`);
});
```

### Curl Example

```bash
curl -X POST http://localhost:3000/api/rag/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Cannot access file server",
    "limit": 5
  }'
```

## Next Steps

1. Monitor RAG effectiveness with your real data
2. Gather feedback from agents on suggestion quality
3. Continuously improve KB articles based on top issues
4. Consider fine-tuning embeddings with company-specific vocabulary
5. Implement advanced metrics tracking

---

**RAG is the heart of your AI-powered support system. The more you use it, the smarter it gets!**
