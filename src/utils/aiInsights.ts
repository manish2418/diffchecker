export interface AIInsight {
  category: string;
  insight: string;
  severity: 'high' | 'medium' | 'low';
  recommendation?: string;
}

export const generateAIInsights = async (
  changes: any[],
  apiKey?: string
): Promise<AIInsight[]> => {
  if (!apiKey) {
    return generateLocalInsights(changes);
  }
  
  try {
    const models = ['gpt-4o', 'gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo'];
    let lastError: Error | null = null;
    
    for (const model of models) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: model,
            messages: [
              {
                role: 'system',
                content: 'You are an expert data analyst. Analyze Excel sheet changes and provide intelligent insights, categorizing changes and identifying patterns. Always respond with valid JSON array format.',
              },
              {
                role: 'user',
                content: `Analyze these Excel changes and provide insights in JSON format:\n\n${JSON.stringify(changes.slice(0, 50), null, 2)}\n\nRespond with a JSON array of objects, each with: category (string), insight (string), severity ("high"|"medium"|"low"), and optional recommendation (string). Example: [{"category":"Trend Analysis","insight":"Most changes are increases","severity":"medium","recommendation":"Review trends"}]`,
              },
            ],
            temperature: 0.7,
            max_tokens: 1500,
          }),
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const errorCode = errorData.error?.code;
          const errorMessage = errorData.error?.message || `API request failed with status ${response.status}`;
          
          if (errorCode === 'model_not_found' || response.status === 404) {
            continue;
          }
          
          if (errorCode === 'insufficient_quota' || errorCode === 'billing_not_active') {
            console.warn('OpenAI API quota exceeded or billing not active. Using local insights.');
            return generateLocalInsights(changes);
          }
          
          lastError = new Error(errorMessage);
          if (model === models[models.length - 1]) {
            throw lastError;
          }
          continue;
        }
        
        const data = await response.json();
        const content = data.choices[0]?.message?.content || '';
        
        if (!content) {
          throw new Error('Empty response from API');
        }
        
        try {
          const parsed = JSON.parse(content);
          let insights: AIInsight[] = [];
          
          if (Array.isArray(parsed)) {
            insights = parsed;
          } else if (parsed.insights && Array.isArray(parsed.insights)) {
            insights = parsed.insights;
          } else if (typeof parsed === 'object') {
            insights = [parsed as AIInsight];
          }
          
          if (insights.length > 0 && insights[0].category && insights[0].insight) {
            return insights;
          }
          
          throw new Error('Invalid response format');
        } catch (parseError) {
          console.error('Failed to parse AI response:', parseError);
          return generateLocalInsights(changes);
        }
      } catch (error) {
        lastError = error as Error;
        if (model === models[models.length - 1]) {
          throw error;
        }
        continue;
      }
    }
    
    throw lastError || new Error('All models failed');
  } catch (error) {
    console.error('AI API Error:', error);
    return generateLocalInsights(changes);
  }
};

const generateLocalInsights = (changes: any[]): AIInsight[] => {
  const insights: AIInsight[] = [];
  
  const modifiedChanges = changes.filter((c) => c.type === 'modified');
  const addedChanges = changes.filter((c) => c.type === 'added');
  const removedChanges = changes.filter((c) => c.type === 'removed');
  
  if (modifiedChanges.length > 0) {
    const numericChanges = modifiedChanges.filter((c) => {
      const oldNum = parseFloat(String(c.oldValue));
      const newNum = parseFloat(String(c.newValue));
      return !isNaN(oldNum) && !isNaN(newNum);
    });
    
    if (numericChanges.length > 0) {
      const increases = numericChanges.filter((c) => {
        const oldNum = parseFloat(String(c.oldValue));
        const newNum = parseFloat(String(c.newValue));
        return newNum > oldNum;
      });
      
      const decreases = numericChanges.filter((c) => {
        const oldNum = parseFloat(String(c.oldValue));
        const newNum = parseFloat(String(c.newValue));
        return newNum < oldNum;
      });
      
      if (increases.length > decreases.length) {
        insights.push({
          category: 'Trend Analysis',
          insight: `Most numeric changes show increases (${increases.length} increases vs ${decreases.length} decreases)`,
          severity: 'medium',
          recommendation: 'Review the increasing trends to ensure they align with business expectations.',
        });
      } else if (decreases.length > increases.length) {
        insights.push({
          category: 'Trend Analysis',
          insight: `Most numeric changes show decreases (${decreases.length} decreases vs ${increases.length} increases)`,
          severity: 'high',
          recommendation: 'Investigate the decreasing trends as they may indicate issues requiring attention.',
        });
      }
    }
  }
  
  if (addedChanges.length > 0) {
    insights.push({
      category: 'Data Growth',
      insight: `${addedChanges.length} new records were added`,
      severity: 'low',
      recommendation: 'Verify that new additions are expected and properly integrated.',
    });
  }
  
  if (removedChanges.length > 0) {
    insights.push({
      category: 'Data Reduction',
      insight: `${removedChanges.length} records were removed`,
      severity: 'medium',
      recommendation: 'Confirm that removals are intentional and documented.',
    });
  }
  
  const fieldChanges = new Map<string, number>();
  modifiedChanges.forEach((c) => {
    fieldChanges.set(c.field, (fieldChanges.get(c.field) || 0) + 1);
  });
  
  const mostChangedField = Array.from(fieldChanges.entries())
    .sort((a, b) => b[1] - a[1])[0];
  
  if (mostChangedField && mostChangedField[1] > 5) {
    insights.push({
      category: 'Field Analysis',
      insight: `Field "${mostChangedField[0]}" has the most changes (${mostChangedField[1]} modifications)`,
      severity: 'medium',
      recommendation: 'Focus review on this field as it appears to be frequently updated.',
    });
  }
  
  return insights;
};
