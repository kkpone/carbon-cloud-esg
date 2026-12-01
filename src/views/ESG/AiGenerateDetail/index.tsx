/* eslint-disable consistent-return */
import {
  CheckOutlined,
  DownloadOutlined,
  EditOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  TeamOutlined,
  TranslationOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons';
import qrCodeImg from '@assets/svg/service_qr_code.png';
import {
  HocuspocusProvider,
  HocuspocusProviderWebsocket,
} from '@hocuspocus/provider';
import aiSvg from '@src/assets/icon/esg/ai.svg';
import I18N, { getCurrentLocale } from '@src/lang/I18N';
import { useMount, useThrottleFn, useUnmount } from 'ahooks';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Dropdown,
  Segmented,
  Spin,
  Tag,
  theme,
  Tooltip,
} from 'antd';
import classNames from 'classnames';
import dayjs from 'dayjs';
import { saveAs } from 'file-saver';
import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router-dom';

import { streamFetch } from '@/api/streamFetch';
import { FullscreenModal } from '@/components/FullscreenModal';
import { IconAlibaba } from '@/components/iconfont';
import { SimpleEditor } from '@/components/tiptap-templates/simple/simple-editor';
import { RouteMaps } from '@/router/route-paths';
import { RootState } from '@/store';
import { Toast, uuid } from '@/utils';

import {
  loadCollaborationState,
  replaceSectionInMarkdown,
  saveCollaborationState,
  syncCollaboratorsFromPreResearch,
  syncHeadingsIntoState,
} from './collaborationStore';
import {
  CollaborationDrawerTab,
  CollaboratorMember,
  CollaboratorRole,
  ReportCollaborationState,
  ReportCommentThread,
  ReportVersionSnapshot,
  SectionAssignment,
  TrackChangeSuggestion,
} from './collaborationTypes';
import { CollaborationDrawer } from './components/CollaborationDrawer';
import { MemberShareModal, getRoleLabel } from './components/MemberShareModal';
import { VersionDiffModal } from './components/VersionDiffModal';
import styles from './index.module.less';
import {
  buildWordBlobFromHtml,
  exportHtmlToPdfViaPrint,
  translateReportMarkdown,
} from './reportActions';
import {
  ReportExportFormat,
  ReportTranslateLang,
  postDownloadReport,
  postEditReport,
} from './service';
import {
  buildReportSystemPrompt,
  getStoredOutlineSections,
  getStoredPromptConfig,
  mergePromptConfig,
} from '../AiGenerateOutline/promptUtils';
import { ReportDetailsType, getReportInfo } from '../AiGenerateOutline/service';
import { RatingModal } from '../MsciRatingList/components/RatingModal';
import {
  exportMarkdownAsDocFile,
  getMockReportInfo,
  isEsgMockModeEnabled,
  isMockReportId,
  isPermissionOrUnavailableError,
  saveMockReportContent,
  streamMockReport,
} from '../mockReportService';
import { resolveEsgRoute } from '../routeUtils';

const { useToken } = theme;

const hocuspocusId = (id: string, lang: ReportTranslateLang) =>
  `esgReport_${id}_${lang}`;

const escapeHtml = (value: string) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export interface IAiGenerateDetailProps {}

