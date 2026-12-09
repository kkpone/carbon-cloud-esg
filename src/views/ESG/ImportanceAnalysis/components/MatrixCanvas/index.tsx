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
  InputNumber,
  Segmented,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import classNames from 'classnames';
import * as htmlToImage from 'html-to-image';
import { FC, useMemo, useRef, useState } from 'react';

import { Toast } from '@/utils';

import styles from './index.module.less';
import {
  getAxisLabels,
  getDisclosureLabel,
  getDisclosureTagColor,
  getNineGridBucket,
  getQuadrantLabel,
  resolveDisclosureLevel,
  resolveQuadrantIndex,
} from '../../phase1/rules';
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
  onSelectTopic?: (topicId: string) => void;
  onDragTopicScore: (topicId: string, nextX: number, nextY: number) => void;
  onChangeThresholds: (next: MatrixThresholds) => void;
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
  onSelect: () => void;
}

const DraggableBubble: FC<DraggableBubbleProps> = ({
  topic,
  xPct,
  yPct,
  selected,
  onSelect,
}) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `bubble-${topic.id}`,
      data: { type: 'topic', topicId: topic.id },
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

interface DraggableThresholdHandleProps {
  axis: 'x' | 'y';
  posPct: number;
}

const DraggableThresholdHandle: FC<DraggableThresholdHandleProps> = ({
  axis,
  posPct,
}) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `threshold-${axis}`,
      data: { type: 'threshold', axis },
    });

  const style =
    axis === 'x'
      ? {
          left: `${posPct}%`,
          transform: transform ? `translateX(${transform.x}px)` : undefined,
        }
      : {
          top: `${posPct}%`,
          transform: transform ? `translateY(${transform.y}px)` : undefined,
        };

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={classNames(
        axis === 'x' ? styles.thresholdLineX : styles.thresholdLineY,
        { [styles.thresholdDragging]: isDragging },
      )}
      style={style}
    />
  );
};

