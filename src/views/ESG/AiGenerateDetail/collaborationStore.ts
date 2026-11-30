import dayjs from 'dayjs';

import { getLocalPreResearchList } from '../PreResearch/mockService';
import { ReportTranslateLang } from './service';
import {
  CollaboratorMember,
  ReportCollaborationState,
  ReportCommentThread,
  ReportVersionSnapshot,
  SectionAssignment,
  SectionCollabStatus,
  TrackChangeSuggestion,
} from './collaborationTypes';

const STORAGE_PREFIX = 'esg_report_collab_v1_';

export const COLLAB_AVATAR_COLORS = [
  '#026961',
  '#2563eb',
  '#7c3aed',
  '#d97706',
  '#db2777',
  '#0891b2',
];

export interface ParsedHeadingInfo {
  headingKey: string;
  headingTitle: string;
  level: number;
}

export const normalizeHeadingTitle = (raw: string): string =>
  raw
    .replace(/^(\*\*|\\\*\\\*)/, '')
    .replace(/(\*\*|\\\*\\\*)$/, '')
    .trim();

export const extractHeadingsFromMarkdown = (
  markdown: string,
): ParsedHeadingInfo[] => {
  const lines = (markdown || '').split('\n');
  const result: ParsedHeadingInfo[] = [];
  const regex = /^(#{1,3})\s+(.+?)\s*$/;
  lines.forEach((line, idx) => {
    const match = line.match(regex);
    if (!match) return;
    const level = match[1].length;
    const title = normalizeHeadingTitle(match[2]);
    if (!title) return;
    if (level === 1 && idx === 0) return;
    result.push({
      headingKey: `h${level}-${title}`,
      headingTitle: title,
      level,
    });
  });
  return result;
};

export const extractSectionSlice = (
  markdown: string,
  targetTitle: string,
): { start: number; end: number; content: string } | null => {
  const lines = (markdown || '').split('\n');
  const regex = /^(#{1,6})\s+(.+?)\s*$/;
  let startLine = -1;
  let startLevel = 6;
  for (let i = 0; i < lines.length; i += 1) {
    const m = lines[i].match(regex);
    if (m) {
      const level = m[1].length;
      const title = normalizeHeadingTitle(m[2]);
      if (startLine === -1) {
        if (title === targetTitle) {
          startLine = i;
          startLevel = level;
        }
      } else if (level <= startLevel) {
        return {
          start: startLine,
          end: i,
          content: lines.slice(startLine, i).join('\n'),
        };
      }
    }
  }
  if (startLine !== -1) {
    return {
      start: startLine,
      end: lines.length,
      content: lines.slice(startLine).join('\n'),
    };
  }
  return null;
};

export const replaceSectionInMarkdown = (
  currentMarkdown: string,
  snapshotMarkdown: string,
  targetTitle: string,
): string | null => {
  const currentSlice = extractSectionSlice(currentMarkdown, targetTitle);
  const snapSlice = extractSectionSlice(snapshotMarkdown, targetTitle);
  if (!currentSlice || !snapSlice) {
    return null;
  }
  const lines = currentMarkdown.split('\n');
  const nextLines = [
    ...lines.slice(0, currentSlice.start),
    ...snapSlice.content.split('\n'),
    ...lines.slice(currentSlice.end),
  ];
  return nextLines.join('\n');
};

const pickOwnerByHeading = (
  title: string,
  members: CollaboratorMember[],
): string => {
  const lower = title.toLowerCase();
  const findByDept = (kw: string) => members.find(m => m.dept.includes(kw))?.id;
  if (
    /气候|碳|环境|能源|排放|资源|污染|climate|carbon|environment|resource/.test(
      lower,
    )
  ) {
    return findByDept('EHS') || members[1]?.id || members[0].id;
  }
  if (/员工|人本|培训|安全|employee|people|training/.test(lower)) {
    return findByDept('人力') || members[2]?.id || members[0].id;
  }
  if (/供应|客户|采购|supply|customer/.test(lower)) {
    return findByDept('采购') || members[3]?.id || members[0].id;
  }
  if (/治理|管治|合规|审计|商业道德|governance|compliance/.test(lower)) {
    return findByDept('法务') || members[4]?.id || members[0].id;
  }
  return members[0].id;
};

export const buildDefaultMembers = (
  currentUserName?: string,
): CollaboratorMember[] => {
  const selfName = currentUserName?.trim() || '林琳（董办统筹）';
  return [
    {
      id: 'mem-admin',
      name: selfName,
      dept: '董事会办公室',
      title: 'ESG 统筹负责人',
      email: 'esg.lead@company.com',
      role: 'admin',
      color: '#026961',
      online: true,
      activeHeading: '关于本报告',
    },
    {
      id: 'mem-ehs',
      name: '陈明远',
      dept: 'EHS安环部',
      title: '双碳与环保主管',
      email: 'chen.ehs@company.com',
      role: 'editor',
      color: '#2563eb',
      online: true,
      activeHeading: '应对气候变化与碳排放管理',
    },
    {
      id: 'mem-hr',
      name: '周思雨',
      dept: '人力资源部',
      title: '组织发展经理',
      email: 'zhou.hr@company.com',
      role: 'editor',
      color: '#7c3aed',
      online: true,
      activeHeading: '以人为本与员工发展',
    },
    {
      id: 'mem-pur',
      name: '赵凯',
      dept: '采购与供应链部',
      title: '供应链ESG专员',
      email: 'zhao.pur@company.com',
      role: 'editor',
      color: '#d97706',
      online: false,
      activeHeading: '供应链责任与客户权益',
    },
    {
      id: 'mem-legal',
      name: '苏文博',
      dept: '质量与合规部（法务）',
      title: '合规审阅专家',
      email: 'su.legal@company.com',
      role: 'reviewer',
      color: '#db2777',
      online: true,
      activeHeading: 'ESG治理与战略管理',
    },
    {
      id: 'mem-exec',
      name: '王总（董秘）',
      dept: '高管层',
      title: '董事会秘书',
      email: 'board.sec@company.com',
      role: 'viewer',
      color: '#0891b2',
      online: false,
    },
  ];
};

export const buildDefaultSections = (
  markdown: string,
  members: CollaboratorMember[],
): SectionAssignment[] => {
  const parsed = extractHeadingsFromMarkdown(markdown);
  const fallbackTitles =
    parsed.length > 0
      ? parsed
      : [
          { headingKey: 'h2-关于本报告', headingTitle: '关于本报告', level: 2 },
          {
            headingKey: 'h2-ESG治理与战略管理',
            headingTitle: 'ESG治理与战略管理',
            level: 2,
          },
          {
            headingKey: 'h2-环境管理与低碳行动（E）',
            headingTitle: '环境管理与低碳行动（E）',
            level: 2,
          },
          {
            headingKey: 'h2-社会责任与价值共创（S）',
            headingTitle: '社会责任与价值共创（S）',
            level: 2,
          },
        ];

  const presetStatuses: SectionCollabStatus[] = [
    'locked',
    'in_review',
    'editing',
    'editing',
    'todo',
  ];

  return fallbackTitles.map((item, idx) => {
    const status = presetStatuses[idx % presetStatuses.length];
    return {
      headingKey: item.headingKey,
      headingTitle: item.headingTitle,
      level: item.level,
      ownerId: pickOwnerByHeading(item.headingTitle, members),
      dueDate: dayjs()
        .add(3 + (idx % 6), 'day')
        .format('YYYY-MM-DD'),
      status,
      locked: status === 'locked',
    };
  });
};

export const createInitialCollaborationState = (params: {
  reportId: number;
  markdown: string;
  lang: ReportTranslateLang;
  currentUserName?: string;
}): ReportCollaborationState => {
  const members = buildDefaultMembers(params.currentUserName);
  const sections = buildDefaultSections(params.markdown, members);
  const firstSection = sections[0]?.headingTitle || '关于本报告';
  const climateSection =
    sections.find(s => /气候|碳|环境/.test(s.headingTitle))?.headingTitle ||
    sections[1]?.headingTitle ||
    firstSection;
  const govSection =
    sections.find(s => /治理|管治/.test(s.headingTitle))?.headingTitle ||
    firstSection;

  const comments: ReportCommentThread[] = [
    {
      id: 'cmt-1',
      sectionTitle: climateSection,
      quoteText: '温室气体排放与绿电使用比例',
      authorId: 'mem-legal',
      authorName: '苏文博',
      authorRole: 'reviewer',
      content:
        '@陈明远 请补充范围一/范围二核算采用的电网排放因子版本号，并核对苏州基地光伏自发自用电量口径。',
      mentions: ['陈明远'],
      createdAt: dayjs().subtract(3, 'hour').format('MM-DD HH:mm'),
      resolved: false,
      replies: [
        {
          id: 'rep-1',
          authorId: 'mem-ehs',
          authorName: '陈明远',
          content:
            '收到，已核对生态环境部最新因子库，正在正文补充脚注与台账编号。',
          createdAt: dayjs().subtract(1, 'hour').format('MM-DD HH:mm'),
        },
      ],
    },
    {
      id: 'cmt-2',
      sectionTitle: govSection,
      quoteText: '董事会ESG委员会履职与高管薪酬挂钩',
      authorId: 'mem-admin',
      authorName: members[0].name,
      authorRole: 'admin',
      content:
        '@周思雨 请确认本年度高管KPI中安全生产与双碳指标的考核权重是否已获薪酬委员会批复。',
      mentions: ['周思雨'],
      createdAt: dayjs().subtract(1, 'day').format('MM-DD HH:mm'),
      resolved: true,
      replies: [],
    },
  ];

  const suggestions: TrackChangeSuggestion[] = [
    {
      id: 'sug-1',
      sectionTitle: climateSection,
      authorId: 'mem-legal',
      authorName: '苏文博',
      originalText: '公司积极响应国家双碳战略，持续推进节能减排工作。',
      suggestedText:
        '报告期内，公司围绕“2030碳达峰”阶段性目标推进屋顶光伏与余热回收改造，单位产值综合能耗同比下降8.6%。',
      reason:
        '法务/交易所指引合规建议：将泛化表态替换为可核验的定量举措与披露口径。',
      createdAt: dayjs().subtract(2, 'hour').format('MM-DD HH:mm'),
      status: 'pending',
    },
    {
      id: 'sug-2',
      sectionTitle: govSection,
      authorId: 'mem-legal',
      authorName: '苏文博',
      originalText: '公司建立了完善的反腐败制度。',
      suggestedText:
        '公司执行《反商业贿赂与廉洁从业管理办法》，报告期内董事及关键岗位反腐败培训覆盖率达100%，未发生贪腐诉讼案件。',
      reason:
        '响应 MSCI 与沪深北交易所第12条强制披露要求，明确培训覆盖率与案件统计。',
      createdAt: dayjs().subtract(45, 'minute').format('MM-DD HH:mm'),
      status: 'pending',
    },
  ];

  const initialSnapshotContent = params.markdown || '';
  const earlierDraft = initialSnapshotContent
    ? `${initialSnapshotContent}\n\n> [历史注记] 本快照保存于 AI 初稿生成完成时，尚未合并 EHS 与法务审阅修订。`
    : '';

  const snapshots: ReportVersionSnapshot[] = [
    {
      id: 'snap-2',
      label: 'v1.1 部门联审版',
      createdBy: members[0].name,
      createdAt: dayjs().subtract(25, 'minute').format('YYYY-MM-DD HH:mm'),
      trigger: 'review',
      summary:
        '合并 EHS 碳排口径修订与法务合规审核批注，锁定《关于本报告》章节。',
      content: initialSnapshotContent,
      lang: params.lang,
    },
    {
      id: 'snap-1',
      label: 'v1.0 AI初稿基线',
      createdBy: members[0].name,
      createdAt: dayjs().subtract(4, 'hour').format('YYYY-MM-DD HH:mm'),
      trigger: 'ai_before',
      summary: '基于大纲与各章节依据文件生成的首版 AI 报告快照。',
      content: earlierDraft || initialSnapshotContent,
      lang: params.lang,
    },
  ];

  return {
    reportId: params.reportId,
    currentActorId: members[0].id,
    suggestingMode: false,
    members,
    sections,
    comments,
    suggestions,
    snapshots,
  };
};

export const loadCollaborationState = (params: {
  reportId: number;
  markdown: string;
  lang: ReportTranslateLang;
  currentUserName?: string;
}): ReportCollaborationState => {
  if (typeof window === 'undefined') {
    return createInitialCollaborationState(params);
  }
  try {
    const raw = window.localStorage.getItem(
      `${STORAGE_PREFIX}${params.reportId}`,
    );
    if (!raw) {
      const initial = createInitialCollaborationState(params);
      window.localStorage.setItem(
        `${STORAGE_PREFIX}${params.reportId}`,
        JSON.stringify(initial),
      );
      return initial;
    }
    const parsed = JSON.parse(raw) as ReportCollaborationState;
    if (!parsed?.members?.length) {
      return createInitialCollaborationState(params);
    }
    return syncHeadingsIntoState(parsed, params.markdown);
  } catch {
    return createInitialCollaborationState(params);
  }
};

export const saveCollaborationState = (
  state: ReportCollaborationState,
): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${state.reportId}`,
      JSON.stringify(state),
    );
  } catch {
    // ignore storage quota errors
  }
};

export const syncHeadingsIntoState = (
  state: ReportCollaborationState,
  markdown: string,
): ReportCollaborationState => {
  const parsed = extractHeadingsFromMarkdown(markdown);
  if (parsed.length === 0) return state;
  const existingByKey = new Map(state.sections.map(s => [s.headingKey, s]));
  const existingByTitle = new Map(state.sections.map(s => [s.headingTitle, s]));
  let changed = parsed.length !== state.sections.length;
  const nextSections: SectionAssignment[] = parsed.map((item, idx) => {
    const prev =
      existingByKey.get(item.headingKey) ||
      existingByTitle.get(item.headingTitle);
    if (prev) {
      if (
        prev.headingKey !== item.headingKey ||
        prev.level !== item.level ||
        state.sections[idx]?.headingKey !== item.headingKey
      ) {
        changed = true;
      }
      return {
        ...prev,
        headingKey: item.headingKey,
        headingTitle: item.headingTitle,
        level: item.level,
      };
    }
    changed = true;
    return {
      headingKey: item.headingKey,
      headingTitle: item.headingTitle,
      level: item.level,
      ownerId: pickOwnerByHeading(item.headingTitle, state.members),
      dueDate: dayjs().add(5, 'day').format('YYYY-MM-DD'),
      status: 'todo',
      locked: false,
    };
  });
  return changed ? { ...state, sections: nextSections } : state;
};

/**
 * 三期能力：从“阶段一：调研访谈”自动同步受访部门职责，映射为对应章节默认协作者与负责人
 */
export const syncCollaboratorsFromPreResearch = (
  state: ReportCollaborationState,
): {
  nextState: ReportCollaborationState;
  addedMembers: number;
  remappedSections: number;
} => {
  const projects = getLocalPreResearchList();
  const latest = projects[0];
  if (!latest || !latest.departments?.length) {
    return { nextState: state, addedMembers: 0, remappedSections: 0 };
  }

  const nextMembers = [...state.members];
  let addedMembers = 0;

  latest.departments.forEach((dept, idx) => {
    const exists = nextMembers.some(
      m =>
        m.dept.includes(dept.deptName) ||
        dept.deptName.includes(m.dept.replace(/（.*?）/g, '')),
    );
    if (!exists) {
      addedMembers += 1;
      nextMembers.push({
        id: `mem-pr-${dept.id}`,
        name: dept.contactRole || `${dept.deptName}负责人`,
        dept: dept.deptName,
        title: dept.topics.slice(0, 2).join(' / ') || 'ESG 协同填报人',
        email: `${(dept.deptCode || 'dept').toLowerCase()}@company.com`,
        role: 'editor',
        color:
          COLLAB_AVATAR_COLORS[
            (nextMembers.length + idx) % COLLAB_AVATAR_COLORS.length
          ],
        online: false,
      });
    }
  });

  let remappedSections = 0;
  const nextSections = state.sections.map(sec => {
    const matchedDept = latest.departments.find(d =>
      d.topics.some(topic => {
        const kw = topic.slice(0, 2);
        return kw.length >= 2 && sec.headingTitle.includes(kw);
      }),
    );
    if (!matchedDept) return sec;
    const targetMember = nextMembers.find(
      m =>
        m.dept.includes(matchedDept.deptName) ||
        matchedDept.deptName.includes(m.dept.replace(/（.*?）/g, '')),
    );
    if (targetMember && targetMember.id !== sec.ownerId) {
      remappedSections += 1;
      return { ...sec, ownerId: targetMember.id };
    }
    return sec;
  });

  return {
    nextState: {
      ...state,
      members: nextMembers,
      sections: nextSections,
    },
    addedMembers,
    remappedSections,
  };
};
