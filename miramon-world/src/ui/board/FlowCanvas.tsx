// React Flow canvas for the cause→effect map (phase 2) and the solution plan (phase 4).
// The game stage is CSS-scaled (transform: scale(s)); React Flow's pointer math needs an identity transform,
// so the flow lives in a counter-scaled wrapper (scale(1/s)) and uses zoom = s × visual zoom instead.
import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlow, ReactFlowProvider, Handle, Position, BaseEdge, EdgeLabelRenderer, getBezierPath, useReactFlow, MarkerType,
  Background, BackgroundVariant, useInternalNode,
  type Node, type Edge, type NodeProps, type EdgeProps, type Connection, type NodeChangeset, type InternalNode,
} from '@xyflow/react';
import '@xyflow/react/dist/base.css';
import { useStage } from '../stage';
import { Art } from '../components/Art';
import { Icon } from '../components/Icon';
import type { BoardDef, MapCard, SolutionCard } from '../../content/boards/types';
import type { BoardState, EdgeStatus } from '../../core/rules/board';
import { NODE_H, NODE_W, defaultPos } from '../../core/rules/board';
import { MonImg } from '../components/common';
import type { MonsterId } from '../../core/types';

export type FlowMode = 'map' | 'plan';
const ROLE_LABEL: Record<string, string> = { cause: '原因', effect: '影響', issue: '発生している課題', impact: 'その先の影響', sol: '解決のアイデア' };
export const ISSUE_W = 226, ISSUE_H = 128, SOL_W = 210, SOL_H = 112;

export interface FlowActions {
  tapNode(id: string): void;
  connect(source: string, target: string): void;
  deleteEdge(id: string): void;
  moveNode(id: string, x: number, y: number): void;
  showEvidence(cardId: string): void;
  openSolution(solId: string): void;
  explainEdge(id: string): void;
  clearPending(): void;
}
const ActionsCtx = createContext<FlowActions | null>(null);
const useActions = () => useContext(ActionsCtx)!;

type CardData = { card: MapCard; locked: boolean; pending: boolean; canTarget: boolean; mode: FlowMode };
type SolData = { sol: SolutionCard; monsters: string[]; pending: boolean; canTarget: boolean };
type EdgeData = { status?: EdgeStatus; kind: 'cause' | 'solution'; editable: boolean };

const CardNode = memo(function CardNode({ data }: NodeProps<Node<CardData>>) {
  const a = useActions();
  const { card, locked, pending, canTarget, mode } = data;
  const role = card.role;
  return (
    <div className={`bnode role-${role} ${locked ? 'locked' : ''} ${pending ? 'pending' : ''} ${canTarget && !locked ? 'can-target' : ''}`} data-testid={`fnode-${card.id}`}>
      <Handle type="target" position={Position.Left} id="in" isConnectable={!locked && mode === 'map'} />
      <div className="bn-head">{role === 'issue' && <Icon name="hint" size={18} />}{ROLE_LABEL[role]}{card.guess && <span className="bn-guess">予想</span>}</div>
      <div className="bn-body">
        <Art slot={card.art} size={role === 'issue' ? 60 : 46} />
        <div style={{ minWidth: 0 }}>
          <div className="bn-title">{locked ? '？？？' : card.title}</div>
          <div className="bn-text">{locked ? '手がかりを集めると使えるよ' : card.text}</div>
        </div>
      </div>
      {!locked && card.evidence.length > 0 && (
        <button type="button" className="bn-ev nodrag" title="根拠を見る" data-testid={`ev-${card.id}`} onClick={(e) => { e.stopPropagation(); a.showEvidence(card.id); }}><Icon name="scope" size={20} /></button>
      )}
      <Handle type="source" position={Position.Right} id="out" isConnectable={!locked && mode === 'map'} />
      {mode === 'plan' && <Handle type="target" position={Position.Bottom} id="solin" isConnectable={!locked} />}
    </div>
  );
});

const SolNode = memo(function SolNode({ data }: NodeProps<Node<SolData>>) {
  const a = useActions();
  const { sol, monsters, pending, canTarget } = data;
  return (
    <div className={`bnode role-sol ${pending ? 'pending' : ''} ${canTarget ? 'can-target' : ''}`} data-testid={`fsol-${sol.id}`}>
      <Handle type="source" position={Position.Top} id="solout" />
      <div className="bn-head">{ROLE_LABEL.sol}</div>
      <div className="bn-body" style={{ height: 82, alignItems: 'flex-start' }}>
        <Art slot={sol.art} size={50} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="bn-title" style={{ fontSize: 14.5 }}>{sol.title}</div>
          <div className="row" style={{ gap: 4, marginTop: 4 }}>
            <div className="bn-mons">{monsters.length ? monsters.map((m) => <MonImg key={m} id={m as MonsterId} />) : <span style={{ fontSize: 11.5 }}>担当：まだ</span>}</div>
            <button type="button" className="bn-btn nodrag" style={{ marginLeft: 'auto' }} data-testid={`solopen-${sol.id}`} onClick={(e) => { e.stopPropagation(); a.openSolution(sol.id); }}>くわしく</button>
          </div>
        </div>
      </div>
    </div>
  );
});

