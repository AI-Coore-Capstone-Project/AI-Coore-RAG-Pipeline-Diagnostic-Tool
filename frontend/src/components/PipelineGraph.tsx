"use client";
/**
 * Displays an interactive pipeline graph using React Flow.
 * Shows stage status, duration, selection, and primary fault attribution.
 *
 * @module
 */
import { useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MarkerType,
  Position,
  type Node,
  type Edge,
} from "@xyflow/react";

/** Describes an observed pipeline stage shown in the graph. */
type PipelineNode = {
  /** Unique node identifier. */
  node_id: string;

  /** Pipeline stage identifier. */
  stage: string;

  /** Display name for the node. */
  label: string;

  /** Recorded runtime status. */
  status: string;

  /** Duration in milliseconds, or null when unavailable. */
  duration_ms: number | null;
};

/** Describes a connection between two pipeline nodes. */
type PipelineEdge = {
  /** Starting node identifier. */
  from: string;

  /** Destination node identifier. */
  to: string;

  /** Connection category; currently not used to style the edge. */
  kind: string;
};

/** Properties used to render and interact with the pipeline graph. */
type Props = {
  /** Observed nodes and connections to display. */
  graph: {
    /** Pipeline nodes, positioned in their supplied array order. */
    nodes: PipelineNode[];

    /** Connections between the nodes. */
    edges: PipelineEdge[];
  };

  /** Identifier of the currently selected node. */
  selectedNodeId: string;

  /** Diagnosed primary stage whose matching nodes are marked. */
  primaryStage: string;

  /** Callback receiving the identifier of a clicked node. */
  onSelectNode: (nodeId: string) => void;
};
/**
 * Renders pipeline nodes and directed connections in a horizontal layout.
 *
 * Highlights the selected node and labels nodes matching the diagnosed
 * primary stage. Supports node selection, panning, and zooming while
 * disabling graph editing.
 *
 * @param props - Graph data and interaction settings.
 * @param props.graph - Pipeline nodes and connections.
 * @param props.selectedNodeId - Identifier of the selected node.
 * @param props.primaryStage - Primary diagnosed stage to mark.
 * @param props.onSelectNode - Callback invoked when a node is clicked.
 * @returns The interactive pipeline graph.
 */
export default function PipelineGraph({
  graph,
  selectedNodeId,
  primaryStage,
  onSelectNode,
}: Props) {
  const nodes = useMemo<Node[]>(
    () =>
      graph.nodes.map((node, index) => {
        const selected = node.node_id === selectedNodeId;
        const implicated = node.stage === primaryStage;

        return {
          id: node.node_id,
          position: { x: index * 290, y: 50 },
          sourcePosition: Position.Right,
          targetPosition: Position.Left,
          selected,
          data: {
            label: (
              <div className="text-left">
                <p className="text-xs text-slate-400">
                  Stage {index + 1}
                </p>

                <p className="mt-2 text-sm font-semibold text-slate-100">
                  {node.label}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  Runtime: {node.status} · {node.duration_ms == null ? "Unknown duration" : `${node.duration_ms.toFixed(2)} ms`}
                </p>

                {implicated && (
                  <p className="mt-3 text-xs text-amber-300">
                    Primary diagnosed fault
                  </p>
                )}
              </div>
            ),
          },
          style: {
            width: 235,
            minHeight: 130,
            padding: 18,
            borderRadius: 12,
            background: selected ? "#0c293b" : "#0f172a",
            border: `2px solid ${
              selected ? "#22d3ee" : implicated ? "#fbbf24" : "#334155"
            }`,
            boxShadow: selected
              ? "0 0 18px rgba(34, 211, 238, 0.12)"
              : "none",
          },
        };
      }),
    [graph.nodes, selectedNodeId, primaryStage]
  );

  const edges = useMemo<Edge[]>(
    () =>
      graph.edges.map((edge, index) => ({
        id: `${edge.from}-${edge.to}-${index}`,
        source: edge.from,
        target: edge.to,
        type: "smoothstep",
        style: {
          stroke: "#64748b",
          strokeWidth: 2,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "#64748b",
        },
      })),
    [graph.edges]
  );

  return (
    <div className="mt-5 h-[320px] overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodeClick={(_, node) => onSelectNode(node.id)}
        nodesDraggable={false}
        nodesConnectable={false}
        edgesReconnectable={false}
        deleteKeyCode={null}
        fitView
        fitViewOptions={{ padding: "20%" }}
        forceColorMode="dark"
        minZoom={0.25}
        maxZoom={1.5}
      >
        <Background color="#1e293b" gap={22} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}