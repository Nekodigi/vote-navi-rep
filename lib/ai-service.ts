import { VertexAI } from '@google-cloud/vertexai';

// Initialize Vertex AI with Google Cloud credentials
const vertexAI = new VertexAI({
  project: process.env.GOOGLE_CLOUD_PROJECT_ID,
  location: process.env.GOOGLE_CLOUD_LOCATION || 'asia-northeast1',
  googleAuthOptions: {
    credentials: {
      type: 'service_account',
      project_id: process.env.GOOGLE_CLOUD_PROJECT_ID,
      private_key_id: process.env.GOOGLE_CLOUD_PRIVATE_KEY_ID,
      private_key: process.env.GOOGLE_CLOUD_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      client_email: process.env.GOOGLE_CLOUD_CLIENT_EMAIL,
      client_id: process.env.GOOGLE_CLOUD_CLIENT_ID,
      auth_uri: 'https://accounts.google.com/o/oauth2/auth',
      token_uri: 'https://oauth2.googleapis.com/token',
      auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
      client_x509_cert_url: process.env.GOOGLE_CLOUD_CLIENT_X509_CERT_URL,
    },
  },
});

interface PoliticalScores {
  economy: number;
  education: number;
  security: number;
  environment: number;
  freedom: number;
}

/**
 * Analyze user's political values using Vertex AI Gemini
 */
export async function analyzeStance(userInput: string): Promise<PoliticalScores> {
  try {
    const model = vertexAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
    });

    const systemPrompt = `You are a political analysis AI. Analyze the user's input and score their political values on a scale of 1-10 in each category:
- economy: Government intervention vs free market (1=heavy intervention, 10=completely free market)
- education: Public investment vs private choice (1=fully public, 10=fully private)
- security: Pacifism vs militarism (1=pacifist, 10=strong military)
- environment: Environmental priority (1=ignore, 10=highest priority)
- freedom: Individual liberty (1=collectivist, 10=libertarian)

Respond ONLY with valid JSON object with these 5 fields, each with a value between 1-10.`;

    const request = {
      contents: [
        {
          role: 'user' as const,
          parts: [{ text: userInput }],
        },
      ],
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 200,
      },
    };

    const response = await model.generateContent(request);
    const responseText = response.response.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Parse JSON response
    const scores = JSON.parse(responseText) as PoliticalScores;

    // Validate scores are within 1-10 range
    Object.keys(scores).forEach((key) => {
      const value = scores[key as keyof PoliticalScores];
      if (typeof value !== 'number' || value < 1 || value > 10) {
        scores[key as keyof PoliticalScores] = Math.max(1, Math.min(10, value));
      }
    });

    return scores;
  } catch (error) {
    console.error('Error analyzing stance:', error);
    throw new Error('Failed to analyze political stance');
  }
}

/**
 * Generate policy summary using Vertex AI
 */
export async function generatePolicySummary(policyText: string): Promise<string> {
  try {
    const model = vertexAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
    });

    const request = {
      contents: [
        {
          role: 'user' as const,
          parts: [
            {
              text: `Summarize the following policy in exactly 3 lines (Japanese):
${policyText}

Respond only with the 3-line summary in Japanese.`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 150,
      },
    };

    const response = await model.generateContent(request);
    return response.response.candidates?.[0]?.content?.parts?.[0]?.text || '';
  } catch (error) {
    console.error('Error generating policy summary:', error);
    throw new Error('Failed to generate policy summary');
  }
}

/**
 * Analyze candidate activity and generate insights
 */
export async function analyzeCandidateActivity(candidateProfile: string): Promise<string> {
  try {
    const model = vertexAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
    });

    const request = {
      contents: [
        {
          role: 'user' as const,
          parts: [
            {
              text: `Based on the candidate profile below, provide 3 key activity insights (Japanese, bullet points):
${candidateProfile}

Format: 
- Insight 1
- Insight 2
- Insight 3`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 200,
      },
    };

    const response = await model.generateContent(request);
    return response.response.candidates?.[0]?.content?.parts?.[0]?.text || '';
  } catch (error) {
    console.error('Error analyzing candidate activity:', error);
    throw new Error('Failed to analyze candidate activity');
  }
}