const COLORS: Record<string, string> = { none: '#1d2b53', core: '#2fb04f', ok: '#2fb04f', skip: '#f08a00', wrong: '#e94b3c', solution: '#e0a000' };

// ---- floating edges: arrows attach to the nearest side of each card, so any free layout stays readable
type Rect = { x: number; y: number; w: number; h: number };
function rectOf(n: InternalNode): Rect {
  const p = n.internals.positionAbsolute;
  return { x: p.x, y: p.y, w: n.measured?.width ?? n.width ?? NODE_W, h: n.measured?.height ?? n.height ?? NODE_H };
}
/** point where the line between the two rect centres leaves rect `a` */
function borderPoint(a: Rect, b: Rect) {
  const w2 = a.w / 2, h2 = a.h / 2;
  const x2 = a.x + w2, y2 = a.y + h2;
  const x1 = b.x + b.w / 2, y1 = b.y + b.h / 2;
  const xx1 = (x1 - x2) / (2 * w2) - (y1 - y2) / (2 * h2);
  const yy1 = (x1 - x2) / (2 * w2) + (y1 - y2) / (2 * h2);
  const k = 1 / (Math.abs(xx1) + Math.abs(yy1) || 1);
  const xx3 = k * xx1, yy3 = k * yy1;
  return { x: w2 * (xx3 + yy3) + x2, y: h2 * (-xx3 + yy3) + y2 };
}
function sideOf(r: Rect, p: { x: number; y: number }): Position {
  if (p.x <= r.x + 1) return Position.Left;
  if (p.x >= r.x + r.w - 1) return Position.Right;
  if (p.y <= r.y + 1) return Position.Top;
  return Position.Bottom;
}
/** small gap so the arrowhead sits just outside the card border (not hidden under it) */
function pushOut(p: { x: number; y: number }, side: Position, d: number) {
  if (side === Position.Left) return { x: p.x - d, y: p.y };
  if (side === Position.Right) return { x: p.x + d, y: p.y };
  if (side === Position.Top) return { x: p.x, y: p.y - d };
  return { x: p.x, y: p.y + d };
}

