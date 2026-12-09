import { saveAs } from 'file-saver';

import {
  GapClientStatus,
  GapDiagnosisItem,
  InterviewQuestionItem,
  PreResearchProject,
} from './types';

const escapeHtml = (value: string) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const escapeXml = (value: string) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const sanitizeFilePart = (value: string) =>
  String(value || '')
    .replace(/[\\/:*?"<>|]/g, '_')
    .trim();

/* eslint-disable no-bitwise */
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

const computeCrc32 = (bytes: Uint8Array): number => {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

const createZipBytes = (
  entries: { name: string; data: Uint8Array }[],
): Uint8Array => {
  const encoder = new TextEncoder();
  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f);
  /* eslint-enable no-bitwise */

  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  entries.forEach(entry => {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = entry.data;
    const crc = computeCrc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  });

  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLength = offset + centralSize + eocd.length;
  const output = new Uint8Array(totalLength);
  let cursor = 0;
  localParts.forEach(part => {
    output.set(part, cursor);
    cursor += part.length;
  });
  centralParts.forEach(part => {
    output.set(part, cursor);
    cursor += part.length;
  });
  output.set(eocd, cursor);
  return output;
};

const extractOrderedQuestions = (
  questions: InterviewQuestionItem[],
): string[] => {
  const list: string[] = [];
  questions.forEach(q => {
    const lines = String(q.main_question || '')
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean);
    lines.forEach(line => {
      const cleaned = line.replace(/^\d+[.、)）]\s*/, '').trim();
      if (cleaned) {
        list.push(cleaned);
      }
    });
  });
  return list;
};

const buildDepartmentInterviewDocxBytes = (
  deptName: string,
  questions: InterviewQuestionItem[],
): Uint8Array => {
  const encoder = new TextEncoder();
  const orderedQuestions = extractOrderedQuestions(questions);

  const contentTypesXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '</Types>';

  const relsXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '</Relationships>';

  const docRelsXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>';

  const titleParagraph = [
    '<w:p>',
    '<w:pPr><w:jc w:val="center"/><w:spacing w:before="120" w:after="360"/></w:pPr>',
    '<w:r><w:rPr><w:rFonts w:ascii="SimSun" w:hAnsi="SimSun" w:eastAsia="SimSun"/><w:b/><w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr>',
    `<w:t>${escapeXml(deptName)}</w:t>`,
    '</w:r></w:p>',
  ].join('');

  const questionParagraphs = orderedQuestions
    .map((qText, idx) =>
      [
        '<w:p>',
        '<w:pPr><w:spacing w:before="80" w:after="200" w:line="380" w:lineRule="auto"/><w:ind w:left="420" w:hanging="420"/></w:pPr>',
        '<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="SimSun"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>',
        `<w:t xml:space="preserve">${idx + 1}. ${escapeXml(qText)}</w:t>`,
        '</w:r></w:p>',
      ].join(''),
    )
    .join('');

  const documentXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
    '<w:body>',
    titleParagraph,
    questionParagraphs,
    '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr>',
    '</w:body></w:document>',
  ].join('');

  return createZipBytes([
    { name: '[Content_Types].xml', data: encoder.encode(contentTypesXml) },
    { name: '_rels/.rels', data: encoder.encode(relsXml) },
    { name: 'word/_rels/document.xml.rels', data: encoder.encode(docRelsXml) },
    { name: 'word/document.xml', data: encoder.encode(documentXml) },
  ]);
};

const STATUS_LABEL_MAP: Record<GapClientStatus, string> = {
  compliant: '完全符合',
  partial: '部分符合',
  missing: '完全缺失',
  not_applicable: '不适用',
};

