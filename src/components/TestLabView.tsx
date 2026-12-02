import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Download, Play, Send, XCircle } from 'lucide-react';
import {
  CLASSROOM_TEST_CASES,
  ML4K_TRAINING_DATASET,
  type InquiryCategory,
} from '../chatbot/knowledgeBase';
import {
  INITIAL_CONVERSATION_CONTEXT,
  type ClassificationResult,
} from '../chatbot/engine';
import { classifyMessageWithMl4k, fetchMl4kStatus } from '../chatbot/api';

interface TestLabViewProps {
  onSendToChat: (question: string) => void;
}

interface TestRunItem {
  id: number;
  question: string;
  expectedCategory: InquiryCategory;
  expectedSnippet: string;
  result: ClassificationResult;
  passed: boolean;
}

export function TestLabView({ onSendToChat }: TestLabViewProps) {
  const [testResults, setTestResults] = useState<TestRunItem[] | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [ml4kConfigured, setMl4kConfigured] = useState<boolean | null>(null);
  const [customQuery, setCustomQuery] = useState('');
  const [customResult, setCustomResult] = useState<ClassificationResult | null>(null);
  const [copiedDataset, setCopiedDataset] = useState(false);

  useEffect(() => {
    void fetchMl4kStatus().then(setMl4kConfigured);
  }, []);

  const handleRunAllTests = async () => {
    setIsRunningTests(true);
    try {
      const executed = await Promise.all(
        CLASSROOM_TEST_CASES.map(async (tc) => {
          const result = await classifyMessageWithMl4k(tc.question, INITIAL_CONVERSATION_CONTEXT);
          const categoryMatch = result.category === tc.expectedCategory;
          const flavorMatch = tc.expectedFlavorId
            ? result.extractedFlavors[0]?.id === tc.expectedFlavorId
            : true;
          const snippetMatch = result.reply.includes(tc.expectedSnippet);

          return {
            id: tc.id,
            question: tc.question,
            expectedCategory: tc.expectedCategory,
            expectedSnippet: tc.expectedSnippet,
            result,
            passed: categoryMatch && flavorMatch && snippetMatch,
          };
        }),
      );
      setTestResults(executed);
    } finally {
      setIsRunningTests(false);
    }
  };

  const handleCustomTest = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customQuery.trim();
    if (!trimmed) return;
    const result = await classifyMessageWithMl4k(trimmed, INITIAL_CONVERSATION_CONTEXT);
    setCustomResult(result);
  };

  const handleCopyDataset = async () => {
    const csvLines = ['text,label'];
    for (const [label, samples] of Object.entries(ML4K_TRAINING_DATASET)) {
      for (const sample of samples) {
        csvLines.push(`"${sample.replace(/"/g, '""')}",${label}`);
      }
    }
    try {
      await navigator.clipboard.writeText(csvLines.join('\n'));
      setCopiedDataset(true);
      setTimeout(() => setCopiedDataset(false), 2000);
    } catch {
      setCopiedDataset(false);
    }
  };

  const handleDownloadCsv = () => {
    const csvLines = ['text,label'];
    for (const [label, samples] of Object.entries(ML4K_TRAINING_DATASET)) {
      for (const sample of samples) {
        csvLines.push(`"${sample.replace(/"/g, '""')}",${label}`);
      }
    }
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cakesis-ml4k-training-data.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const passedCount = testResults ? testResults.filter((r) => r.passed).length : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header Summary */}
      <section className="rounded-2xl border border-[#EAD8D0] bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#B63B5B]">
              Classroom Demonstration & Verification Lab
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#3B2621] sm:text-3xl">
              CakeSis 5-Category Test Suite
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#5A4038]">
              Run all 10 required verification questions to inspect internal inquiry classification, extracted cake flavors, and verified customer responses. Internal category labels stay hidden in the customer chat view.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunAllTests}
            disabled={isRunningTests}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#B63B5B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9E2F4C] disabled:bg-[#E3B9C3] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>{isRunningTests ? 'Running Tests...' : 'Run All 10 Tests'}</span>
          </button>
        </div>

        {testResults && (
          <div
            data-testid="test-suite-summary"
            className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#F0E1DA] pt-4 text-sm"
          >
            <span className="font-semibold text-[#3B2621] tabular-nums">
              Passed {passedCount} / {testResults.length} tests
            </span>
            <span aria-hidden="true" className="text-[#C7B0A7]">·</span>
            <span className="text-[#5A4038]">
              {ml4kConfigured
                ? 'Engine: Connected to Machine Learning for Kids API (with local guardrails)'
                : 'Engine: Local Intent & Flavor Classifier (add ML4K_API_KEY in Secrets to enable live ML4K)'}
            </span>
          </div>
        )}
      </section>

      {/* 10 Required Classroom Test Cases */}
      <section aria-labelledby="test-cases-heading" className="space-y-3">
        <h2 id="test-cases-heading" className="font-display text-xl font-bold text-[#3B2621]">
          Verification Questions (1–10)
        </h2>

        <div className="overflow-hidden rounded-2xl border border-[#EAD8D0] bg-white">
          <div className="divide-y divide-[#F2E4DE]">
            {CLASSROOM_TEST_CASES.map((tc) => {
              const run = testResults?.find((r) => r.id === tc.id);
              return (
                <div
                  key={tc.id}
                  data-testid={`test-row-${tc.id}`}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#755B53]">
                      <span className="tabular-nums font-semibold text-[#3B2621]">
                        #{tc.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#6D524A]">
                        Expected: {tc.expectedCategory}
                      </span>
                      {run && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              run.passed ? 'text-[#1E6B47]' : 'text-[#B3261E]'
                            }`}
                          >
                            {run.passed ? (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {run.passed ? 'PASS' : `FAIL (${run.result.category})`}
                          </span>
                        </>
                      )}
                    </div>

                    <p className="text-base font-semibold text-[#3B2621]">
                      “{tc.question}”
                    </p>

                    {run && (
                      <div className="mt-2 rounded-xl border border-[#F0E1DA] bg-[#FFF9F6] p-3 text-sm text-[#4A322C]">
                        <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-[#755B53]">
                          <span>Detected: {run.result.category}</span>
                          {run.result.extractedFlavors.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                Flavor:{' '}
                                {run.result.extractedFlavors.map((f) => f.name).join(', ')}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            Score confidence: {Math.round(run.result.confidence * 100)}%
                          </span>
                        </div>
                        <p className="whitespace-pre-line leading-relaxed">{run.result.reply}</p>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSendToChat(tc.question)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#E2C9C0] bg-white px-3.5 py-2 text-xs font-semibold text-[#3B2621] transition-colors hover:border-[#C94A6A] hover:bg-[#FCECEF] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5 text-[#B63B5B]" aria-hidden="true" />
                    <span>Test in Chat</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Custom Sandbox Classifier Tester */}
      <section className="rounded-2xl border border-[#EAD8D0] bg-white p-6">
        <h2 className="font-display text-xl font-bold text-[#3B2621]">
          Interactive Classifier Inspector
        </h2>
        <p className="mt-1 text-sm text-[#5A4038]">
          Try any phrasing or typo to inspect how CakeSis classifies the inquiry and extracts cake flavors.
        </p>

        <form onSubmit={handleCustomTest} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="custom-classifier-input" className="sr-only">
            Test a custom customer question
          </label>
          <input
            id="custom-classifier-input"
            type="text"
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            placeholder="Try e.g. 'Can I order Red Velvet Cake today?' or 'How much is choco?'"
            className="min-h-[44px] flex-1 rounded-xl border border-[#DFC7BE] bg-[#FFFDFB] px-4 py-2.5 text-sm text-[#3B2621] placeholder:text-[#967C74] focus:border-[#B63B5B] focus:outline-none focus:ring-2 focus:ring-[#FADCE4]"
          />
          <button
            type="submit"
            disabled={!customQuery.trim()}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#3B2621] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#543831] disabled:bg-[#C6B3AC] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Inspect Classification
          </button>
        </form>

        {customResult && (
          <div className="mt-4 rounded-xl border border-[#EED9D1] bg-[#FDF3EE] p-4 text-sm text-[#3B2621]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#6D524A]">
              <span>
                Category: <strong className="font-mono text-[#3B2621]">{customResult.category}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Extracted Flavor:{' '}
                <strong>
                  {customResult.extractedFlavors.length > 0
                    ? customResult.extractedFlavors.map((f) => `${f.name} (${f.formattedPrice})`).join(', ')
                    : 'None'}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Confidence: {Math.round(customResult.confidence * 100)}%
              </span>
            </div>
            <p className="mt-2 whitespace-pre-line leading-relaxed text-[#3B2621]">
              {customResult.reply}
            </p>
          </div>
        )}
      </section>

      {/* Machine Learning for Kids & Scratch Alignment Guide */}
      <section className="rounded-2xl border border-[#EAD8D0] bg-[#FDF3EE] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#3B2621]">
              Machine Learning for Kids & Scratch Alignment
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#5A4038]">
              {ml4kConfigured === true ? (
                <>
                  <strong>Live ML4K Connected:</strong> CakeSis is actively classifying messages through your server-side <code>ML4K_API_KEY</code> proxy route while keeping verified Mira’s Cake pricing and availability guardrails intact.
                </>
              ) : (
                <>
                  <strong>Local Classifier Mode:</strong> CakeSis is currently using its local rule-based and weighted classifier. To connect your live Machine Learning for Kids model, save your project key as <code>ML4K_API_KEY</code> in AI Studio Settings → Secrets and restart.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyDataset}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DFC7BE] bg-white px-3.5 py-2 text-xs font-semibold text-[#3B2621] hover:border-[#C94A6A] hover:bg-[#FCECEF] whitespace-nowrap cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5 text-[#B63B5B]" aria-hidden="true" />
              <span>{copiedDataset ? 'Copied CSV' : 'Copy Training CSV'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DFC7BE] bg-white px-3.5 py-2 text-xs font-semibold text-[#3B2621] hover:border-[#C94A6A] hover:bg-[#FCECEF] whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#B63B5B]" aria-hidden="true" />
              <span>Download CSV</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