function BoardEdgeView(p: EdgeProps<Edge<EdgeData>>) {
  const a = useActions();
  const sn = useInternalNode(p.source);
  const tn = useInternalNode(p.target);
  if (!sn || !tn) return null;
  const sr = rectOf(sn), tr = rectOf(tn);
  const sp0 = borderPoint(sr, tr), tp0 = borderPoint(tr, sr);
  const sSide = sideOf(sr, sp0), tSide = sideOf(tr, tp0);
  const sp = pushOut(sp0, sSide, 4), tp = pushOut(tp0, tSide, 6);
  const [path, lx, ly] = getBezierPath({ sourceX: sp.x, sourceY: sp.y, sourcePosition: sSide, targetX: tp.x, targetY: tp.y, targetPosition: tSide, curvature: 0.22 });
  const st = p.data?.status;
  const color = p.data?.kind === 'solution' ? COLORS.solution : COLORS[st ?? 'none'];
  return (
    <>
      <path d={path} fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" opacity={0.95} />
      <BaseEdge id={p.id} path={path} markerEnd={p.markerEnd} interactionWidth={p.data?.kind === 'solution' ? 12 : 30}
        style={{ stroke: color, strokeWidth: p.selected ? 7 : 5, strokeDasharray: st === 'wrong' ? '12 8' : undefined }} />
      <EdgeLabelRenderer>
        <div className="edge-ctl nodrag nopan" style={{ transform: `translate(-50%,-50%) translate(${lx}px,${ly}px)` }}>
          {st && st !== 'core' && st !== 'ok' && (
            <button type="button" className={`st ${st}`} title="博士のヒント" onClick={() => a.explainEdge(p.id)} data-testid={`edge-hint-${p.id}`}>{st === 'wrong' ? '!' : '?'}</button>
          )}
          {st && (st === 'core' || st === 'ok') && <span className="st core">✓</span>}
          {p.selected && p.data?.editable && (
            <button type="button" className="del" title="矢印を消す" onClick={() => a.deleteEdge(p.id)} data-testid={`edge-del-${p.id}`}>×</button>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

const nodeTypes = { card: CardNode, sol: SolNode };
const edgeTypes = { board: BoardEdgeView };

export interface FlowCanvasProps {
  def: BoardDef;
  st: BoardState;
  mode: FlowMode;
  clues: string[];
  /** edge statuses from the last "check" (only those edges get colored) */
  statuses: Record<string, EdgeStatus>;
  pending: string | null;
  actions: FlowActions;
  /** increments when the layout should be re-fitted (auto-arrange, mode switch, resize) */
  fitKey: number;
  toolbar?: React.ReactNode;
}

/** World positions for every visible node in this mode. */
export function nodePositions(def: BoardDef, st: BoardState, mode: FlowMode, clues: string[]) {
  const posOf = (id: string, fallback: { x: number; y: number }) => {
    const p = st.pos.find((x) => x.id === id);
    return p ? { x: p.x, y: p.y } : fallback;
  };
  const cards = def.cards;
  const out: { id: string; x: number; y: number; w: number; h: number }[] = [];
  for (const c of cards) {
    const d = defaultPos(c);
    const pz = posOf(c.id, d);
    out.push({ id: c.id, ...pz, w: c.role === 'issue' ? ISSUE_W : NODE_W, h: c.role === 'issue' ? ISSUE_H : NODE_H });
  }
  if (mode === 'plan') {
    const maxY = Math.max(...out.map((o) => o.y + o.h));
    const minX = Math.min(...out.map((o) => o.x));
    st.solutions.forEach((p, i) => {
      const d = { x: minX + (i % 6) * 236, y: maxY + 70 + Math.floor(i / 6) * 150 };
      out.push({ id: p.id, ...posOf(p.id, d), w: SOL_W, h: SOL_H });
    });
  }
  void clues;
  return out;
}

function Inner(props: FlowCanvasProps) {
  const { def, st, mode, clues, statuses, pending, actions, fitKey, toolbar } = props;
  const { scale } = useStage();
  const rf = useReactFlow();
  const unlocked = useCallback((c: MapCard) => c.requires.length === 0 || c.requires.some((r) => clues.includes(r)), [clues]);

  const base = useMemo<Node[]>(() => {
    const pos = nodePositions(def, st, mode, clues);
    const pendingIsSol = !!pending && def.solutions.some((s) => s.id === pending);
    const list: Node[] = [];
    for (const c of def.cards) {
      const p = pos.find((x) => x.id === c.id)!;
      const locked = !unlocked(c);
      const canTarget = !!pending && pending !== c.id && (mode === 'map' || pendingIsSol);
      list.push({ id: c.id, type: 'card', position: { x: p.x, y: p.y }, width: p.w, height: p.h, data: { card: c, locked, pending: pending === c.id, canTarget, mode } satisfies CardData, draggable: true, deletable: false, connectable: !locked });
    }
    if (mode === 'plan') {
      for (const s of st.solutions) {
        const sd = def.solutions.find((x) => x.id === s.id);
        if (!sd) continue;
        const p = pos.find((x) => x.id === s.id)!;
        const canTarget = !!pending && pending !== s.id && !pendingIsSol;
        list.push({ id: s.id, type: 'sol', position: { x: p.x, y: p.y }, width: SOL_W, height: SOL_H, data: { sol: sd, monsters: s.monsters, pending: pending === s.id, canTarget } satisfies SolData, deletable: false });
      }
    }
    return list;
  }, [def, st.pos, st.solutions, mode, clues, pending, unlocked]);

  const [nodes, setNodes] = useState<Node[]>(base);
  useEffect(() => {
    setNodes((prev) => base.map((b) => {
      const p = prev.find((x) => x.id === b.id);
      return p ? { ...p, position: b.position, data: b.data, width: b.width, height: b.height } : b;
    }));
  }, [base]);
  const onNodesChange = useCallback((changes: NodeChangeset<Node>) => setNodes((n) => changes.applyTo(n)), []);

  const [selEdge, setSelEdge] = useState<string | null>(null);
  const edges = useMemo<Edge[]>(() => st.edges
    .filter((e) => mode === 'plan' || e.kind === 'cause')
    .map((e) => {
      const status = e.kind === 'cause' ? statuses[e.id] : undefined;
      const editable = mode === 'map' ? e.kind === 'cause' : e.kind === 'solution';
      const color = e.kind === 'solution' ? COLORS.solution : COLORS[status ?? 'none'];
      return {
        id: e.id, source: e.source, target: e.target, type: 'board',
        sourceHandle: e.kind === 'solution' ? 'solout' : 'out', targetHandle: e.kind === 'solution' ? 'solin' : 'in',
        // marker size is in stroke-width units (stroke 5 → ~22px arrowhead)
        markerEnd: { type: MarkerType.ArrowClosed, color, width: 4.6, height: 4.6, strokeWidth: 1 },
        // solution links are drawn above the cards so they never disappear behind the map
        selected: selEdge === e.id, deletable: editable, zIndex: e.kind === 'solution' ? 1001 : selEdge === e.id ? 5 : 0,
        data: { status, kind: e.kind, editable } satisfies EdgeData,
      } as Edge;
    }), [st.edges, statuses, selEdge, mode]);

  // fit when asked (and once nodes are in)
  const fitted = useRef(-1);
  useEffect(() => {
    if (fitted.current === fitKey) return;
    if (fitted.current === -1) { fitted.current = fitKey; return; } // first fit is done by the fitView prop
    fitted.current = fitKey;
    const t = window.setTimeout(() => rf.fitView({ padding: 0.04, maxZoom: 1.05 * scale, minZoom: 0.3 * scale, duration: 300 }), 40);
    return () => window.clearTimeout(t);
  }, [fitKey, rf, scale]);
  // re-fit when the stage scale changes (window resize / rotation)
  const lastScale = useRef(scale);
  useEffect(() => {
    if (lastScale.current === scale) return;
    const k = scale / lastScale.current;
    lastScale.current = scale;
    const vp = rf.getViewport();
    rf.setViewport({ x: vp.x * k, y: vp.y * k, zoom: vp.zoom * k });
  }, [scale, rf]);

  const isValidConnection = useCallback((c: Edge | Connection) => {
    if (!c.source || !c.target || c.source === c.target) return false;
    const srcSol = def.solutions.some((s) => s.id === c.source);
    const tgtSol = def.solutions.some((s) => s.id === c.target);
    if (mode === 'map') return !srcSol && !tgtSol;
    return srcSol && !tgtSol;
  }, [def, mode]);

  return (
    <ActionsCtx.Provider value={actions}>
      <div className="flow-host" data-testid={`flow-${mode}`}>
        <div className="flow-scaler" style={{ width: `${100 * scale}%`, height: `${100 * scale}%`, transform: `scale(${1 / scale})` }}>
          <ReactFlow
            nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
            onNodesChange={onNodesChange}
            onNodeClick={(_, n) => { setSelEdge(null); actions.tapNode(n.id); }}
            onNodeDragStop={(_, n) => actions.moveNode(n.id, n.position.x, n.position.y)}
            onEdgeClick={(_, e) => { setSelEdge(e.id); actions.clearPending(); }}
            onPaneClick={() => { setSelEdge(null); actions.clearPending(); }}
            onConnect={(c) => { if (c.source && c.target) actions.connect(c.source, c.target); }}
            onEdgesDelete={(eds) => eds.forEach((e) => actions.deleteEdge(e.id))}
            isValidConnection={isValidConnection}
            connectOnClick
            nodeDragThreshold={6}
            minZoom={0.3 * scale} maxZoom={1.8 * scale}
            zoomOnDoubleClick={false}
            selectionOnDrag={false}
            elementsSelectable
            deleteKeyCode={['Backspace', 'Delete']}
            proOptions={{ hideAttribution: true }}
            fitView
            fitViewOptions={{ padding: 0.04, maxZoom: 1.05 * scale, minZoom: 0.3 * scale }}
          >
            <Background variant={BackgroundVariant.Dots} gap={26} size={2} color="#c9d6ec" />
          </ReactFlow>
        </div>
      </div>
      {toolbar}
    </ActionsCtx.Provider>
  );
}

/** Zoom/fit buttons rendered in normal stage space (game-styled, finger sized). */
export function ZoomTools({ onFit }: { onFit: () => void }) {
  const rf = useReactFlow();
  return (
    <>
      <button type="button" className="pb-tool sq" title="ちいさく" onClick={() => rf.zoomOut({ duration: 200 })} data-testid="zoom-out">−</button>
      <button type="button" className="pb-tool sq" title="おおきく" onClick={() => rf.zoomIn({ duration: 200 })} data-testid="zoom-in">＋</button>
      <button type="button" className="pb-tool" title="ぜんたいを見る" onClick={onFit} data-testid="zoom-fit"><Icon name="scope" size={20} />ぜんたい</button>
    </>
  );
}

export function FlowCanvas(props: FlowCanvasProps) {
  return <Inner {...props} />;
}
export { ReactFlowProvider };
