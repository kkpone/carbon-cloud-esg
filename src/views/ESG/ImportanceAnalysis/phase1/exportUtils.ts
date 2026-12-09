import { saveAs } from 'file-saver';

import {
  getAxisLabels,
  getDisclosureLabel,
  getQuadrantLabel,
  resolveDisclosureLevel,
  resolveQuadrantIndex,
} from './rules';
import { Phase1AnalysisProject } from './types';

const escapeXml = (value: string) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const sanitizeFileName = (value: string) =>
  String(value || 'export')
    .replace(/[\\/:*?"<>|]/g, '_')
    .trim();

const buildSpreadsheetXml = (
  sheets: { name: string; headers: string[]; rows: string[][] }[],
): string => {
  const worksheetXml = sheets
    .map(sheet => {
      const headerRow = `<Row>${sheet.headers
        .map(
          h =>
            `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(
              h,
            )}</Data></Cell>`,
        )
        .join('')}</Row>`;
      const dataRows = sheet.rows
        .map(
          row =>
            `<Row>${row
              .map(
                cell =>
                  `<Cell><Data ss:Type="String">${escapeXml(
                    cell,
                  )}</Data></Cell>`,
              )
              .join('')}</Row>`,
        )
        .join('');
      return `<Worksheet ss:Name="${escapeXml(
        sheet.name,
      )}"><Table>${headerRow}${dataRows}</Table></Worksheet>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Header">
   <Font ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#026961" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 ${worksheetXml}
</Workbook>`;
};

export const exportPhase1WorkpaperExcel = (project: Phase1AnalysisProject) => {
  const { xLabel, yLabel } = getAxisLabels(project.listingMarket);
  const enabledTopics = project.topics.filter(t => t.enabled);

  const topicRows = enabledTopics.map(topic => {
    const quadrant = resolveQuadrantIndex(
      topic.financialScore,
      topic.impactScore,
      project.thresholds,
    );
    const disclosure = resolveDisclosureLevel(
      topic,
      project.listingMarket,
      project.thresholds,
    );
    const prevText = topic.prevYear
      ? `X:${topic.prevYear.x.toFixed(2)} / Y:${topic.prevYear.y.toFixed(2)}（${
          topic.prevYear.zoneLabel
        }）`
      : '本年新增';
    return [
      topic.code,
      topic.name,
      topic.pillar,
      topic.isStatutoryBase ? '法定基础议题' : '企业/行业识别议题',
      topic.impactBoundary.join(' / '),
      topic.definition,
      topic.iroSummary,
      prevText,
      topic.financialScore.toFixed(2),
      topic.impactScore.toFixed(2),
      getQuadrantLabel(quadrant),
      getDisclosureLabel(disclosure),
    ];
  });

  const auditRows = project.auditLogs.map(log => [
    log.operatedAt,
    log.topicCode,
    log.topicName,
    `X:${log.beforeX.toFixed(2)} / Y:${log.beforeY.toFixed(
      2,
    )}（${getDisclosureLabel(log.beforeDisclosure)}）`,
    `X:${log.afterX.toFixed(2)} / Y:${log.afterY.toFixed(
      2,
    )}（${getDisclosureLabel(log.afterDisclosure)}）`,
    log.reasonTags.join('、'),
    log.reasonText,
    log.operator,
  ]);

  const xml = buildSpreadsheetXml([
    {
      name: '双重重要性评估底稿',
      headers: [
        '议题编号',
        '议题名称',
        'ESG维度',
        '议题归类',
        '影响边界',
        '标准化定义',
        'IRO评估摘要',
        '上年基线',
        `${xLabel}(X)`,
        `${yLabel}(Y)`,
        '所处象限',
        '法定披露方式',
      ],
      rows: topicRows,
    },
    {
      name: '跨年变动与人工调整留痕',
      headers: [
        '操作时间',
        '议题编号',
        '议题名称',
        '调整前状态',
        '调整后状态',
        '调整理由标签',
        '详细理由说明',
        '操作人',
      ],
      rows:
        auditRows.length > 0
          ? auditRows
          : [['-', '-', '暂无人工调整记录', '-', '-', '-', '-', '-']],
    },
    {
      name: '过程说明与审批信息',
      headers: ['字段', '内容'],
      rows: [
        ['项目名称', project.name],
        ['企业名称', project.companyName],
        ['报告年份', String(project.year)],
        ['上市地口径', project.listingMarket],
        ['评估模式', project.evaluationMode],
        ['审批版本号', project.approvedVersion || '未固化'],
        ['审批时间', project.approvedAt || '-'],
        ['重要性议题识别过程说明', project.processStatement],
      ],
    },
  ]);

  const blob = new Blob([xml], {
    type: 'application/vnd.ms-excel;charset=utf-8',
  });
  const versionSuffix = project.approvedVersion
    ? `_${project.approvedVersion}`
    : '';
  saveAs(
    blob,
    `${sanitizeFileName(project.companyName)}_${
      project.year
    }_重要性评估与跨年变动底稿${versionSuffix}.xls`,
  );
};
