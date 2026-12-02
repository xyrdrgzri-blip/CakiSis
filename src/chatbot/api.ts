import {
  processCustomerMessage,
  type ClassificationResult,
  type ConversationContext,
  type ExternalModelPrediction,
} from './engine';

interface ServerClassifyResponse {
  source?: 'ml4k' | 'local';
  configured?: boolean;
  prediction?: ExternalModelPrediction | null;
}

export async function fetchMl4kStatus(): Promise<boolean> {
  try {
    const res = await fetch('/api/ml4k-status');
    if (!res.ok) return false;
    const data = (await res.json()) as { configured?: boolean };
    return Boolean(data.configured);
  } catch {
    return false;
  }
}

export async function classifyMessageWithMl4k(
  message: string,
  context: ConversationContext,
): Promise<ClassificationResult> {
  let externalPrediction: ExternalModelPrediction | null = null;

  try {
    const res = await fetch('/api/classify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });

    if (res.ok) {
      const data = (await res.json()) as ServerClassifyResponse;
      if (data.source === 'ml4k' && data.prediction) {
        externalPrediction = data.prediction;
      }
    }
  } catch {
    // Seamless fallback to local engine
  }

  return processCustomerMessage(message, context, externalPrediction);
}
