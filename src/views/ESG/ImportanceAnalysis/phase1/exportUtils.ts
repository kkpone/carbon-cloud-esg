import I18N from '@src/lang/I18N';
import { saveAs } from 'file-saver';

import {
  getAxisLabels,
  getDisclosureLabel,
  getQuadrantLabel,
  resolveDisclosureLevel,
  resolveQuadrantIndex,
} from './rules';
import { getSasbIndustryLabel } from './topicCatalog';
import { Phase1AnalysisProject } from './types';

const getListingMarketExportLabel = (
  market: Phase1AnalysisProject['listingMarket'],
): string => {
  if (market === 'hkex') return I18N.esg.phase1MarketHkex;
  if (market === 'a_plus_h') return I18N.esg.phase1MarketAPlusH;
  if (market === 'us_stock') return I18N.esg.phase1MarketUs;
  if (market === 'eu_market') return I18N.esg.phase1MarketEu;
  if (market === 'non_listed') return I18N.esg.phase1MarketNonListed;
  return I18N.esg.phase1MarketAShare;
};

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
      : I18N.esg.phase1NewThisYear;
    return [
      topic.code,
      topic.name,
      topic.pillar,
      topic.isStatutoryBase
        ? I18N.esg.phase1ExportCategoryStatutory
        : I18N.esg.phase1ExportCategoryIndustry,
      topic.impactBoundary.join(' / '),
      topic.definition,
      topic.iroSummary,
      prevText,
      topic.financialScore.toFixed(2),
      topic.impactScore.toFixed(2),
      getQuadrantLabel(quadrant),
      topic.disclosureNote
        ? `${getDisclosureLabel(disclosure)}（${topic.disclosureNote}）`
        : getDisclosureLabel(disclosure),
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
      name: I18N.esg.phase1ExportSheetMatrix,
      headers: [
        I18N.esg.phase1ExportColCode,
        I18N.esg.topicName,
        I18N.esg.phase1PillarLabel,
        I18N.esg.phase1ExportColCategory,
        I18N.esg.phase1ColBoundary,
        I18N.esg.phase1ColDefinition,
        I18N.esg.phase1ExportColIro,
        I18N.esg.phase1PrevYearBaseline,
        `${xLabel}(X)`,
        `${yLabel}(Y)`,
        I18N.esg.phase1ColQuadrant,
        I18N.esg.phase1ColDisclosure,
      ],
      rows: topicRows,
    },
    {
      name: I18N.esg.phase1ExportSheetAudit,
      headers: [
        I18N.esg.phase1ExportAuditTime,
        I18N.esg.phase1ExportColCode,
        I18N.esg.topicName,
        I18N.esg.phase1ExportAuditBefore,
        I18N.esg.phase1ExportAuditAfter,
        I18N.esg.phase1ExportAuditTags,
        I18N.esg.phase1ExportAuditDetail,
        I18N.esg.phase1AuditOperator,
      ],
      rows:
        auditRows.length > 0
          ? auditRows
          : [['-', '-', I18N.esg.phase1ExportAuditEmptyRow, '-', '-', '-', '-', '-']],
    },
    {
      name: I18N.esg.phase1ExportSheetInfo,
      headers: [I18N.esg.phase1ExportFieldCol, I18N.esg.phase1ExportContentCol],
      rows: [
        [I18N.esg.analysisName, project.name],
        [I18N.cbam.corporateName, project.companyName],
        [I18N.questionnaire.collectYear, String(project.year)],
        [
          I18N.esg.phase1ListingMarketLabel,
          getListingMarketExportLabel(project.listingMarket),
        ],
        [
          I18N.esg.phase1ColIndustry,
          getSasbIndustryLabel(
            project.industrySector,
            project.industrySubSector,
          ),
        ],
        [
          I18N.esg.phase1ExportApprovedVersion,
          project.approvedVersion || I18N.esg.phase1ExportNotApproved,
        ],
        [I18N.esg.phase1ExportApprovedAt, project.approvedAt || '-'],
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
    }_${I18N.esg.phase1ExportFileSuffix}${versionSuffix}.xls`,
  );
};