export const MatrixCanvas: FC<MatrixCanvasProps> = ({
  topics,
  listingMarket,
  thresholds,
  scoreScale,
  selectedTopicId,
  onSelectTopic,
  onDragTopicScore,
  onChangeThresholds,
}) => {
  const [viewMode, setViewMode] = useState<MatrixViewMode>('quadrant');
  const [showArrows, setShowArrows] = useState(true);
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
    const plotEl = plotRef.current;
    if (!plotEl) return;
    const rect = plotEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const data = event.active.data.current as
      | { type: 'topic'; topicId: string }
      | { type: 'threshold'; axis: 'x' | 'y' }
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
      return;
    }

    if (data.type === 'threshold') {
      if (data.axis === 'x') {
        const nextX = clampScore(
          thresholds.x + (event.delta.x / rect.width) * scoreScale,
          scoreScale,
        );
        onChangeThresholds({ ...thresholds, x: nextX });
      } else {
        const nextY = clampScore(
          thresholds.y - (event.delta.y / rect.height) * scoreScale,
          scoreScale,
        );
        onChangeThresholds({ ...thresholds, y: nextY });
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

  const handleExportSvg = () => {
    const size = 640;
    const pad = 64;
    const inner = size - pad * 2;
    const tx = pad + (thresholds.x / scoreScale) * inner;
    const ty = pad + ((scoreScale - thresholds.y) / scoreScale) * inner;

    const arrowSvg = showArrows
      ? enabledTopics
          .filter(t => t.prevYear)
          .map(t => {
            const x1 = pad + ((t.prevYear?.x || 0) / scoreScale) * inner;
            const y1 =
              pad + ((scoreScale - (t.prevYear?.y || 0)) / scoreScale) * inner;
            const x2 = pad + (t.financialScore / scoreScale) * inner;
            const y2 =
              pad + ((scoreScale - t.impactScore) / scoreScale) * inner;
            return `<circle cx="${x1}" cy="${y1}" r="5" fill="#cbd5e1" /><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1.5" />`;
          })
          .join('')
      : '';

    const nodesSvg = enabledTopics
      .map(t => {
        const cx = pad + (t.financialScore / scoreScale) * inner;
        const cy = pad + ((scoreScale - t.impactScore) / scoreScale) * inner;
        const p = labelPlacements[t.id];
        const lx = pad + ((p?.labelX ?? 0) / 100) * inner;
        const ly = pad + ((p?.labelY ?? 0) / 100) * inner;
        const color = PILLAR_COLORS[t.pillar];
        const labelEl = showLabels
          ? `<text x="${lx}" y="${ly}" font-size="11" fill="#1e293b">${t.orderNum}. ${t.name}</text>`
          : '';
        return `<circle cx="${cx}" cy="${cy}" r="9" fill="${color}" /><text x="${cx}" y="${
          cy + 3.5
        }" text-anchor="middle" font-size="10" fill="#fff" font-weight="600">${
          t.orderNum
        }</text>${labelEl}`;
      })
      .join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <rect width="${size}" height="${size}" fill="#ffffff"/>
      <rect x="${pad}" y="${pad}" width="${tx - pad}" height="${
      ty - pad
    }" fill="rgba(12,191,159,0.06)"/>
      <rect x="${tx}" y="${pad}" width="${pad + inner - tx}" height="${
      ty - pad
    }" fill="rgba(12,191,159,0.16)"/>
      <rect x="${pad}" y="${ty}" width="${tx - pad}" height="${
      pad + inner - ty
    }" fill="#f8fafc"/>
      <rect x="${tx}" y="${ty}" width="${pad + inner - tx}" height="${
      pad + inner - ty
    }" fill="rgba(245,158,11,0.10)"/>
      <rect x="${pad}" y="${pad}" width="${inner}" height="${inner}" fill="none" stroke="#94a3b8"/>
      <line x1="${tx}" y1="${pad}" x2="${tx}" y2="${
      pad + inner
    }" stroke="#026961" stroke-dasharray="5 4"/>
      <line x1="${pad}" y1="${ty}" x2="${
      pad + inner
    }" y2="${ty}" stroke="#026961" stroke-dasharray="5 4"/>
      ${arrowSvg}
      ${nodesSvg}
      <text x="${size / 2}" y="${
      size - 18
    }" text-anchor="middle" font-size="12" fill="#475569">${xLabel}</text>
      <text x="18" y="${
        size / 2
      }" text-anchor="middle" font-size="12" fill="#475569" transform="rotate(-90 18 ${
      size / 2
    })">${yLabel}</text>
    </svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'materiality-matrix.svg';
    a.click();
    URL.revokeObjectURL(url);
    Toast('success', I18N.esg.phase1ExportSvgSuccess);
  };

  const listColumns: ColumnsType<Phase1TopicItem> = [
    {
      title: I18N.carbonFootprint.number,
      dataIndex: 'orderNum',
      width: 60,
    },
    {
      title: I18N.esg.topicName,
      dataIndex: 'name',
      width: 180,
    },
    {
      title: xLabel,
      dataIndex: 'financialScore',
      width: 100,
      render: (val: number) => val.toFixed(2),
    },
    {
      title: yLabel,
      dataIndex: 'impactScore',
      width: 100,
      render: (val: number) => val.toFixed(2),
    },
    {
      title: I18N.esg.phase1ColQuadrant,
      key: 'quadrant',
      width: 140,
      render: (_, record) =>
        getQuadrantLabel(
          resolveQuadrantIndex(
            record.financialScore,
            record.impactScore,
            thresholds,
          ),
        ),
    },
    {
      title: I18N.esg.phase1ColDisclosure,
      key: 'disclosure',
      render: (_, record) => {
        const level = resolveDisclosureLevel(record, listingMarket, thresholds);
        return (
          <Tag color={getDisclosureTagColor(level)}>
            {getDisclosureLabel(level)}
          </Tag>
        );
      },
    },
  ];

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

  const thresholdXPct = (thresholds.x / scoreScale) * 100;
  const thresholdYPct = ((scoreScale - thresholds.y) / scoreScale) * 100;

  return (
    <div className={styles.canvasCard}>
      <div className={styles.canvasHeader}>
        <Segmented
          value={viewMode}
          options={[
            { value: 'quadrant', label: I18N.esg.fourQuadrantDiagram },
            { value: 'nine_grid', label: I18N.esg.phase1ViewNineGrid },
            { value: 'list', label: I18N.esg.phase1ViewList },
          ]}
          onChange={val => setViewMode(val as MatrixViewMode)}
        />
        <Space wrap size={8}>
          {viewMode === 'quadrant' && (
            <>
              <span className={styles.toggleItem}>
                {I18N.esg.phase1ToggleArrows}
                <Switch
                  size='small'
                  checked={showArrows}
                  onChange={setShowArrows}
                />
              </span>
              <span className={styles.toggleItem}>
                {I18N.esg.phase1ToggleLabels}
                <Switch
                  size='small'
                  checked={showLabels}
                  onChange={setShowLabels}
                />
              </span>
            </>
          )}
          <Button
            size='small'
            icon={<DownloadOutlined />}
            loading={exporting}
            onClick={handleExportPng}
          >
            PNG
          </Button>
          <Button
            size='small'
            icon={<DownloadOutlined />}
            onClick={handleExportSvg}
          >
            SVG
          </Button>
        </Space>
      </div>

      {viewMode === 'quadrant' && (
        <div className={styles.thresholdBar}>
          <span>{I18N.esg.phase1ThresholdX}:</span>
          <InputNumber
            size='small'
            min={0.5}
            max={scoreScale - 0.5}
            step={0.1}
            value={thresholds.x}
            onChange={val => {
              if (typeof val === 'number') {
                onChangeThresholds({ ...thresholds, x: val });
              }
            }}
          />
          <span>{I18N.esg.phase1ThresholdY}:</span>
          <InputNumber
            size='small'
            min={0.5}
            max={scoreScale - 0.5}
            step={0.1}
            value={thresholds.y}
            onChange={val => {
              if (typeof val === 'number') {
                onChangeThresholds({ ...thresholds, y: val });
              }
            }}
          />
        </div>
      )}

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
          {viewMode === 'quadrant' && showArrows && (
            <span className={styles.legendItem}>
              <i className={styles.prevLegendDot} />
              {I18N.esg.phase1PrevYearBaseline}
            </span>
          )}
        </div>

        {viewMode === 'quadrant' && (
          <div className={styles.plotShell}>
            <div className={styles.yAxisTitle}>{yLabel}</div>
            <div className={styles.plotMain}>
              <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                <div ref={plotRef} className={styles.plotArea}>
                  <div
                    className={styles.quadrantBgTopLeft}
                    style={{
                      width: `${thresholdXPct}%`,
                      height: `${thresholdYPct}%`,
                    }}
                  >
                    <span>{I18N.esg.phase1Quadrant2}</span>
                  </div>
                  <div
                    className={styles.quadrantBgTopRight}
                    style={{
                      left: `${thresholdXPct}%`,
                      width: `${100 - thresholdXPct}%`,
                      height: `${thresholdYPct}%`,
                    }}
                  >
                    <span>{I18N.esg.phase1Quadrant1}</span>
                  </div>
                  <div
                    className={styles.quadrantBgBottomLeft}
                    style={{
                      top: `${thresholdYPct}%`,
                      width: `${thresholdXPct}%`,
                      height: `${100 - thresholdYPct}%`,
                    }}
                  >
                    <span>{I18N.esg.phase1Quadrant4}</span>
                  </div>
                  <div
                    className={styles.quadrantBgBottomRight}
                    style={{
                      left: `${thresholdXPct}%`,
                      top: `${thresholdYPct}%`,
                      width: `${100 - thresholdXPct}%`,
                      height: `${100 - thresholdYPct}%`,
                    }}
                  >
                    <span>{I18N.esg.phase1Quadrant3}</span>
                  </div>

                  <DraggableThresholdHandle axis='x' posPct={thresholdXPct} />
                  <DraggableThresholdHandle axis='y' posPct={thresholdYPct} />

                  {showArrows && (
                    <svg
                      className={styles.arrowLayer}
                      viewBox='0 0 100 100'
                      preserveAspectRatio='none'
                    >
                      <defs>
                        <marker
                          id='phase1-arrow'
                          markerWidth='5'
                          markerHeight='5'
                          refX='4'
                          refY='2.5'
                          orient='auto'
                        >
                          <path d='M0,0 L5,2.5 L0,5 Z' fill='#64748b' />
                        </marker>
                      </defs>
                      {enabledTopics
                        .filter(t => t.prevYear)
                        .map(t => {
                          const x1 = ((t.prevYear?.x || 0) / scoreScale) * 100;
                          const y1 =
                            ((scoreScale - (t.prevYear?.y || 0)) / scoreScale) *
                            100;
                          const x2 = (t.financialScore / scoreScale) * 100;
                          const y2 =
                            ((scoreScale - t.impactScore) / scoreScale) * 100;
                          if (
                            Math.abs(x2 - x1) < 0.4 &&
                            Math.abs(y2 - y1) < 0.4
                          ) {
                            return null;
                          }
                          return (
                            <g key={`arrow-${t.id}`}>
                              <circle cx={x1} cy={y1} r='1.1' fill='#cbd5e1' />
                              <line
                                x1={x1}
                                y1={y1}
                                x2={x2}
                                y2={y2}
                                stroke='#64748b'
                                strokeWidth='0.45'
                                strokeDasharray='1.2 1'
                                markerEnd='url(#phase1-arrow)'
                              />
                            </g>
                          );
                        })}
                    </svg>
                  )}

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

        {viewMode === 'list' && (
          <Table
            rowKey='id'
            size='small'
            columns={listColumns}
            dataSource={enabledTopics}
            pagination={false}
            scroll={{ x: 640 }}
          />
        )}
      </div>
    </div>
  );
};

export default MatrixCanvas;
