import OpenAI from 'openai';

// Lazy initialization of OpenAI client
let openai = null;

const getOpenAIClient = () => {
  if (!openai) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not set in environment variables');
    }
    openai = new OpenAI({
      apiKey: apiKey,
    });
  }
  return openai;
};

// Receipt Parsing using Vision API
export const parseReceipt = async (imageUrl) => {
  try {
    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: 'gpt-4-vision-preview',
      messages: [
        {
          role: 'system',
          content:
            'You are a receipt parser. Extract amount, date, currency, items, merchant name, and suspected payer. Respond in JSON only with this structure: {amount: number, date: string, currency: string, items: array, merchant: string, suspectedPayer: string}.',
        },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Parse this receipt and extract all relevant information.',
            },
            {
              type: 'image_url',
              image_url: { url: imageUrl },
            },
          ],
        },
      ],
      max_tokens: 500,
    });

    const content = response.choices[0].message.content;
    // Try to parse JSON from the response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(content);
  } catch (error) {
    console.error('Receipt parsing error:', error);
    if (error.status === 429 || error.message?.includes('quota') || error.message?.includes('rate limit')) {
      throw new Error('OpenAI API quota exceeded. Please add credits to your OpenAI account.');
    } else if (error.status === 401 || error.message?.includes('Invalid API key')) {
      throw new Error('OpenAI API key is invalid. Please check your API key.');
    }
    throw new Error(`Failed to parse receipt: ${error.message || 'Unknown error'}`);
  }
};

// AI Group Summary
export const generateGroupSummary = async (expensesData) => {
  try {
    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are a friendly expense tracker assistant. Create a simple 3-sentence friendly summary of group expenses.',
        },
        {
          role: 'user',
          content: `Here are the group expenses (JSON): ${JSON.stringify(expensesData)}. Create a simple 3-sentence friendly summary.`,
        },
      ],
      max_tokens: 200,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Summary generation error:', error);
    
    // Provide more specific error messages
    if (error.status === 429 || error.message?.includes('quota') || error.message?.includes('rate limit')) {
      throw new Error('OpenAI API quota exceeded. Please add credits to your OpenAI account or check your billing settings.');
    } else if (error.status === 401 || error.message?.includes('Invalid API key')) {
      throw new Error('OpenAI API key is invalid. Please check your API key in the .env file.');
    } else if (error.message?.includes('model')) {
      throw new Error('OpenAI model access issue. You may not have access to gpt-4. Please check your OpenAI account limits.');
    } else {
      throw new Error(`Failed to generate summary: ${error.message || 'Unknown error'}`);
    }
  }
};

// AI Settlement Explanation
export const explainSettlement = async (settlements) => {
  try {
    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content:
            'Convert these computed settlement transactions into a friendly explanation.',
        },
        {
          role: 'user',
          content: `Here are the settlement transactions: ${JSON.stringify(settlements)}. Convert these into a friendly explanation.`,
        },
      ],
      max_tokens: 300,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Settlement explanation error:', error);
    if (error.status === 429 || error.message?.includes('quota') || error.message?.includes('rate limit')) {
      throw new Error('OpenAI API quota exceeded. Please add credits to your OpenAI account.');
    } else if (error.status === 401 || error.message?.includes('Invalid API key')) {
      throw new Error('OpenAI API key is invalid. Please check your API key.');
    }
    throw new Error(`Failed to explain settlement: ${error.message || 'Unknown error'}`);
  }
};

// AI Dispute Resolver
export const resolveDispute = async (disputeText, expenseData) => {
  try {
    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are a fair dispute resolver. Suggest a fair split and output the result as JSON with this structure: {suggestedSplit: object, explanation: string (2 lines)}.',
        },
        {
          role: 'user',
          content: `Here is a conflict: "${disputeText}". Expense data: ${JSON.stringify(expenseData)}. Suggest a fair split and output the result as JSON + a 2-line explanation.`,
        },
      ],
      max_tokens: 400,
    });

    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(content);
  } catch (error) {
    console.error('Dispute resolution error:', error);
    if (error.status === 429 || error.message?.includes('quota') || error.message?.includes('rate limit')) {
      throw new Error('OpenAI API quota exceeded. Please add credits to your OpenAI account.');
    } else if (error.status === 401 || error.message?.includes('Invalid API key')) {
      throw new Error('OpenAI API key is invalid. Please check your API key.');
    }
    throw new Error(`Failed to resolve dispute: ${error.message || 'Unknown error'}`);
  }
};

// AI Chat Assistant
export const processChatCommand = async (userMessage, context) => {
  try {
    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are a command interpreter for an expense tracking app. Interpret user commands and output JSON describing the action and required fields. Actions can be: add_expense, summarize, get_balance, or other valid commands. Output format: {action: string, fields: object}.',
        },
        {
          role: 'user',
          content: `User command: "${userMessage}". Context: ${JSON.stringify(context)}. Interpret this command and output JSON describing the action and required fields.`,
        },
      ],
      max_tokens: 500,
    });

    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(content);
  } catch (error) {
    console.error('Chat processing error:', error);
    if (error.status === 429 || error.message?.includes('quota') || error.message?.includes('rate limit')) {
      throw new Error('OpenAI API quota exceeded. Please add credits to your OpenAI account.');
    } else if (error.status === 401 || error.message?.includes('Invalid API key')) {
      throw new Error('OpenAI API key is invalid. Please check your API key.');
    }
    throw new Error(`Failed to process chat command: ${error.message || 'Unknown error'}`);
  }
};

