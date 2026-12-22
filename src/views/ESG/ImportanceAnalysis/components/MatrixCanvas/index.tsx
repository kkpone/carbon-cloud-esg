import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useDraggable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { DownloadOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import {
  Button,
  Segmented,
  Space,
  Switch,
  Tag,
  Tooltip,
} from 'antd';
import classNames from 'classnames';
import * as htmlToImage from 'html-to-image';
import { FC, useMemo, useRef, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import { getAxisLabels, getNineGridBucket } from '../../phase1/rules';
import {
  ListingMarketType,
  MatrixThresholds,
  MatrixViewMode,
  Phase1TopicItem,
  TopicPillar,
} from '../../phase1/types';

interface MatrixCanvasProps {
  topics: Phase1TopicItem[];
  listingMarket: ListingMarketType;
  thresholds: MatrixThresholds;
  scoreScale: 5 | 10;
  selectedTopicId?: string;
  readOnly?: boolean;
  onSelectTopic?: (topicId: string) => void;
  onDragTopicScore: (topicId: string, nextX: number, nextY: number) => void;
}

const PILLAR_COLORS: Record<TopicPillar, string> = {
  E: '#3ab86e',
  S: '#d9a422',
  G: '#4b86d4',
};

const clampScore = (val: number, maxVal: number) =>
  Number(Math.min(maxVal, Math.max(0.2, val)).toFixed(2));

interface LabelPlacement {
  topicId: string;
  xPct: number;
  yPct: number;
  labelX: number;
  labelY: number;
}

const computeCollisionFreeLabels = (
  topics: Phase1TopicItem[],
  maxScore: number,
): Record<string, LabelPlacement> => {
  const placed: LabelPlacement[] = [];
  const sorted = [...topics].sort((a, b) => b.impactScore - a.impactScore);

  sorted.forEach(topic => {
    const xPct = (topic.financialScore / maxScore) * 100;
    const yPct = ((maxScore - topic.impactScore) / maxScore) * 100;
    let labelX = xPct + 2.2;
    let labelY = yPct - 1.2;

    if (labelX > 76) {
      labelX = Math.max(2, xPct - 18);
    }

    for (let attempt = 0; attempt < 8; attempt += 1) {
      const candidateX = labelX;
      const candidateY = labelY;
      const collides = placed.some(
        p =>
          Math.abs(p.labelX - candidateX) < 16 &&
          Math.abs(p.labelY - candidateY) < 4.8,
      );
      if (!collides) break;
      labelY += attempt % 2 === 0 ? 4.8 : -4.8;
      labelY = Math.min(95, Math.max(3, labelY));
    }

    placed.push({
      topicId: topic.id,
      xPct,
      yPct,
      labelX,
      labelY,
    });
  });

  return placed.reduce<Record<string, LabelPlacement>>((acc, item) => {
    acc[item.topicId] = item;
    return acc;
  }, {});
};

interface DraggableBubbleProps {
  topic: Phase1TopicItem;
  xPct: number;
  yPct: number;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

const DraggableBubble: FC<DraggableBubbleProps> = ({
  topic,
  xPct,
  yPct,
  selected,
  disabled = false,
  onSelect,
}) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `bubble-${topic.id}`,
      data: { type: 'topic', topicId: topic.id },
      disabled,
    });

  const translateStyle = transform
    ? `translate(calc(-50% + ${transform.x}px), calc(-50% + ${transform.y}px))`
    : 'translate(-50%, -50%)';

  return (
    <Tooltip
      title={`${topic.orderNum}. ${
        topic.name
      } (X: ${topic.financialScore.toFixed(2)}, Y: ${topic.impactScore.toFixed(
        2,
      )})`}
    >
      <div
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        className={classNames(styles.bubble, {
          [styles.bubbleSelected]: selected,
          [styles.bubbleDragging]: isDragging,
        })}
        style={{
          left: `${xPct}%`,
          top: `${yPct}%`,
          background: PILLAR_COLORS[topic.pillar],
          transform: translateStyle,
        }}
        onClick={e => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {topic.orderNum}
      </div>
    </Tooltip>
  );
};

export const MatrixCanvas: FC<MatrixCanvasProps> = ({
  topics,
  listingMarket,
  thresholds,
  scoreScale,
  selectedTopicId,
  readOnly = false,
  onSelectTopic,
  onDragTopicScore,
}) => {
  const [viewMode, setViewMode] = useState<MatrixViewMode>('quadrant');
  const [showLabels, setShowLabels] = useState(true);
  const [exporting, setExporting] = useState(false);
  const plotRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 3 },
    }),
  );

  const enabledTopics = useMemo(() => topics.filter(t => t.enabled), [topics]);
  const { xLabel, yLabel } = getAxisLabels(listingMarket);

  const labelPlacements = useMemo(
    () => computeCollisionFreeLabels(enabledTopics, scoreScale),
    [enabledTopics, scoreScale],
  );

  const handleDragEnd = (event: DragEndEvent) => {
    if (readOnly) return;
    const plotEl = plotRef.current;
    if (!plotEl) return;
    const rect = plotEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const data = event.active.data.current as
      | { type: 'topic'; topicId: string }
      | undefined;

    if (!data) return;

    if (data.type === 'topic') {
      const target = enabledTopics.find(t => t.id === data.topicId);
      if (!target) return;
      const dxScore = (event.delta.x / rect.width) * scoreScale;
      const dyScore = (-event.delta.y / rect.height) * scoreScale;
      const nextX = clampScore(target.financialScore + dxScore, scoreScale);
      const nextY = clampScore(target.impactScore + dyScore, scoreScale);
      if (nextX !== target.financialScore || nextY !== target.impactScore) {
        onDragTopicScore(target.id, nextX, nextY);
      }
    }
  };

  const handleExportPng = async () => {
    if (!exportRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await htmlToImage.toPng(exportRef.current, {
        backgroundColor: '#ffffff',
        pixelRatio: 2,
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'materiality-matrix.png';
      a.click();
      Toast('success', I18N.esg.phase1ExportPngSuccess);
    } finally {
      setExporting(false);
    }
  };

  const renderNineGrid = () => {
    const rows: ('high' | 'mid' | 'low')[] = ['high', 'mid', 'low'];
    const cols: ('low' | 'mid' | 'high')[] = ['low', 'mid', 'high'];
    const bucketLabel: Record<'low' | 'mid' | 'high', string> = {
      low: I18N.carbonAccount.low,
      mid: I18N.carbonAccount.in,
      high: I18N.carbonAccount.high,
    };

    return (
      <div className={styles.nineGridWrap}>
        <div className={styles.nineGridBody}>
          {rows.map(yBucket =>
            cols.map(xBucket => {
              const cellTopics = enabledTopics.filter(
                t =>
                  getNineGridBucket(
                    t.financialScore,
                    thresholds.nineGridXLow,
                    thresholds.nineGridXHigh,
                  ) === xBucket &&
                  getNineGridBucket(
                    t.impactScore,
                    thresholds.nineGridYLow,
                    thresholds.nineGridYHigh,
                  ) === yBucket,
              );
              const isTopRight = xBucket === 'high' && yBucket === 'high';
              return (
                <div
                  key={`${yBucket}-${xBucket}`}
                  className={classNames(styles.nineGridCell, {
                    [styles.nineGridCellHighlight]: isTopRight,
                  })}
                >
                  <div className={styles.nineGridCellHeader}>
                    <span>
                      {bucketLabel[yBucket]} / {bucketLabel[xBucket]}
                    </span>
                    <span>{cellTopics.length}</span>
                  </div>
                  <div className={styles.nineGridTags}>
                    {cellTopics.map(topic => (
                      <Tag
                        key={topic.id}
                        color={PILLAR_COLORS[topic.pillar]}
                        className={styles.nineGridTopicTag}
                        onClick={() => onSelectTopic?.(topic.id)}
                      >
                        {topic.orderNum}. {topic.name}
                      </Tag>
                    ))}
                  </div>
                </div>
              );
            }),
          )}
        </div>
        <div className={styles.nineGridFooter}>
          <span>
            {xLabel} ({I18N.carbonAccount.low} → {I18N.carbonAccount.high})
          </span>
          <span>
            {yLabel} ({I18N.carbonAccount.low} → {I18N.carbonAccount.high})
          </span>
        </div>
      </div>
    );
  };

  const renderSectorBullseye = () => {
    const innerR = 115;
    const midR = 230;
    const outerR = 345;
    const ox = 400;
    const oy = 0;

    const rings = [
      {
        key: 'outer',
        r: outerR,
        fill: 'rgba(241, 245, 249, 0.72)',
        label: I18N.esg.phase1BullseyeTierGeneral,
        labelX: 82,
        labelY: 368,
      },
      {
        key: 'mid',
        r: midR,
        fill: 'rgba(12, 191, 159, 0.1)',
        label: I18N.esg.phase1BullseyeTierImportant,
        labelX: 162,
        labelY: 252,
      },
      {
        key: 'inner',
        r: innerR,
        fill: 'rgba(12, 191, 159, 0.22)',
        label: I18N.esg.phase1BullseyeTierCore,
        labelX: 294,
        labelY: 94,
      },
    ];

    return (
      <div className={styles.plotShell}>
        <div className={styles.yAxisTitle}>{yLabel}</div>
        <div className={styles.plotMain}>
          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <div ref={plotRef} className={styles.plotArea}>
              <svg
                className={styles.bullseyeLayer}
                viewBox='0 0 400 400'
                preserveAspectRatio='none'
              >
                <rect x='0' y='0' width='400' height='400' fill='#fafbfc' />
                {rings.map(ring => (
                  <g key={ring.key}>
                    <path
                      d={`M ${ox} ${oy} L ${ox - ring.r} ${oy} A ${ring.r} ${ring.r} 0 0 0 ${ox} ${ring.r} Z`}
                      fill={ring.fill}
                      stroke='#cbd5e1'
                      strokeWidth='1'
                    />
                  </g>
                ))}
                <line
                  x1={ox}
                  y1={oy}
                  x2='80'
                  y2='320'
                  stroke='#cbd5e1'
                  strokeWidth='1'
                />
                <line
                  x1={ox}
                  y1={oy}
                  x2='220'
                  y2='380'
                  stroke='#cbd5e1'
                  strokeWidth='1'
                />
                <line
                  x1={ox}
                  y1={oy}
                  x2='20'
                  y2='180'
                  stroke='#cbd5e1'
                  strokeWidth='1'
                />
                {rings.map(ring => (
                  <text
                    key={`label-${ring.key}`}
                    x={ring.labelX}
                    y={ring.labelY}
                    fill='#0f4c46'
                    fontSize='11'
                    fontWeight='600'
                    opacity='0.85'
                  >
                    {ring.label}
                  </text>
                ))}
              </svg>

              {showLabels &&
                enabledTopics.map(topic => {
                  const pos = labelPlacements[topic.id];
                  if (!pos) return null;
                  return (
                    <div
                      key={`bull-label-${topic.id}`}
                      className={classNames(styles.bubbleLabel, {
                        [styles.bubbleLabelSelected]:
                          selectedTopicId === topic.id,
                      })}
                      style={{
                        left: `${pos.labelX}%`,
                        top: `${pos.labelY}%`,
                      }}
                    >
                      {topic.orderNum}.{topic.name}
                    </div>
                  );
                })}

              {enabledTopics.map(topic => {
                const xPct = (topic.financialScore / scoreScale) * 100;
                const yPct =
                  ((scoreScale - topic.impactScore) / scoreScale) * 100;
                return (
                  <DraggableBubble
                    key={topic.id}
                    topic={topic}
                    xPct={xPct}
                    yPct={yPct}
                    selected={selectedTopicId === topic.id}
                    disabled={readOnly}
                    onSelect={() => onSelectTopic?.(topic.id)}
                  />
                );
              })}
            </div>
          </DndContext>
          <div className={styles.xAxisTitle}>{xLabel}</div>
        </div>
      </div>
    );
  };

  return (
    <div className={styles.canvasCard}>
      <div className={styles.canvasHeader}>
        <Segmented
          value={viewMode}
          options={[
            { value: 'quadrant', label: I18N.esg.fourQuadrantDiagram },
            { value: 'nine_grid', label: I18N.esg.phase1ViewNineGrid },
            { value: 'sector_bullseye', label: I18N.esg.phase1ViewBullseye },
          ]}
          onChange={val => setViewMode(val as MatrixViewMode)}
        />
        <Space wrap size={8}>
          {(viewMode === 'quadrant' || viewMode === 'sector_bullseye') && (
            <span className={styles.toggleItem}>
              {I18N.esg.phase1ToggleLabels}
              <Switch
                size='small'
                checked={showLabels}
                onChange={setShowLabels}
              />
            </span>
          )}
          <Button
            size='small'
            icon={<DownloadOutlined />}
            loading={exporting}
            onClick={handleExportPng}
          >
            PNG
          </Button>
        </Space>
      </div>

      <div ref={exportRef} className={styles.exportStage}>
        <div className={styles.legendRow}>
          <span className={styles.legendItem}>
            <i style={{ background: PILLAR_COLORS.E }} />
            {I18N.esg.environment}
          </span>
          <span className={styles.legendItem}>
            <i style={{ background: PILLAR_COLORS.S }} />
            {I18N.esg.society}
          </span>
          <span className={styles.legendItem}>
            <i style={{ background: PILLAR_COLORS.G }} />
            {I18N.esg.governance}
          </span>
        </div>

        {viewMode === 'quadrant' && (
          <div className={styles.plotShell}>
            <div className={styles.yAxisTitle}>{yLabel}</div>
            <div className={styles.plotMain}>
              <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                <div ref={plotRef} className={styles.plotArea}>
                  <div className={styles.quadrantBgTopLeft}>
                    <span>{I18N.esg.phase1Quadrant2}</span>
                  </div>
                  <div className={styles.quadrantBgTopRight}>
                    <span>{I18N.esg.phase1Quadrant1}</span>
                  </div>
                  <div className={styles.quadrantBgBottomLeft}>
                    <span>{I18N.esg.phase1Quadrant4}</span>
                  </div>
                  <div className={styles.quadrantBgBottomRight}>
                    <span>{I18N.esg.phase1Quadrant3}</span>
                  </div>

                  <div className={styles.axisMidX} />
                  <div className={styles.axisMidY} />

                  {showLabels &&
                    enabledTopics.map(topic => {
                      const pos = labelPlacements[topic.id];
                      if (!pos) return null;
                      return (
                        <div
                          key={`label-${topic.id}`}
                          className={classNames(styles.bubbleLabel, {
                            [styles.bubbleLabelSelected]:
                              selectedTopicId === topic.id,
                          })}
                          style={{
                            left: `${pos.labelX}%`,
                            top: `${pos.labelY}%`,
                          }}
                        >
                          {topic.orderNum}.{topic.name}
                        </div>
                      );
                    })}

                  {enabledTopics.map(topic => {
                    const xPct = (topic.financialScore / scoreScale) * 100;
                    const yPct =
                      ((scoreScale - topic.impactScore) / scoreScale) * 100;
                    return (
                      <DraggableBubble
                        key={topic.id}
                        topic={topic}
                        xPct={xPct}
                        yPct={yPct}
                        selected={selectedTopicId === topic.id}
                        disabled={readOnly}
                        onSelect={() => onSelectTopic?.(topic.id)}
                      />
                    );
                  })}
                </div>
              </DndContext>
              <div className={styles.xAxisTitle}>{xLabel}</div>
            </div>
          </div>
        )}

        {viewMode === 'nine_grid' && renderNineGrid()}
        {viewMode === 'sector_bullseye' && renderSectorBullseye()}
      </div>
    </div>
  );
};

export default MatrixCanvas;
