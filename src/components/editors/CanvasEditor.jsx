import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Circle, Diamond, Maximize2, Pencil, Slash, Square, Trash2 } from 'lucide-react';
import { parseCanvasContent } from '../../lib/noteUtils';
import { useTheme } from '../../context/ThemeContext';

function StartEndNode({ data, selected }) {
  return (
    <div className="relative flex h-[74px] w-[176px] items-center justify-center">
      <svg
        viewBox="0 0 180 78"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <ellipse
          cx="92"
          cy="41"
          rx="83"
          ry="33"
          fill={selected ? '#2563eb' : '#13172b'}
        />
        <ellipse
          cx="88"
          cy="37"
          rx="83"
          ry="33"
          fill={selected ? '#67e8f9' : '#5eead4'}
          stroke={selected ? '#2563eb' : '#13172b'}
          strokeWidth="2.5"
        />
      </svg>
      <Handle
        type="target"
        position={Position.Top}
        className="!top-[2px] !h-3 !w-3 !border-2 !border-[#13172b] !bg-[#fbf5e8]"
      />
      <span className="relative z-10 line-clamp-2 max-w-[136px] break-words px-3 text-center text-sm font-black leading-tight text-[#13172b]">
        {data?.label || 'Start / End'}
      </span>
      {selected && (
        <span
          title="Edit label in toolbar or double-click"
          className="absolute -right-1 -top-1 z-20 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#13172b] bg-[#fbf5e8] text-[#13172b] shadow-[2px_2px_0px_#13172b]"
        >
          <Pencil className="h-2.5 w-2.5" />
        </span>
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bottom-[2px] !h-3 !w-3 !border-2 !border-[#13172b] !bg-[#fbf5e8]"
      />
    </div>
  );
}

function InputOutputNode({ data, selected }) {
  return (
    <div className="relative flex h-[74px] w-[192px] items-center justify-center">
      <svg
        viewBox="0 0 196 78"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <polygon
          points="32,7 190,7 166,71 8,71"
          fill={selected ? '#2563eb' : '#13172b'}
        />
        <polygon
          points="28,3 186,3 162,67 4,67"
          fill={selected ? '#fed7aa' : '#67e8f9'}
          stroke={selected ? '#2563eb' : '#13172b'}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <Handle
        type="target"
        position={Position.Top}
        className="!top-[1px] !h-3 !w-3 !border-2 !border-[#13172b] !bg-[#fbf5e8]"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!left-[13px] !h-3 !w-3 !border-2 !border-[#13172b] !bg-[#fbf5e8]"
      />
      <span className="relative z-10 line-clamp-2 max-w-[130px] break-words px-3 text-center text-sm font-black leading-tight text-[#13172b]">
        {data?.label || 'Input / Output'}
      </span>
      {selected && (
        <span
          title="Edit label in toolbar or double-click"
          className="absolute -right-1 -top-1 z-20 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#13172b] bg-[#fbf5e8] text-[#13172b] shadow-[2px_2px_0px_#13172b]"
        >
          <Pencil className="h-2.5 w-2.5" />
        </span>
      )}
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!right-[14px] !h-3 !w-3 !border-2 !border-[#13172b] !bg-[#fbf5e8]"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bottom-[4px] !h-3 !w-3 !border-2 !border-[#13172b] !bg-[#fbf5e8]"
      />
    </div>
  );
}

function ProcessNode({ data, selected }) {
  return (
    <div
      className={`flex min-h-[64px] min-w-[175px] max-w-[230px] items-center justify-center rounded-[3px] border-2 px-4 py-3 text-center text-sm font-extrabold transition ${
        selected
          ? 'border-[#2563eb] bg-[#dbeafe] text-[#13172b] shadow-[4px_4px_0px_#2563eb] ring-2 ring-[#2563eb] dark:bg-[#2563eb] dark:text-white'
          : 'border-[#13172b] bg-[#fbf5e8] text-[#13172b] shadow-[4px_4px_0px_#13172b] dark:bg-[#1b2240] dark:text-[#fbf5e8]'
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-3 !w-3 !border-2 !border-[#13172b] !bg-[#2563eb]"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!h-3 !w-3 !border-2 !border-[#13172b] !bg-[#2563eb]"
      />
      <span className="line-clamp-3 break-words leading-tight">{data?.label || 'Process'}</span>
      {selected && (
        <span
          title="Edit label in toolbar or double-click"
          className="absolute -right-2 -top-2 z-20 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#13172b] bg-[#fbf5e8] text-[#13172b] shadow-[2px_2px_0px_#13172b]"
        >
          <Pencil className="h-2.5 w-2.5" />
        </span>
      )}
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!h-3 !w-3 !border-2 !border-[#13172b] !bg-[#2563eb]"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-3 !w-3 !border-2 !border-[#13172b] !bg-[#2563eb]"
      />
    </div>
  );
}

function DecisionNode({ data, selected }) {
  return (
    <div className="relative flex h-[118px] w-[184px] items-center justify-center">
      <svg
        viewBox="0 0 188 122"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <polygon
          points="94,7 183,62 94,117 5,62"
          fill={selected ? '#ff6b35' : '#13172b'}
        />
        <polygon
          points="90,3 179,58 90,113 1,58"
          fill={selected ? '#fed7aa' : '#ddd6fe'}
          stroke={selected ? '#ff6b35' : '#13172b'}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <Handle
        type="target"
        position={Position.Top}
        className="!top-[1px] !h-3 !w-3 !border-2 !border-[#13172b] !bg-[#ff6b35]"
      />
      <span className="relative z-10 line-clamp-2 max-w-[112px] break-words px-2 text-center text-xs font-black leading-tight text-[#13172b]">
        {data?.label || 'Decision?'}
      </span>
      {selected && (
        <span
          title="Edit label in toolbar or double-click"
          className="absolute right-2 top-2 z-20 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#13172b] bg-[#fbf5e8] text-[#13172b] shadow-[2px_2px_0px_#13172b]"
        >
          <Pencil className="h-2.5 w-2.5" />
        </span>
      )}
      <Handle
        type="source"
        position={Position.Left}
        id="no"
        className="!left-[0px] !h-3 !w-3 !border-2 !border-[#13172b] !bg-[#ff6b35]"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="yes"
        className="!right-[3px] !h-3 !w-3 !border-2 !border-[#13172b] !bg-[#ff6b35]"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="next"
        className="!bottom-[4px] !h-3 !w-3 !border-2 !border-[#13172b] !bg-[#ff6b35]"
      />
    </div>
  );
}

const nodeTypes = {
  startEnd: StartEndNode,
  inputOutput: InputOutputNode,
  process: ProcessNode,
  decision: DecisionNode,
};

function CanvasFlowInner({ title, onTitleChange, content, onContentChange }) {
  const { theme } = useTheme();
  const initialData = useMemo(() => parseCanvasContent(content), []);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialData.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialData.edges);
  const { fitView } = useReactFlow();
  const isFirstRender = useRef(true);
  const labelInputRef = useRef(null);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    onContentChange(JSON.stringify({ nodes, edges }));
  }, [nodes, edges, onContentChange]);

  const selectedNodes = useMemo(() => nodes.filter((n) => n.selected), [nodes]);
  const selectedEdges = useMemo(() => edges.filter((e) => e.selected), [edges]);
  const activeNode = selectedNodes.length === 1 ? selectedNodes[0] : null;
  const activeEdge = selectedEdges.length === 1 && selectedNodes.length === 0 ? selectedEdges[0] : null;

  const onConnect = useCallback(
    (params) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            type: 'smoothstep',
            style: { strokeWidth: 2.5 },
            markerEnd: { type: MarkerType.ArrowClosed },
          },
          eds
        )
      );
    },
    [setEdges]
  );

  const addNode = (type) => {
    const defaultLabels = {
      startEnd: 'Start / End',
      inputOutput: 'Input / Output',
      process: 'Process Step',
      decision: 'Condition?',
    };
    const offset = (nodes.length % 6) * 28;
    const newNode = {
      id: `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type,
      position: { x: 160 + offset, y: 80 + offset },
      data: { label: defaultLabels[type] || 'Node' },
    };
    setNodes((nds) => nds.map((n) => ({ ...n, selected: false })).concat({ ...newNode, selected: true }));
  };

  const updateSelectedNodeLabel = (nextLabel) => {
    if (!activeNode) return;
    setNodes((nds) =>
      nds.map((n) =>
        n.id === activeNode.id ? { ...n, data: { ...n.data, label: nextLabel } } : n
      )
    );
  };

  const updateSelectedEdgeLabel = (nextLabel) => {
    if (!activeEdge) return;
    setEdges((eds) =>
      eds.map((e) => (e.id === activeEdge.id ? { ...e, label: nextLabel } : e))
    );
  };

  const deleteSelected = () => {
    const selectedNodeIds = new Set(selectedNodes.map((n) => n.id));
    const selectedEdgeIds = new Set(selectedEdges.map((e) => e.id));
    if (selectedNodeIds.size === 0 && selectedEdgeIds.size === 0) return;

    setNodes((nds) => nds.filter((n) => !selectedNodeIds.has(n.id)));
    setEdges((eds) =>
      eds.filter(
        (e) =>
          !selectedEdgeIds.has(e.id) &&
          !selectedNodeIds.has(e.source) &&
          !selectedNodeIds.has(e.target)
      )
    );
  };

  const focusLabelInput = () => {
    requestAnimationFrame(() => {
      labelInputRef.current?.focus();
      labelInputRef.current?.select();
    });
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-4 sm:p-6">
      <input
        type="text"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="Flowchart title..."
        className="w-full border-none bg-transparent text-2xl font-black tracking-tight text-[#13172b] placeholder-slate-400 focus:outline-none dark:text-[#fbf5e8] dark:placeholder-slate-500"
      />

      {/* Flowchart Toolbar */}
      <div className="toon-panel flex flex-col gap-2.5 rounded-xl bg-[#efe3ca] p-2.5 dark:bg-[#1b2240]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => addNode('startEnd')}
              className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-[#5eead4] px-2.5 py-1.5 text-xs font-extrabold text-[#13172b] hover:bg-[#99f6e4]"
            >
              <Circle className="h-3.5 w-3.5" />
              + Start / End
            </button>
            <button
              type="button"
              onClick={() => addNode('inputOutput')}
              className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-[#67e8f9] px-2.5 py-1.5 text-xs font-extrabold text-[#13172b] hover:bg-[#a5f3fc]"
            >
              <Slash className="h-3.5 w-3.5 -rotate-12" />
              + Input / Output
            </button>
            <button
              type="button"
              onClick={() => addNode('process')}
              className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-[#fbf5e8] px-2.5 py-1.5 text-xs font-extrabold text-[#13172b] hover:bg-[#cffafe]"
            >
              <Square className="h-3.5 w-3.5" />
              + Process
            </button>
            <button
              type="button"
              onClick={() => addNode('decision')}
              className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-[#ddd6fe] px-2.5 py-1.5 text-xs font-extrabold text-[#13172b] hover:bg-[#c4b5fd]"
            >
              <Diamond className="h-3.5 w-3.5" />
              + Decision
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fitView({ padding: 0.2, duration: 300 })}
              className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#13172b] hover:bg-[#cffafe] dark:bg-[#13172b] dark:text-[#fbf5e8]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Fit View
            </button>

            <button
              type="button"
              onClick={deleteSelected}
              disabled={selectedNodes.length === 0 && selectedEdges.length === 0}
              className="toon-btn inline-flex items-center gap-1.5 rounded-xl bg-[#fee2e2] px-2.5 py-1.5 text-xs font-extrabold text-[#991b1b] hover:bg-[#fecaca] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Selected
            </button>
          </div>
        </div>

        {(activeNode || activeEdge) && (
          <div className="flex flex-wrap items-center gap-2 border-t-2 border-[#13172b]/15 pt-2 dark:border-white/10">
            {activeNode && (
              <div className="flex w-full max-w-lg items-center gap-2 rounded-xl border-2 border-[#13172b] bg-white px-3 py-1.5 focus-within:ring-2 focus-within:ring-[#22d3ee] dark:border-[#2e3866] dark:bg-[#13172b]">
                <Pencil className="h-3.5 w-3.5 shrink-0 text-[#2563eb] dark:text-[#67e8f9]" />
                <span className="shrink-0 text-xs font-extrabold text-[#2563eb] dark:text-[#67e8f9]">
                  Shape Label:
                </span>
                <input
                  ref={labelInputRef}
                  type="text"
                  value={activeNode.data?.label || ''}
                  onChange={(e) => updateSelectedNodeLabel(e.target.value)}
                  placeholder="Type label for selected shape..."
                  className="w-full border-b border-dashed border-slate-300 bg-transparent pb-0.5 text-sm font-bold text-[#13172b] focus:border-[#2563eb] focus:outline-none dark:border-[#2e3866] dark:text-[#fbf5e8] dark:focus:border-[#67e8f9]"
                />
                <button
                  type="button"
                  onClick={focusLabelInput}
                  title="Edit shape label"
                  aria-label="Edit shape label"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#13172b] bg-[#5eead4] px-2 py-0.5 text-[11px] font-extrabold text-[#13172b] hover:bg-[#99f6e4]"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
              </div>
            )}

            {activeEdge && (
              <div className="flex w-full max-w-md items-center gap-2 rounded-xl border-2 border-[#13172b] bg-white px-3 py-1.5 focus-within:ring-2 focus-within:ring-[#22d3ee] dark:border-[#2e3866] dark:bg-[#13172b]">
                <Pencil className="h-3.5 w-3.5 shrink-0 text-[#2563eb] dark:text-[#67e8f9]" />
                <span className="shrink-0 text-xs font-extrabold text-[#2563eb] dark:text-[#67e8f9]">
                  Arrow Label:
                </span>
                <input
                  ref={labelInputRef}
                  type="text"
                  value={activeEdge.label || ''}
                  onChange={(e) => updateSelectedEdgeLabel(e.target.value)}
                  placeholder="e.g. Yes / No"
                  className="w-full border-b border-dashed border-slate-300 bg-transparent pb-0.5 text-sm font-bold text-[#13172b] focus:border-[#2563eb] focus:outline-none dark:border-[#2e3866] dark:text-[#fbf5e8] dark:focus:border-[#67e8f9]"
                />
                <button
                  type="button"
                  onClick={focusLabelInput}
                  title="Edit arrow label"
                  aria-label="Edit arrow label"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#13172b] bg-[#5eead4] px-2 py-0.5 text-[11px] font-extrabold text-[#13172b] hover:bg-[#99f6e4]"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* React Flow Canvas */}
      <div className="toon-panel relative min-h-[440px] w-full flex-1 overflow-hidden rounded-2xl bg-[#dff8ff]/70 dark:bg-[#0f1428]">
        <div className="absolute inset-0">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            colorMode={theme}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeDoubleClick={focusLabelInput}
            onEdgeDoubleClick={focusLabelInput}
            defaultEdgeOptions={{
              type: 'smoothstep',
              style: { strokeWidth: 2.5 },
              markerEnd: { type: MarkerType.ArrowClosed },
            }}
            fitView
            deleteKeyCode={['Backspace', 'Delete']}
          >
            <Background
              gap={20}
              size={1.6}
              color={theme === 'dark' ? '#38bdf8' : '#13172b'}
            />
            <Controls />
            <MiniMap zoomable pannable />
          </ReactFlow>
        </div>
      </div>

      <p className="text-xs font-bold text-[#262c47] dark:text-[#c4b5fd]">
        Tip: Drag from a handle dot to connect arrows. Click or double-click any shape or arrow to edit its label.
      </p>
    </div>
  );
}

export default function CanvasEditor(props) {
  return (
    <ReactFlowProvider>
      <CanvasFlowInner {...props} />
    </ReactFlowProvider>
  );
}
