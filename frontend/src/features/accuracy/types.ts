/**
 * Defines benchmark result types, outcome display settings,
 * and formatting helpers for the diagnostic accuracy page.
 *
 * @module
 */

/** Outcome assigned to an evaluated test case. */
export type Outcome = "correct" | "incorrect" | "abstained" | "error";

/** Expected and observed results for one benchmark case. */
export type CaseResult = {
  /** Identifier associated with the case execution. */
  run_id: string;

  /** Whether the case is a control, single fault, or multiple faults. */
  kind: "control" | "fault" | "multi_fault";

  /** Human-readable description of the case. */
  description: string;

  /** Expected primary attribution, or null when none is expected. */
  expected_root: Attribution | null;

  /** Predicted primary attribution, or null when none is assigned. */
  predicted_root: Attribution | null;

  /** Failure mechanisms expected in the case. */
  expected_faults: string[];

  /** Failure mechanisms reported by the diagnostic tool. */
  predicted_faults: string[];

  /** Scored outcome for the case. */
  outcome: Outcome;

  /** Reported diagnostic status. */
  status: string;

  /** Whether the case passed its scoring checks. */
  correct: boolean;
};

/** Associates a failure mechanism with its technical pipeline stage. */
type Attribution = {
  /** Failure mechanism identifier. */
  mechanism: string;

  /** Technical stage associated with the mechanism. */
  technical_stage: string;
};

/** Evaluation counts and scores for one failure mechanism. */
export type MechanismMetrics = {
  /** Number of cases expected to contain the mechanism. */
  support: number;

  /** Number of predictions containing the mechanism. */
  predicted: number;

  /** Number of correctly predicted mechanism labels. */
  true_positives: number;

  /** Correct predictions divided by predictions, or null if unavailable. */
  precision: number | null;

  /** Correct predictions divided by expected cases, or null if unavailable. */
  recall: number | null;
};

/** Aggregate scores and metadata for a benchmark run. */
export type Summary = {
  /** Exact root, complete fault-set, and expected-status accuracy. */
  suite_accuracy: number | null;

  /** Exact primary mechanism and stage accuracy on fault cases. */
  primary_accuracy: number | null;

  /** Primary technical stage accuracy on fault cases. */
  stage_accuracy: number | null;

  /** Aggregate mechanism precision, or null if unavailable. */
  mechanism_precision: number | null;

  /** Aggregate mechanism recall, or null if unavailable. */
  mechanism_recall: number | null;

  /** Number of attempted cases. */
  attempted: number;

  /** Number of cases that encountered execution errors. */
  errors: number;

  /** Diagnostic judge model, or null if unavailable. */
  model: string | null;

  /** Version of the failure taxonomy used for evaluation. */
  taxonomy_version: number;
};

/** Tracks a benchmark run's progress and available results. */
export type AccuracyRun = {
  /** Unique benchmark run identifier. */
  run_id: string;

  /** Current lifecycle state of the run. */
  state: "queued" | "running" | "completed" | "completed_with_errors" | "failed";

  /** Timestamp when the run was created. */
  created_at: string;

  /** Start timestamp, or null before the run starts. */
  started_at: string | null;

  /** Finish timestamp, or null before the run finishes. */
  finished_at: string | null;

  /** Reported run error, or null when none is provided. */
  error_message: string | null;

  /** Total number of cases in the run. */
  total_cases: number;

  /** Number of cases that have finished processing. */
  finished_cases: number;

  /** Aggregate results, or null when unavailable. */
  summary: Summary | null;

  /** Detailed results, when included in the API response. */
  report?: {
    /** Individual benchmark case results. */
    cases: CaseResult[];

    /** Evaluation metrics grouped by mechanism identifier. */
    mechanism_metrics: Record<string, MechanismMetrics>;
  };
};

/** Benchmark history and the current user's run capability. */
export type AccuracyHistory = {
  /** Available benchmark runs. */
  items: AccuracyRun[];

  /** Number of cases configured for the suite. */
  suite_cases: number;

  /** Whether the current user can request a new run. */
  can_run: boolean;
};

/** Labels and colors used to display benchmark outcomes. */
export const outcomes: Record<Outcome, { label: string; color: string }> = {
  correct: { label: "Correct", color: "#34d399" },
  incorrect: { label: "Incorrect", color: "#fb7185" },
  abstained: { label: "Abstained", color: "#fbbf24" },
  error: { label: "Execution error", color: "#a78bfa" },
};

/**
 * Checks whether a benchmark run is queued or running.
 *
 * @param run - Benchmark run to inspect.
 * @returns True when the run is queued or running.
 */
export const isActive = (run: AccuracyRun) =>
  run.state === "queued" || run.state === "running";

/**
 * Determines whether benchmark history should continue polling.
 *
 * @param history - Available benchmark runs.
 * @returns True when at least one run is queued or running.
 */
export const pollHistory = (history: AccuracyHistory) =>
  history.items.some(isActive);

/**
 * Formats a fractional value as a percentage.
 *
 * @param value - Fractional value, or null or undefined.
 * @returns A percentage with one decimal place, or a dash if unavailable.
 */
export function percent(value: number | null | undefined) {
  return value == null ? "—" : `${(value * 100).toFixed(1)}%`;
}

/**
 * Converts an identifier into lowercase text with spaces.
 *
 * @param value - Identifier to format.
 * @returns Lowercase text with underscores replaced by spaces.
 */
export function readable(value: string) {
  return value.toLowerCase().replaceAll("_", " ");
}

/**
 * Formats a date using the viewer's locale and local time zone.
 *
 * @param date - Date string to format.
 * @returns A localized date and time label.
 */
export function dateLabel(date: string) {
  return new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}