const buildExcelBlob = (sheetName: string, tableHtml: string) => {
  const html = [
    '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">',
    '<head><meta charset="utf-8" /><style>',
    'table{border-collapse:collapse;font-family:PingFang SC,Microsoft YaHei,sans-serif;font-size:12px;}',
    'th,td{border:1px solid #cbd5e1;padding:6px 8px;vertical-align:top;mso-number-format:"@";}',
    'th{background:#e6f4f1;color:#04252b;font-weight:600;text-align:left;}',
    '.p0{background:#fff1f0;color:#cf1322;font-weight:600;}',
    '.p1{background:#fff7e6;color:#d46b08;font-weight:600;}',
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
    'h3{color:#04252b;font-size:14px;margin-top:14px;}',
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

export const exportGapDiagnosisExcel = (
  project: PreResearchProject,
  items: GapDiagnosisItem[] = project.gapItems,
) => {
  const headers = [
    '诊断编号(gap_id)',
    'ESG维度',
    '所属议题',
    '来源标准/评级',
    '披露属性',
    '具体披露要求（原子项）',
    '客户上年披露现状',
    '上年报告证据摘录与页码',
    '具体差距诊断',
    '整改优先级',
    '本年补齐与整改建议',
    '建议对接责任部门',
  ];
  const rowsHtml = items
    .map(item => {
      const prioCls =
        item.priority === 'P0' ? 'p0' : item.priority === 'P1' ? 'p1' : '';
      return `<tr>
        <td>${escapeHtml(item.gap_id)}</td>
        <td>${escapeHtml(item.esg_pillar)}</td>
        <td>${escapeHtml(item.topic_name)}</td>
        <td>${escapeHtml(item.standard_source)}</td>
        <td>${escapeHtml(item.requirement_type)}</td>
        <td>${escapeHtml(item.requirement_detail)}</td>
        <td>${escapeHtml(STATUS_LABEL_MAP[item.client_status])}</td>
        <td>${escapeHtml(item.evidence_ref)}</td>
        <td>${escapeHtml(item.gap_description)}</td>
        <td class="${prioCls}">${escapeHtml(item.priority)}</td>
        <td>${escapeHtml(item.action_suggestion)}</td>
        <td>${escapeHtml(item.owner_dept)}</td>
      </tr>`;
    })
    .join('');
  const tableHtml = `<table><thead><tr>${headers
    .map(h => `<th>${escapeHtml(h)}</th>`)
    .join('')}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
  const blob = buildExcelBlob('合规与评级差距诊断表', tableHtml);
  saveAs(
    blob,
    `${project.companyName}_${project.period}_合规与评级差距诊断表.xls`,
  );
};

export const exportPeerBenchmarkExcel = (project: PreResearchProject) => {
  const headers = [
    '对标大类',
    '对标指标',
    `${project.companyName}（自身上年）`,
    ...project.peers.map(p => `${p.name}（${p.tag}）`),
    '是否重点提升',
    'AI差异诊断与建议',
  ];
  const rowsHtml = project.benchmarkRows
    .map(row => {
      const peerCells = project.peers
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
  saveAs(blob, `${project.companyName}_${project.period}_同业标杆对标矩阵.xls`);
};

export const exportPeerBenchmarkWord = (project: PreResearchProject) => {
  const blindSpots = project.benchmarkRows.filter(r => r.isPeerBlindSpot);
  const adoptedCases = project.highlightCases.filter(c => c.adoptedForReport);
  const bodyHtml = [
    `<h1>${escapeHtml(project.companyName)} ${escapeHtml(
      project.period,
    )}年度 同业标杆对标分析摘要</h1>`,
    `<div class="meta">对标样本：${escapeHtml(
      project.peers.map(p => `${p.name}（${p.tag}）`).join('、'),
    )}<br/>共识别同业盲区 ${blindSpots.length} 项，采纳亮点专题 ${
      adoptedCases.length
    } 项。</div>`,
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
    '<h2>二、亮点案例与年度专题借鉴池</h2>',
    '<table><thead><tr><th>标杆企业</th><th>维度</th><th>专题/案例名称</th><th>核心做法</th><th>是否采纳</th></tr></thead><tbody>',
    project.highlightCases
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
  ].join('');
  const blob = buildWordBlob(
    `${project.companyName}_同业标杆对标分析摘要`,
    bodyHtml,
  );
  saveAs(
    blob,
    `${project.companyName}_${project.period}_同业标杆对标分析摘要.docx`,
  );
};

export const exportInterviewOutlineWord = (
  project: PreResearchProject,
  deptName?: string,
  items: InterviewQuestionItem[] = project.interviewQuestions,
) => {
  const targetDepts = deptName
    ? [deptName]
    : Array.from(new Set(items.map(q => q.target_dept)));
  const company = sanitizeFilePart(project.companyName || '本企业');
  const period = sanitizeFilePart(project.period || '2025');
  const entries = targetDepts.map(dept => {
    const deptQuestions = items.filter(q => q.target_dept === dept);
    const safeDept = sanitizeFilePart(dept);
    const docxBytes = buildDepartmentInterviewDocxBytes(dept, deptQuestions);
    return {
      name: `${company}_${safeDept}__访谈提纲.docx`,
      data: docxBytes,
    };
  });
  const zipBytes = createZipBytes(entries);
  const blob = new Blob([zipBytes], { type: 'application/zip' });
  saveAs(blob, `${company}${period}年访谈提纲.zip`);
};

export const exportInterviewOutlineExcel = (
  project: PreResearchProject,
  items: InterviewQuestionItem[] = project.interviewQuestions,
) => {
  const headers = [
    '受访部门',
    '问题编号',
    '优先级',
    '所属议题',
    '提问依据',
    '访谈问题',
    '现场追问',
    '预期索要底稿资料',
  ];
  const rowsHtml = items
    .map(item => {
      const prioCls =
        item.priority_level === 'P0'
          ? 'p0'
          : item.priority_level === 'P1'
          ? 'p1'
          : '';
      return `<tr>
        <td>${escapeHtml(item.target_dept)}</td>
        <td>${escapeHtml(item.question_id)}</td>
        <td class="${prioCls}">${escapeHtml(item.priority_level)}</td>
        <td>${escapeHtml(item.esg_topic)}</td>
        <td>${escapeHtml(item.question_origin)}</td>
        <td>${escapeHtml(item.main_question)}</td>
        <td>${item.follow_up_prompts
          .map((p, i) => `${i + 1}. ${escapeHtml(p)}`)
          .join('<br/>')}</td>
        <td>${item.expected_materials
          .map((m, i) => `${i + 1}. ${escapeHtml(m)}`)
          .join('<br/>')}</td>
      </tr>`;
    })
    .join('');
  const tableHtml = `<table><thead><tr>${headers
    .map(h => `<th>${escapeHtml(h)}</th>`)
    .join('')}</tr></thead><tbody>${rowsHtml}</tbody></table>`;
  const blob = buildExcelBlob('分部门访谈提纲', tableHtml);
  saveAs(blob, `${project.companyName}_${project.period}_分部门访谈提纲.xls`);
};
