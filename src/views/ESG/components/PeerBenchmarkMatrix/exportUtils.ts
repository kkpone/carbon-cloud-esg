import { saveAs } from 'file-saver';

import type { PeerBenchmarkDataset } from './types';

const escapeHtml = (value: string) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const buildExcelBlob = (sheetName: string, tableHtml: string) => {
  const html = [
    '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">',
    '<head><meta charset="utf-8" /><style>',
    'table{border-collapse:collapse;font-family:PingFang SC,Microsoft YaHei,sans-serif;font-size:12px;}',
    'th,td{border:1px solid #cbd5e1;padding:6px 8px;vertical-align:top;mso-number-format:"@";}',
    'th{background:#e6f4f1;color:#04252b;font-weight:600;text-align:left;}',
    '.blind{background:#fff1f0;color:#cf1322;}',
    '</style><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>',
    `<x:Name>${escapeHtml(sheetName)}</x:Name>`,
    '<x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>',
    '</x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body>',
    tableHtml,
    '</body></html>',
  ].join('');
  return new Blob(['\ufeff', html], {
    type: 'application/vnd.ms-excel;charset=utf-8',
  });
};

const buildWordBlob = (title: string, bodyHtml: string) => {
  const html = [
    '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">',
    `<head><meta charset="utf-8" /><title>${escapeHtml(title)}</title><style>`,
    'body{font-family:PingFang SC,Microsoft YaHei,sans-serif;color:#1f2937;line-height:1.7;font-size:13px;}',
    'h1{color:#04252b;font-size:20px;border-bottom:2px solid #026961;padding-bottom:6px;}',
    'h2{color:#026961;font-size:16px;margin-top:20px;}',
    'table{width:100%;border-collapse:collapse;margin:10px 0;font-size:12px;}',
    'th,td{border:1px solid #cbd5e1;padding:6px 8px;vertical-align:top;text-align:left;}',
    'th{background:#f3f7f6;color:#04252b;font-weight:600;}',
    '.meta{background:#f5fbfa;border-left:3px solid #026961;padding:8px 12px;margin:10px 0;}',
    '</style></head><body>',
    bodyHtml,
    '</body></html>',
  ].join('');
  return new Blob(['\ufeff', html], {
    type: 'application/msword;charset=utf-8',
  });
};

export const exportPeerBenchmarkDatasetExcel = (
  dataset: PeerBenchmarkDataset,
) => {
  const headers = [
    '对标大类',
    '对标指标',
    `${dataset.companyName}（自身上年）`,
    ...dataset.peers.map(p => (p.tag ? `${p.name}（${p.tag}）` : p.name)),
    '是否重点提升',
    'AI差异诊断与建议',
  ];
  const rowsHtml = dataset.benchmarkRows
    .map(row => {
      const peerCells = dataset.peers
        .map(p => `<td>${escapeHtml(row.peerValues[p.id] || '-')}</td>`)
        .join('');
      return `<tr>
        <td>${escapeHtml(row.dimensionGroup)}</td>
        <td>${escapeHtml(row.metricName)}</td>
        <td>${escapeHtml(row.selfValue)}</td>
        ${peerCells}
        <td class="${row.isPeerBlindSpot ? 'blind' : ''}">${
        row.isPeerBlindSpot ? '重点提升' : '正常'
      }</td>
        <td>${escapeHtml(row.aiDiagnosis)}</td>
      </tr>`;
    })
    .join('');
  const tableHtml = `<table><thead><tr>${headers
    .map(h => `<th>${escapeHtml(h)}</th>`)
    .join('')}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
  const blob = buildExcelBlob('同业标杆对标矩阵', tableHtml);
  saveAs(blob, `${dataset.companyName}_${dataset.period}_同业标杆对标矩阵.xls`);
};

export const exportPeerBenchmarkDatasetWord = (
  dataset: PeerBenchmarkDataset,
) => {
  const blindSpots = dataset.benchmarkRows.filter(r => r.isPeerBlindSpot);
  const highlightCases = dataset.highlightCases || [];
  const adoptedCases = highlightCases.filter(c => c.adoptedForReport);
  const caseMetaText =
    highlightCases.length > 0 ? `，采纳亮点专题 ${adoptedCases.length} 项` : '';
  const bodyHtml = [
    `<h1>${escapeHtml(dataset.companyName)} ${escapeHtml(
      dataset.period,
    )}年度 同业标杆对标分析摘要</h1>`,
    `<div class="meta">对标样本：${escapeHtml(
      dataset.peers
        .map(p => (p.tag ? `${p.name}（${p.tag}）` : p.name))
        .join('、'),
    )}<br/>共识别同业盲区 ${blindSpots.length} 项${caseMetaText}。</div>`,
    '<h2>一、核心同业盲区（3家及以上竞对已披露而公司缺失）</h2>',
    '<table><thead><tr><th>对标指标</th><th>自身上年现状</th><th>AI差异诊断与建议</th></tr></thead><tbody>',
    blindSpots
      .map(
        r =>
          `<tr><td>${escapeHtml(r.metricName)}</td><td>${escapeHtml(
            r.selfValue,
          )}</td><td>${escapeHtml(r.aiDiagnosis)}</td></tr>`,
      )
      .join(''),
    '</tbody></table>',
    ...(highlightCases.length > 0
      ? [
          '<h2>二、亮点案例与年度专题借鉴池</h2>',
          '<table><thead><tr><th>标杆企业</th><th>维度</th><th>专题/案例名称</th><th>核心做法</th><th>是否采纳</th></tr></thead><tbody>',
          highlightCases
            .map(
              c =>
                `<tr><td>${escapeHtml(c.peerName)}</td><td>${escapeHtml(
                  c.esgPillar,
                )}</td><td>${escapeHtml(c.title)}</td><td>${escapeHtml(
                  c.summary,
                )}</td><td>${c.adoptedForReport ? '已采纳' : '备选'}</td></tr>`,
            )
            .join(''),
          '</tbody></table>',
        ]
      : []),
  ].join('');
  const blob = buildWordBlob(
    `${dataset.companyName}_同业标杆对标分析摘要`,
    bodyHtml,
  );
  saveAs(
    blob,
    `${dataset.companyName}_${dataset.period}_同业标杆对标分析摘要.docx`,
  );
};
