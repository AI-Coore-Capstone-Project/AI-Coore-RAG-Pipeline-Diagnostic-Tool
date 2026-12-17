/**
 * Provides the frontend API request helper and shared types
 * for applications, traces, diagnostic results, and dashboard data.
 *
 * @module
 */

/**
 * Requests JSON data through the frontend API gateway without caching.
 *
 * @typeParam T - Expected response type; no runtime type validation is performed.
 * @param path - API path appended to `/api/`.
 * @param signal - Optional signal for cancelling the request.
 * @returns A promise containing the parsed response.
 * @throws An error if the request fails, JSON parsing fails,
 * or the server returns an unsuccessful HTTP status.
 */
export async function api<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/${path}`, { cache: "no-store", signal });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message ?? "Could not load diagnostic data.");
  return data as T;
}

/**
 * Represents one page of API results.
 *
 * @typeParam T - Type of item returned in the page.
 */
export type Page<T> = {
  /** Items included in this page. */
  items: T[];

  /** Cursor for the next page, or null when no further page exists. */
  next_cursor: string | null;
};

/** Describes an application registered with the diagnostic backend. */
export type App = {
  /** Unique application identifier. */
  app_id: string;

  /** Service name used to identify the application in telemetry. */
  service_name: string;

  /** Framework associated with the application. */
  framework: string;

  /** Environments registered for the application. */
  environments: string[];

  /** Timestamp of the most recent trace, or null if unavailable. */
  last_trace_at: string | null;
};

/** Describes a recorded pipeline execution and its diagnostic status. */
export type Execution = {
  /** Unique execution identifier. */
  execution_id: string;

  /** Associated telemetry trace identifier, or null if unavailable. */
  trace_id: string | null;

  /** Identifier of the application that produced the execution. */
  app_id: string;

  /** Execution environment, or null if unavailable. */
  environment: string | null;

  /** Execution start timestamp. */
  started_at: string;

  /** Execution duration in milliseconds, or null if unavailable. */
  duration_ms: number | null;

  /** Whether the execution completed or failed at runtime. */
  status: "completed" | "failed";

  /** Whether the execution has been flagged for investigation. */
  flagged: boolean;

  /** Current state of the diagnosis process. */
  diagnosis_state: string;
};

/** Describes a captured artifact that may provide diagnostic evidence. */
export type Artifact = {
  /** Unique artifact identifier. */
  artifact_id: string;

  /** Kind of information stored in the artifact. */
  kind: string;

  /** Reported availability of the artifact content. */
  availability: string;

  /** Artifact content, when supplied by the API. */
  content?: unknown;
};

/** Describes an observed pipeline node displayed in the execution graph. */
export type PipelineNode = {
  /** Unique node identifier within the graph. */
  node_id: string;

  /** Pipeline stage associated with the node. */
  stage: string;

  /** Display label for the node. */
  label: string;

  /** Recorded runtime status of the node. */
  status: string;

  /** Node duration in milliseconds, or null if unavailable. */
  duration_ms: number | null;

  /** Identifiers of artifacts associated with this node. */
  artifact_ids: string[];
};

/** Maps a diagnostic stage to its mechanisms, observations, and artifacts. */
export type DiagnosticStage = {
  /** Diagnostic stage identifier. */
  stage: string;

  /** Display label for the stage. */
  label: string;

  /** Failure mechanisms evaluated for this stage. */
  mechanisms: string[];

  /** Observed graph nodes associated with the stage. */
  observation_node_ids: string[];

  /** Artifacts associated with the diagnostic stage. */
  artifact_ids: string[];
};

/** Describes a diagnostic assessment and the evidence supporting it. */
export type Verdict = {
  /** Overall diagnostic outcome, such as an attribution or abstention. */
  status: string;

  /** Primary attributed stage, or null if none is assigned. */
  primary_stage: string | null;

  /** Primary failure mechanism, or null if none is established. */
  mechanism: string | null;

  /** Individual mechanism assessments, when supplied. */
  evaluations?: {
    /** Mechanism evaluated. */
    mechanism: string;

    /** Assessment status for the mechanism. */
    status: string;

    /** Explanation of the assessment. */
    rationale: string;

    /** Reported evidence score; not a calibrated probability. */
    confidence: number;
  }[];

  /** Unresolved mechanism checks and their remaining questions. */
  unresolved_mechanisms?: {
    /** Mechanism requiring additional evidence or clarification. */
    mechanism: string;

    /** Questions that remain unresolved. */
    questions: string[];
  }[];

  /** Overall uncalibrated evidence score, or null if unavailable. */
  confidence: number | null;

  /** Summary of the diagnostic result. */
  summary: string;

  /** Findings and citations linking them to captured artifacts. */
  evidence_trail: {
    /** Finding supported by the associated citations. */
    finding: string;

    /** References to supporting artifacts. */
    citations: {
      /** Identifier of the cited artifact. */
      artifact_id: string;

      /** Cited text, or null when no quote is provided. */
      quote: string | null;
    }[];
  }[];

  /** Recommended actions returned by the backend. */
  recommendations: {
    /** Suggested action. */
    action: string;
  }[];
};

/** Contains the execution, graph, artifacts, and latest diagnosis for a trace. */
export type TraceDetail = {
  /** Recorded execution information. */
  execution: Execution;

  /** Observed pipeline graph. */
  graph: {
    /** Pipeline nodes displayed in the graph. */
    nodes: PipelineNode[];

    /** Connections between pipeline nodes. */
    edges: {
      /** Identifier of the starting node. */
      from: string;

      /** Identifier of the destination node. */
      to: string;

      /** Kind of connection between the nodes. */
      kind: string;
    }[];
  };

  /** Diagnostic stage mappings, when supplied. */
  diagnostic_stages?: DiagnosticStage[];

  /** Execution-level artifact identifiers, when supplied. */
  execution_artifact_ids?: string[];

  /** Latest live diagnosis, or null when none is available. */
  latest_live_diagnosis: {
    /** Current diagnosis state. */
    state: string;

    /** Diagnostic verdict, when available. */
    verdict?: Verdict;

    /** Diagnosis error information, when available. */
    error?: {
      /** Error description returned by the backend. */
      message: string;
    };
  } | null;
};

/** Summarizes observed executions, failures, and diagnostic coverage. */
export type Counts = {
  /** Number of observed traces. */
  observed_traces: number;

  /** Number of traces flagged for investigation. */
  flagged_traces: number;

  /** Number of traces with runtime failures. */
  runtime_failed_traces: number;

  /** Number of flagged traces that have been analyzed. */
  analyzed_flagged_traces: number;

  /** Number of traces whose diagnosis abstained. */
  abstained_traces: number;

  /** Backend-reported abstention rate, or null if unavailable. */
  abstention_rate: number | null;
};

/** Contains health metrics for the dashboard's selected time window. */
export type Dashboard = {
  /** Time boundaries used to calculate the dashboard metrics. */
  window: {
    /** Inclusive start timestamp. */
    from: string;

    /** Exclusive end timestamp. */
    to: string;
  };

  /** Description of the telemetry coverage represented by the metrics. */
  coverage: string;

  /** Combined execution and diagnosis counts. */
  totals: Counts;

  /** Execution and diagnosis counts grouped by application. */
  apps: {
    /** Unique application identifier. */
    app_id: string;

    /** Application service name. */
    service_name: string;

    /** Counts associated with the application. */
    counts: Counts;
  }[];

  /** Stage timing summaries used to identify slow stages. */
  latency_bottlenecks: {
    /** Pipeline stage identifier. */
    stage: string;

    /** Average recorded stage duration in milliseconds. */
    avg_ms: number;

    /** Number of observations included in the average. */
    sample_count: number;
  }[];
};