export const AiGenerateDetail: FC<IAiGenerateDetailProps> = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const id = searchParams.get('id');
  const { token } = useToken();

  const [reportName, setReportName] = useState('');
  const [reportContent, setReportContent] = useState('');
  const latestContentRef = useRef('');
  const [reportInfo, setReportInfo] = useState<ReportDetailsType>();
  const [syncToHocuspocus, setSyncToHocuspocus] = useState(false);

  const [socket, setSocket] = useState<HocuspocusProviderWebsocket | null>(
    null,
  );

  const [ratingModalOpen, setRatingModalOpen] = useState(false);

  const [downloading, setDownloading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [currentLang, setCurrentLang] = useState<ReportTranslateLang>('zh-CN');
  const langContentCacheRef = useRef<
    Partial<Record<ReportTranslateLang, string>>
  >({});

  const editorRef = useRef<{
    submitReport: () => Promise<void>;
    scrollToHeading?: (headingText: string) => void;
  }>();
  const [editorVersion, setEditorVersion] = useState(0);

  const userInfo = useSelector<
    RootState,
    RootState['companyUserInfo']['userInfo']
  >(s => s.companyUserInfo.userInfo);
  const [collabState, setCollabState] =
    useState<ReportCollaborationState | null>(null);
  const [collabDrawerOpen, setCollabDrawerOpen] = useState(false);
  const [collabDrawerTab, setCollabDrawerTab] =
    useState<CollaborationDrawerTab>('sections');
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [diffSnapshot, setDiffSnapshot] =
    useState<ReportVersionSnapshot | null>(null);
  const [draftQuote, setDraftQuote] = useState<{
    text: string;
    sectionTitle: string;
  } | null>(null);

  useEffect(() => {
    if (!id) return;
    const numericId = Number(id);
    const loaded = loadCollaborationState({
      reportId: numericId,
      markdown: reportContent || latestContentRef.current || '',
      lang: currentLang,
      currentUserName: userInfo?.user?.nickName,
    });
    setCollabState(loaded);
  }, [id, userInfo?.user?.nickName]);

  useEffect(() => {
    if (!reportContent) return;
    setCollabState(prev => {
      if (!prev) return prev;
      const synced = syncHeadingsIntoState(prev, reportContent);
      if (synced !== prev) {
        saveCollaborationState(synced);
      }
      return synced;
    });
  }, [reportContent]);

  const updateCollabState = (
    updater: (prev: ReportCollaborationState) => ReportCollaborationState,
  ) => {
    setCollabState(prev => {
      if (!prev) return prev;
      const next = updater(prev);
      saveCollaborationState(next);
      return next;
    });
  };

  const currentActor = useMemo<CollaboratorMember | null>(() => {
    if (!collabState) return null;
    return (
      collabState.members.find(m => m.id === collabState.currentActorId) ||
      collabState.members[0] ||
      null
    );
  }, [collabState]);

  const onlineMembers = useMemo(
    () => (collabState?.members || []).filter(m => m.online),
    [collabState?.members],
  );

  const openCollabBadgeCount = useMemo(() => {
    if (!collabState) return 0;
    const openComments = collabState.comments.filter(c => !c.resolved).length;
    const pendingSug = collabState.suggestions.filter(
      s => s.status === 'pending',
    ).length;
    return openComments + pendingSug;
  }, [collabState]);

  const sectionBadges = useMemo(() => {
    if (!collabState) return undefined;
    const memberMap = new Map(collabState.members.map(m => [m.id, m]));
    const statusLabelMap = {
      todo: I18N.esg.collabStatusTodo,
      editing: I18N.esg.collabStatusEditing,
      in_review: I18N.esg.collabStatusReview,
      locked: I18N.esg.collabStatusLocked,
    };
    return collabState.sections.reduce<
      Record<
        string,
        {
          ownerName?: string;
          ownerColor?: string;
          locked?: boolean;
          statusLabel?: string;
          aiBusyBy?: string;
        }
      >
    >((acc, sec) => {
      const owner = memberMap.get(sec.ownerId);
      acc[sec.headingTitle] = {
        ownerName: owner?.name,
        ownerColor: owner?.color,
        locked: sec.locked,
        statusLabel: statusLabelMap[sec.status],
        aiBusyBy: sec.aiBusyBy,
      };
      return acc;
    }, {});
  }, [collabState]);

  const isReadOnlyRole =
    currentActor?.role === 'viewer' || currentActor?.role === 'reviewer';

  const roomName = id ? hocuspocusId(id, currentLang) : '';

  const pushSnapshot = (
    label: string,
    trigger: ReportVersionSnapshot['trigger'],
    summary: string,
  ) => {
    const md =
      latestContentRef.current ||
      reportContent ||
      reportInfo?.reportContent ||
      '';
    const snap: ReportVersionSnapshot = {
      id: `snap-${uuid().slice(0, 6)}`,
      label,
      createdBy: currentActor?.name || userInfo?.user?.nickName || '-',
      createdAt: dayjs().format('YYYY-MM-DD HH:mm'),
      trigger,
      summary,
      content: md,
      lang: currentLang,
    };
    updateCollabState(prev => ({
      ...prev,
      snapshots: [snap, ...prev.snapshots],
    }));
  };

  const handleLocateSection = (headingTitle: string) => {
    editorRef.current?.scrollToHeading?.(headingTitle);
  };

  const handleFollowMember = (member: CollaboratorMember) => {
    const target =
      member.activeHeading || collabState?.sections[0]?.headingTitle;
    if (!target) return;
    handleLocateSection(target);
    Toast(
      'info',
      I18N.template(I18N.esg.collabFollowMemberTip, {
        val1: member.name,
        val2: target,
      }),
    );
  };

  const handleUpdateSection = (
    headingKey: string,
    patch: Partial<SectionAssignment>,
  ) => {
    const target = collabState?.sections.find(s => s.headingKey === headingKey);
    updateCollabState(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.headingKey === headingKey ? { ...s, ...patch } : s,
      ),
    }));
    if (target && patch.status === 'locked') {
      pushSnapshot(
        `${target.headingTitle} · ${I18N.esg.collabStatusLocked}`,
        'lock',
        target.headingTitle,
      );
    } else if (target && patch.status === 'in_review') {
      pushSnapshot(
        `${target.headingTitle} · ${I18N.esg.collabStatusReview}`,
        'review',
        target.headingTitle,
      );
    }
  };

  const handleRemindOwner = (
    section: SectionAssignment,
    owner?: CollaboratorMember,
  ) => {
    updateCollabState(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.headingKey === section.headingKey
          ? { ...s, remindedAt: dayjs().format('HH:mm') }
          : s,
      ),
    }));
    Toast(
      'success',
      I18N.template(I18N.esg.collabRemindedTip, {
        val1: owner?.name || section.headingTitle,
      }),
    );
  };

  const handleSimulateAiLock = (section: SectionAssignment) => {
    const actorName = currentActor?.name || 'AI';
    pushSnapshot(
      `${section.headingTitle} · ${I18N.esg.collabVersionTriggerAi}`,
      'ai_before',
      section.headingTitle,
    );
    updateCollabState(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.headingKey === section.headingKey ? { ...s, aiBusyBy: actorName } : s,
      ),
    }));
    Toast(
      'info',
      I18N.template(I18N.esg.collabAiLockTip, { val1: section.headingTitle }),
    );
    window.setTimeout(() => {
      updateCollabState(prev => ({
        ...prev,
        sections: prev.sections.map(s =>
          s.headingKey === section.headingKey
            ? { ...s, aiBusyBy: undefined }
            : s,
        ),
      }));
    }, 3000);
  };

  const handleSyncPreResearch = () => {
    if (!collabState) return;
    const { nextState, addedMembers, remappedSections } =
      syncCollaboratorsFromPreResearch(collabState);
    setCollabState(nextState);
    saveCollaborationState(nextState);
    Toast(
      'success',
      I18N.template(I18N.esg.collabSyncPreResearchTip, {
        val1: addedMembers,
        val2: remappedSections,
      }),
    );
  };

  const handleResolveSuggestion = async (
    suggestion: TrackChangeSuggestion,
    decision: 'accepted' | 'rejected',
  ) => {
    updateCollabState(prev => ({
      ...prev,
      suggestions: prev.suggestions.map(s =>
        s.id === suggestion.id ? { ...s, status: decision } : s,
      ),
    }));
    if (decision === 'accepted') {
      const currentMd =
        latestContentRef.current ||
        reportContent ||
        reportInfo?.reportContent ||
        '';
      let nextMd = currentMd;
      if (
        suggestion.originalText &&
        currentMd.includes(suggestion.originalText)
      ) {
        nextMd = currentMd.replace(
          suggestion.originalText,
          suggestion.suggestedText,
        );
      } else {
        nextMd = `${currentMd}\n\n> [${suggestion.sectionTitle}] ${suggestion.suggestedText}`;
      }
      syncEditorContent(nextMd);
      await editReport(nextMd);
      Toast('success', I18N.esg.collabSuggestionAcceptedTip);
    } else {
      Toast('info', I18N.esg.collabSuggestionRejectedTip);
    }
  };

  const handleRestoreAll = async (snapshot: ReportVersionSnapshot) => {
    if (!snapshot.content) return;
    syncEditorContent(snapshot.content);
    await editReport(snapshot.content);
    setDiffSnapshot(null);
    Toast(
      'success',
      I18N.template(I18N.esg.collabVersionRestoreAllSuccess, {
        val1: snapshot.label,
      }),
    );
  };

  const handleRestoreSection = async (
    snapshot: ReportVersionSnapshot,
    sectionTitle: string,
  ) => {
    const currentMd =
      latestContentRef.current ||
      reportContent ||
      reportInfo?.reportContent ||
      '';
    const replaced = replaceSectionInMarkdown(
      currentMd,
      snapshot.content,
      sectionTitle,
    );
    const nextMd = replaced || snapshot.content;
    syncEditorContent(nextMd);
    await editReport(nextMd);
    setDiffSnapshot(null);
    Toast(
      'success',
      I18N.template(I18N.esg.collabVersionRestoreSectionSuccess, {
        val1: sectionTitle,
        val2: snapshot.label,
      }),
    );
  };

  const exportReviewWord = async () => {
    await editorRef.current?.submitReport?.().catch(() => {});
    const fileBaseName = `${reportName || 'ESGReport'}_review`;
    const editorHtml = readCurrentEditorHtml();
    const commentsHtml = (collabState?.comments || [])
      .map(
        c =>
          `<tr><td>${escapeHtml(c.sectionTitle)}</td><td>${escapeHtml(
            c.authorName,
          )}</td><td>${escapeHtml(c.quoteText || '-')}</td><td>${escapeHtml(
            c.content,
          )}</td><td>${c.resolved ? 'Resolved' : 'Open'}</td></tr>`,
      )
      .join('');
    const suggestionsHtml = (collabState?.suggestions || [])
      .map(
        s =>
          `<tr><td>${escapeHtml(s.sectionTitle)}</td><td>${escapeHtml(
            s.authorName,
          )}</td><td style="text-decoration:line-through;color:#991b1b;">${escapeHtml(
            s.originalText,
          )}</td><td style="color:#065f46;">${escapeHtml(
            s.suggestedText,
          )}</td><td>${escapeHtml(s.status)}</td></tr>`,
      )
      .join('');
    const appendixHtml = `<hr/><h2>${escapeHtml(
      I18N.esg.collabTabComments,
    )}</h2><table><thead><tr><th>Section</th><th>Author</th><th>Quote</th><th>Comment</th><th>Status</th></tr></thead><tbody>${commentsHtml}</tbody></table><h2>${escapeHtml(
      I18N.esg.collabTabRevisions,
    )}</h2><table><thead><tr><th>Section</th><th>Author</th><th>Original</th><th>Suggested</th><th>Status</th></tr></thead><tbody>${suggestionsHtml}</tbody></table>`;
    const blob = buildWordBlobFromHtml(
      fileBaseName,
      `${editorHtml}${appendixHtml}`,
    );
    saveAs(blob, `${fileBaseName}.docx`);
    Toast('success', I18N.esg.collabExportReviewSuccess);
  };

  const getLangLabel = (lang: ReportTranslateLang) => {
    if (lang === 'en-US') return I18N.esg.translateToEnUs;
    if (lang === 'zh-TW') return I18N.esg.translateToZhTw;
    return I18N.esg.translateToZhCn;
  };

  const readCurrentEditorHtml = () => {
    const el = document.querySelector('#your-element-id .ProseMirror');
    return el ? el.innerHTML : '';
  };

  const syncEditorContent = (nextMd: string) => {
    latestContentRef.current = nextMd;
    setReportContent(nextMd);
    setSyncToHocuspocus(true);
    setEditorVersion(v => v + 1);
    setTimeout(() => {
      setSyncToHocuspocus(false);
    }, 80);
  };

  const handleTranslate = async (targetLang: ReportTranslateLang) => {
    if (syncToHocuspocus || translating) {
      return;
    }
    if (targetLang === currentLang) {
      return;
    }
    await editorRef.current?.submitReport?.().catch(() => {});
    const currentMd =
      latestContentRef.current ||
      reportContent ||
      reportInfo?.reportContent ||
      '';
    if (!currentMd.trim()) {
      return;
    }
    langContentCacheRef.current[currentLang] = currentMd;
    const cachedTarget = langContentCacheRef.current[targetLang];
    if (cachedTarget && cachedTarget.trim()) {
      setCurrentLang(targetLang);
      syncEditorContent(cachedTarget);
      await editReport(cachedTarget);
      Toast(
        'success',
        I18N.template(I18N.esg.translateReportSuccess, {
          val1: getLangLabel(targetLang),
        }),
      );
      return;
    }
    setTranslating(true);
    try {
      const numericId = Number(id);
      const { content: translatedMd, usedLocalFallback } =
        await translateReportMarkdown({
          reportId: numericId,
          content: currentMd,
          targetLang,
          cachedVersions: langContentCacheRef.current,
        });
      langContentCacheRef.current[targetLang] = translatedMd;
      setCurrentLang(targetLang);
      syncEditorContent(translatedMd);
      await editReport(translatedMd);
      Toast(
        usedLocalFallback ? 'info' : 'success',
        I18N.template(
          usedLocalFallback
            ? I18N.esg.translateReportLocalTip
            : I18N.esg.translateReportSuccess,
          { val1: getLangLabel(targetLang) },
        ),
      );
    } catch {
      Toast('warn', I18N.esg.translateReportFailed);
    } finally {
      setTranslating(false);
    }
  };

  const exportLocalFallback = (format: ReportExportFormat) => {
    const fileBaseName = reportName || 'ESGReport';
    const editorHtml = readCurrentEditorHtml();
    const markdown =
      latestContentRef.current ||
      reportContent ||
      reportInfo?.reportContent ||
      '';
    if (format === 'pdf') {
      const printableHtml =
        editorHtml ||
        `<pre style="white-space:pre-wrap;font-family:inherit;">${markdown
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')}</pre>`;
      const opened = exportHtmlToPdfViaPrint(fileBaseName, printableHtml);
      if (opened) {
        Toast('info', I18N.esg.exportPdfPrintTip);
      }
      return;
    }
    const blob = editorHtml
      ? buildWordBlobFromHtml(fileBaseName, editorHtml)
      : exportMarkdownAsDocFile(fileBaseName, markdown);
    saveAs(blob, `${fileBaseName}.docx`);
    Toast('success', I18N.esg.mockExportSuccess);
  };

  const downloadReport = async (format: ReportExportFormat = 'word') => {
    setDownloading(true);
    try {
      await editorRef.current?.submitReport?.().catch(() => {});
      const numericId = Number(id);
      if (isEsgMockModeEnabled() || isMockReportId(numericId)) {
        exportLocalFallback(format);
        return;
      }
      const result = await postDownloadReport(
        { id: numericId, format, language: currentLang },
        { silentResponseError: true },
      );
      const reportUrl = result?.data?.data?.reportUrl;
      if (!reportUrl) {
        exportLocalFallback(format);
        return;
      }
      if (format === 'pdf' && !/\.pdf(\?|$)/i.test(reportUrl)) {
        exportLocalFallback('pdf');
        return;
      }
      const response = await fetch(reportUrl);
      const blob = await response.blob();
      const ext = format === 'pdf' ? 'pdf' : 'docx';
      saveAs(blob, `${reportName || 'ESGReport'}.${ext}`);
    } catch (error) {
      if (isPermissionOrUnavailableError(error)) {
        exportLocalFallback(format);
      } else {
        const errMsg =
          (error as { data?: { msg?: string } })?.data?.msg ||
          I18N.utils.notHavePermission;
        Toast('warn', errMsg);
      }
    } finally {
      setDownloading(false);
    }
  };

  const history = useHistory();

  // 判断来源页面并返回
  const handleBack = () => {
    // 使用 history 的 length 判断是否有历史记录
    if (history.length > 1) {
      // 如果有历史记录，直接返回上一页
      history.goBack();
    } else {
      // 如果没有历史记录（直接打开链接），跳转到首页
      history.push(
        resolveEsgRoute(RouteMaps.ESGAiGenerateHome, location.pathname),
      );
    }
  };

  const cancelRequest = useRef<AbortController>();

  const canScroll = useRef(false);

  const { run } = useThrottleFn(
    () => {
      document.getElementById('editorContent')?.scrollIntoView({
        behavior: 'smooth',
      });
    },
    {
      wait: 50,
    },
  );

  const generateReport = async (info?: ReportDetailsType) => {
    const numericId = Number(id);
    const mergedPromptConfig = mergePromptConfig(
      info?.promptConfig || getStoredPromptConfig(numericId),
      getCurrentLocale(),
    );
    const effectiveSections =
      info?.outlineSections || getStoredOutlineSections(numericId) || [];
    const systemPrompt = buildReportSystemPrompt({
      reportInfo: info,
      sections: effectiveSections,
      config: mergedPromptConfig,
    });
    const effectivePromptConfig = {
      ...mergedPromptConfig,
      systemPrompt,
    };
    setSyncToHocuspocus(true);
    cancelRequest.current = new AbortController();
    canScroll.current = true;
    const onStreamMessage = (e: string) => {
      setReportContent(pre => {
        const next = pre + e;
        latestContentRef.current = next;
        return next;
      });
      if (canScroll.current) {
        run();
      }
    };
    try {
      if (isEsgMockModeEnabled() || isMockReportId(numericId)) {
        await streamMockReport({
          reportId: numericId,
          reportInfo: info,
          sections: effectiveSections,
          promptConfig: effectivePromptConfig,
          onMessage: onStreamMessage,
          abortCtrl: cancelRequest.current,
        });
        return;
      }
      await streamFetch({
        url: `${process.env.REACT_APP_API_URL}/esg/frameReport/aiEsgGenerate`,
        data: {
          reportId: numericId,
          promptConfig: effectivePromptConfig,
          systemPrompt,
          outlineSections: effectiveSections,
        },
        onMessage: onStreamMessage,
        abortCtrl: cancelRequest.current,
      });
    } catch (err: any) {
      if (isPermissionOrUnavailableError(err)) {
        Toast('info', I18N.esg.mockFallbackNotice);
        await streamMockReport({
          reportId: numericId,
          reportInfo: info,
          sections: effectiveSections,
          promptConfig: effectivePromptConfig,
          onMessage: onStreamMessage,
          abortCtrl: cancelRequest.current,
        });
      } else {
        const errMsg =
          err?.message?.msg ||
          (typeof err?.message === 'string' ? err.message : '') ||
          I18N.utils.notHavePermission;
        Toast('warn', errMsg);
      }
    } finally {
      setSyncToHocuspocus(false);
    }
  };

  useUnmount(() => {
    cancelRequest.current?.abort();
  });

  useMount(async () => {
    if (id) {
      const numericId = Number(id);
      const mockInfo = getMockReportInfo(numericId);
      let info: ReportDetailsType | undefined = mockInfo || undefined;
      if (!info) {
        const result = await getReportInfo({
          id: numericId,
        });
        info = result.data.data;
      }
      if (!info) {
        return;
      }
      setReportInfo(info);
      setReportName(info.reportName);
      if (!info.reportContent) {
        generateReport(info);
      } else {
        latestContentRef.current = info.reportContent;
        setReportContent(info.reportContent);
      }
    }
  });

  const [connect, setConnect] = useState(false);

  useEffect(() => {
    const newlyCreatedSocket = new HocuspocusProviderWebsocket({
      url: `${process.env.REACT_APP_API_HOCUSPOCUS_WSS}`,
      onDisconnect: () => setConnect(false),
      onConnect: () => setConnect(true),
    });

    setSocket(newlyCreatedSocket);

    return () => {
      newlyCreatedSocket?.destroy();
    };
  }, []);

  const [provider, setProvider] = useState<HocuspocusProvider>();

  useEffect(() => {
    if (!socket || !id) return;

    const p = new HocuspocusProvider({
      websocketProvider: socket,
      name: hocuspocusId(id, currentLang),
    });

    setProvider(p);

    return () => {
      p.detach();
    };
  }, [socket, id, currentLang]);

  if (!provider) {
    return false;
  }

  const editReport = async (reportStr: string) => {
    if (!id) return;
    const numericId = Number(id);
    latestContentRef.current = reportStr;
    setReportContent(reportStr);
    if (isEsgMockModeEnabled() || isMockReportId(numericId)) {
      saveMockReportContent({
        id: numericId,
        reportContent: reportStr,
        fallbackInfo: reportInfo,
      });
      return;
    }
    try {
      await postEditReport(
        {
          id: numericId,
          reportContent: reportStr,
        },
        { silentResponseError: true },
      );
    } catch {
      saveMockReportContent({
        id: numericId,
        reportContent: reportStr,
        fallbackInfo: reportInfo,
      });
    }
  };

  return (
    <FullscreenModal style={{ zIndex: 99 }}>
      <RatingModal
        open={ratingModalOpen}
        esgReportId={Number(id)}
        onCancel={() => setRatingModalOpen(false)}
      />
      <div className={styles.AiGenerateDetail}>
        <div className={styles.header}>
          <div className={styles.title}>
            <div
              className={classNames(styles.back, {
                [styles.notAllow]: syncToHocuspocus,
              })}
              onClick={() => {
                if (syncToHocuspocus) {
                  return;
                }
                handleBack();
              }}
            >
              <IconAlibaba type='icon-a-icon_return' />
            </div>
            <span className={styles.titleText}>{reportName}</span>
            {collabState && collabState.sections.length > 0 && (
              <Tag
                color='cyan'
                className={styles.progressTag}
                onClick={() => {
                  setCollabDrawerTab('sections');
                  setCollabDrawerOpen(true);
                }}
              >
                {I18N.template(I18N.esg.collabProgressText, {
                  val1: collabState.sections.filter(s => s.status === 'locked')
                    .length,
                  val2: collabState.sections.length,
                })}
              </Tag>
            )}
          </div>
          <div className={styles.rightBtns}>
            {!syncToHocuspocus && collabState && currentActor && (
              <div className={styles.collabHeaderGroup}>
                <Avatar.Group max={{ count: 4 }} size={28}>
                  {onlineMembers.map(member => (
                    <Tooltip
                      key={member.id}
                      title={`${member.name} (${getRoleLabel(member.role)})${
                        member.activeHeading ? ` · ${member.activeHeading}` : ''
                      }`}
                    >
                      <Avatar
                        size={28}
                        style={{
                          backgroundColor: member.color,
                          cursor: 'pointer',
                        }}
                        onClick={() => handleFollowMember(member)}
                      >
                        {member.name.slice(0, 1)}
                      </Avatar>
                    </Tooltip>
                  ))}
                </Avatar.Group>
                <Segmented
                  size='small'
                  disabled={isReadOnlyRole}
                  value={
                    isReadOnlyRole
                      ? 'readonly'
                      : collabState.suggestingMode
                      ? 'suggest'
                      : 'edit'
                  }
                  onChange={val => {
                    updateCollabState(prev => ({
                      ...prev,
                      suggestingMode: val === 'suggest',
                    }));
                  }}
                  options={
                    isReadOnlyRole
                      ? [
                          {
                            label: I18N.esg.collabModeReadOnly,
                            value: 'readonly',
                          },
                        ]
                      : [
                          { label: I18N.esg.collabModeEdit, value: 'edit' },
                          {
                            label: I18N.esg.collabModeSuggest,
                            value: 'suggest',
                          },
                        ]
                  }
                />
                <Button
                  className={styles.actionBtn}
                  icon={<UsergroupAddOutlined />}
                  onClick={() => setShareModalOpen(true)}
                >
                  {I18N.esg.collabShareBtn}
                </Button>
                <Badge count={openCollabBadgeCount} size='small'>
                  <Button
                    className={
                      collabDrawerOpen ? styles.ratingBtn : styles.actionBtn
                    }
                    type={collabDrawerOpen ? 'primary' : 'default'}
                    icon={<TeamOutlined />}
                    onClick={() => setCollabDrawerOpen(prev => !prev)}
                  >
                    {I18N.esg.collabBtn}
                  </Button>
                </Badge>
              </div>
            )}
            {!syncToHocuspocus && (
              <Dropdown
                trigger={['click']}
                disabled={translating}
                menu={{
                  items: (
                    [
                      { key: 'zh-CN', label: I18N.esg.translateToZhCn },
                      { key: 'en-US', label: I18N.esg.translateToEnUs },
                      { key: 'zh-TW', label: I18N.esg.translateToZhTw },
                    ] as { key: ReportTranslateLang; label: string }[]
                  ).map(item => ({
                    key: item.key,
                    label: (
                      <div className={styles.dropdownItem}>
                        <span>{item.label}</span>
                        {currentLang === item.key && (
                          <CheckOutlined className={styles.checkIcon} />
                        )}
                      </div>
                    ),
                    onClick: () => handleTranslate(item.key),
                  })),
                }}
              >
                <Button
                  className={styles.actionBtn}
                  icon={<TranslationOutlined />}
                  loading={translating}
                >
                  {`${I18N.esg.translateReportBtn} · ${getLangLabel(
                    currentLang,
                  )}`}
                </Button>
              </Dropdown>
            )}
            <Button
              className={styles.ratingBtn}
              type='primary'
              onClick={() => {
                setRatingModalOpen(!syncToHocuspocus);
              }}
            >
              {I18N.esg.esgRating}
            </Button>
            <Tooltip
              trigger={['hover']}
              title={
                <div className={styles.contact}>
                  <div>{I18N.carbonFootprint3.contactExclusiveCustomers}</div>
                  <img src={qrCodeImg} style={{ width: '140px' }} alt='' />
                </div>
              }
              color={token.Menu?.itemBg}
              arrow={false}
              placement='bottom'
            >
              <div className={styles.tips}>{I18N.esg.contactUs}</div>
            </Tooltip>
            {!syncToHocuspocus && (
              <Spin spinning={downloading}>
                <Dropdown
                  trigger={['click']}
                  menu={{
                    items: [
                      {
                        key: 'word',
                        icon: <FileWordOutlined />,
                        label: I18N.esg.exportWord,
                        onClick: () => downloadReport('word'),
                      },
                      {
                        key: 'word-review',
                        icon: <EditOutlined />,
                        label: I18N.esg.collabExportReviewOpt,
                        onClick: () => exportReviewWord(),
                      },
                      {
                        key: 'pdf',
                        icon: <FilePdfOutlined />,
                        label: I18N.esg.exportPdf,
                        onClick: () => downloadReport('pdf'),
                      },
                    ],
                  }}
                >
                  <Button
                    className={styles.actionBtn}
                    icon={<DownloadOutlined />}
                  >
                    {I18N.esg.exportReportBtn}
                  </Button>
                </Dropdown>
              </Spin>
            )}
          </div>
        </div>
        <div className={styles.bannerSlot}>
          {syncToHocuspocus && (
            <div className={styles.aiGenerating}>
              <img src={aiSvg} alt='' />
              {I18N.esg.inAiGeneration}
            </div>
          )}
          {!syncToHocuspocus && currentActor && isReadOnlyRole && (
            <Alert
              banner
              type='info'
              message={I18N.template(I18N.esg.collabReadOnlyBanner, {
                val1: `${currentActor.name} · ${getRoleLabel(
                  currentActor.role,
                )}`,
              })}
            />
          )}
          {!syncToHocuspocus &&
            currentActor &&
            !isReadOnlyRole &&
            collabState?.suggestingMode && (
              <Alert
                banner
                type='warning'
                message={I18N.esg.collabSuggestBanner}
              />
            )}
        </div>
        <div
          className={classNames(styles.editorSlot, {
            [styles.editorSlotWithDrawer]: collabDrawerOpen,
          })}
        >
          {socket && provider && !!reportContent && (
            <SimpleEditor
              key={`editor-${editorVersion}`}
              connectStatus={connect}
              reportId={Number(id)}
              syncToHocuspocus={syncToHocuspocus}
              provider={provider}
              slug='slug'
              ref={editorRef}
              stopAutoScroll={() => {
                canScroll.current = false;
              }}
              editReport={editReport}
              reportContent={reportContent}
              readOnlyOverride={isReadOnlyRole}
              sectionBadges={sectionBadges}
              onQuickComment={
                currentActor?.role === 'viewer'
                  ? undefined
                  : (text, sectionTitle) => {
                      setDraftQuote({ text, sectionTitle });
                      setCollabDrawerTab('comments');
                      setCollabDrawerOpen(true);
                    }
              }
              onQuickSuggest={
                currentActor?.role === 'viewer'
                  ? undefined
                  : (text, sectionTitle) => {
                      setDraftQuote({ text, sectionTitle });
                      setCollabDrawerTab('revisions');
                      setCollabDrawerOpen(true);
                    }
              }
            />
          )}
        </div>
        {collabState && currentActor && (
          <>
            <CollaborationDrawer
              open={collabDrawerOpen}
              activeTab={collabDrawerTab}
              state={collabState}
              currentActor={currentActor}
              draftQuote={draftQuote}
              onClearDraftQuote={() => setDraftQuote(null)}
              onChangeTab={setCollabDrawerTab}
              onClose={() => setCollabDrawerOpen(false)}
              onSwitchActor={memberId =>
                updateCollabState(prev => ({
                  ...prev,
                  currentActorId: memberId,
                }))
              }
              onLocateSection={handleLocateSection}
              onUpdateSection={handleUpdateSection}
              onRemindOwner={handleRemindOwner}
              onSimulateAiLock={handleSimulateAiLock}
              onSyncPreResearch={handleSyncPreResearch}
              onCreateComment={(comment: ReportCommentThread) =>
                updateCollabState(prev => ({
                  ...prev,
                  comments: [comment, ...prev.comments],
                }))
              }
              onReplyComment={(commentId, content) =>
                updateCollabState(prev => ({
                  ...prev,
                  comments: prev.comments.map(c =>
                    c.id === commentId
                      ? {
                          ...c,
                          replies: [
                            ...c.replies,
                            {
                              id: `rep-${uuid().slice(0, 6)}`,
                              authorId: currentActor.id,
                              authorName: currentActor.name,
                              content,
                              createdAt: dayjs().format('MM-DD HH:mm'),
                            },
                          ],
                        }
                      : c,
                  ),
                }))
              }
              onToggleResolveComment={commentId =>
                updateCollabState(prev => ({
                  ...prev,
                  comments: prev.comments.map(c =>
                    c.id === commentId ? { ...c, resolved: !c.resolved } : c,
                  ),
                }))
              }
              onCreateSuggestion={(suggestion: TrackChangeSuggestion) =>
                updateCollabState(prev => ({
                  ...prev,
                  suggestions: [suggestion, ...prev.suggestions],
                }))
              }
              onResolveSuggestion={handleResolveSuggestion}
              onSaveSnapshot={label => {
                pushSnapshot(
                  label,
                  'manual',
                  I18N.template(I18N.esg.collabCurrentActorTip, {
                    val1: currentActor.name,
                    val2: getRoleLabel(currentActor.role),
                  }),
                );
                Toast(
                  'success',
                  I18N.template(I18N.esg.collabVersionSavedTip, {
                    val1: label,
                  }),
                );
              }}
              onOpenDiff={snapshot => setDiffSnapshot(snapshot)}
              onRestoreAll={handleRestoreAll}
            />
            <MemberShareModal
              open={shareModalOpen}
              reportId={Number(id)}
              roomName={roomName}
              members={collabState.members}
              canManage={currentActor.role === 'admin'}
              onClose={() => setShareModalOpen(false)}
              onAddMember={member =>
                updateCollabState(prev => ({
                  ...prev,
                  members: [...prev.members, member],
                }))
              }
              onChangeRole={(memberId: string, role: CollaboratorRole) =>
                updateCollabState(prev => ({
                  ...prev,
                  members: prev.members.map(m =>
                    m.id === memberId ? { ...m, role } : m,
                  ),
                }))
              }
              onRemoveMember={memberId =>
                updateCollabState(prev => ({
                  ...prev,
                  members: prev.members.filter(m => m.id !== memberId),
                }))
              }
              onSyncPreResearch={handleSyncPreResearch}
            />
            <VersionDiffModal
              open={Boolean(diffSnapshot)}
              snapshot={diffSnapshot}
              currentMarkdown={
                latestContentRef.current ||
                reportContent ||
                reportInfo?.reportContent ||
                ''
              }
              canRestore={currentActor.role === 'admin'}
              onClose={() => setDiffSnapshot(null)}
              onRestoreAll={handleRestoreAll}
              onRestoreSection={handleRestoreSection}
            />
          </>
        )}
      </div>
    </FullscreenModal>
  );
};

export default AiGenerateDetail;
