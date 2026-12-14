import {
  CheckCircleOutlined,
  DeleteOutlined,
  PlusOutlined,
  ReloadOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { LocaleContext } from '@src/components/LocaleProvider';
import I18N, { serviceLangMap } from '@src/lang/I18N';
import {
  AutoComplete,
  Button,
  Checkbox,
  Select,
  Tag,
  Upload,
  message as antdMessage,
} from 'antd';
import classNames from 'classnames';
import dayjs from 'dayjs';
import { useContext, useMemo, useRef, useState } from 'react';

import { fetchCandidates } from '../../../enterpriseData/service';
import type { Company } from '../../../enterpriseData/types';
import type { AgentFormRequestSubmitPayload } from '../../../service';
import { buildEsgBenchmarkSetupFormPayload } from '../../data';
import { esgBenchmarkError, recommendEsgBenchmarkPeers } from '../../service';
import type {
  EsgBenchmarkRecommendedPeer,
  EsgBenchmarkSelfAttachment,
  EsgBenchmarkSetupCardData,
} from '../../types';
import styles from './index.module.less';

const ACCEPT_REPORT_FILES = '.pdf,.doc,.docx';

type EsgBenchmarkSetupCardProps = {
  data: EsgBenchmarkSetupCardData;
  disabled?: boolean;
  readonly?: boolean;
  onSubmit?: (payload: AgentFormRequestSubmitPayload) => void;
};

const getYearOptions = (period: string, availableYears?: string[]) => {
  const currentYear = dayjs().year();
  const defaults = [
    String(currentYear),
    String(currentYear - 1),
    String(currentYear - 2),
    String(currentYear - 3),
  ];
  return Array.from(new Set([period, ...(availableYears || []), ...defaults]))
    .filter(Boolean)
    .sort((a, b) => Number(b) - Number(a));
};

export const EsgBenchmarkSetupCard = ({
  data,
  disabled = false,
  readonly = false,
  onSubmit,
}: EsgBenchmarkSetupCardProps) => {
  const { locale } = useContext(LocaleContext);
  const [period, setPeriod] = useState(data.period);
  const [peers, setPeers] = useState<EsgBenchmarkRecommendedPeer[]>(
    data.recommendedPeers,
  );
  const [selfFiles, setSelfFiles] = useState<EsgBenchmarkSelfAttachment[]>(
    data.selfFiles || [],
  );
  const [peerSearch, setPeerSearch] = useState('');
  const [searchCandidates, setSearchCandidates] = useState<Company[]>([]);
  const [refreshingPeers, setRefreshingPeers] = useState(false);
  const [submittedLocally, setSubmittedLocally] = useState(false);
  const searchAbortRef = useRef<AbortController>();
  const searchTimerRef = useRef<number>();

  const isSubmitted = data.status === 'submitted' || submittedLocally;
  const locked = readonly || disabled || isSubmitted;
  const selectedPeers = useMemo(
    () => peers.filter(peer => peer.selected),
    [peers],
  );
  const yearOptions = useMemo(
    () => getYearOptions(period, data.availableYears),
    [period, data.availableYears],
  );

  const togglePeer = (peerId: string) => {
    if (locked) return;
    setPeers(prev => {
      const target = prev.find(item => item.peerId === peerId);
      if (!target) return prev;
      if (
        !target.selected &&
        prev.filter(item => item.selected).length >= data.maxPeerCount
      ) {
        antdMessage.warning(
          I18N.template(I18N.carbonAgent.esgBenchmarkPeerLimitReached, {
            max: data.maxPeerCount,
          }),
        );
        return prev;
      }
      return prev.map(item =>
        item.peerId === peerId ? { ...item, selected: !item.selected } : item,
      );
    });
  };

  const removePeer = (peerId: string) => {
    if (locked) return;
    setPeers(prev => prev.filter(item => item.peerId !== peerId));
  };

  const appendPeer = (name: string, company?: Company) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const duplicated = peers.some(
      item =>
        item.name.trim().toLowerCase() === trimmed.toLowerCase() ||
        (company?.companyId && item.companyId === company.companyId),
    );
    if (duplicated) {
      setPeerSearch('');
      return;
    }
    const canSelect = selectedPeers.length < data.maxPeerCount;
    if (!canSelect) {
      antdMessage.warning(
        I18N.template(I18N.carbonAgent.esgBenchmarkPeerLimitReached, {
          max: data.maxPeerCount,
        }),
      );
    }
    const nextPeer: EsgBenchmarkRecommendedPeer = {
      peerId: company?.companyId || `custom-${Date.now()}`,
      companyId: company?.companyId,
      name: company?.name || trimmed,
      tag:
        company?.industryCategory || I18N.esg.preResearchDefaultPeerTagFallback,
      listingMarket: company?.securities?.[0]?.marketCode || undefined,
      selected: canSelect,
    };
    setPeers(prev => [...prev, nextPeer]);
    setPeerSearch('');
    setSearchCandidates([]);
  };

  const handleSearchChange = (value: string) => {
    setPeerSearch(value);
    window.clearTimeout(searchTimerRef.current);
    searchAbortRef.current?.abort();
    const keyword = value.trim();
    if (keyword.length < 2) {
      setSearchCandidates([]);
      return;
    }
    searchTimerRef.current = window.setTimeout(async () => {
      const controller = new AbortController();
      searchAbortRef.current = controller;
      try {
        const page = await fetchCandidates(keyword, 1, controller.signal);
        if (!controller.signal.aborted) {
          setSearchCandidates(page.records.slice(0, 6));
        }
      } catch {
        // 企业库检索失败时仍允许用户手输标杆名称添加。
      }
    }, 280);
  };

  const handleRefreshRecommendations = async () => {
    if (locked || refreshingPeers) return;
    setRefreshingPeers(true);
    try {
      const recommended = await recommendEsgBenchmarkPeers({
        companyId: data.company.companyId,
        companyName: data.company.name,
        period,
        industry: data.company.industry,
        excludePeerNames: peers.map(peer => peer.name),
      });
      if (recommended.length) {
        setPeers(
          recommended.map((item, idx) => ({
            ...item,
            selected: idx < data.maxPeerCount && item.selected !== false,
          })),
        );
      }
    } catch (reason) {
      antdMessage.error(
        esgBenchmarkError(reason, I18N.carbonAgent.esgBenchmarkRecommendFailed),
      );
    } finally {
      setRefreshingPeers(false);
    }
  };

  const handleConfirm = () => {
    if (locked || !onSubmit) return;
    if (selectedPeers.length === 0) {
      antdMessage.warning(I18N.carbonAgent.esgBenchmarkPeerMinRequired);
      return;
    }
    const lang = serviceLangMap[locale] || 'zh';
    const message = I18N.template(I18N.carbonAgent.esgBenchmarkConfirmMessage, {
      company: data.company.name,
      peers: selectedPeers.map(peer => peer.name).join('、'),
      period,
    });
    setSubmittedLocally(true);
    onSubmit(
      buildEsgBenchmarkSetupFormPayload({
        draftId: data.draftId,
        companyId: data.company.companyId,
        companyName: data.company.name,
        period,
        peers: selectedPeers,
        selfFiles,
        message,
        lang,
      }),
    );
  };

  return (
    <section className={styles.card} data-esg-benchmark-draft={data.draftId}>
      <div className={styles.header}>
        <h3 className={styles.title}>
          {I18N.carbonAgent.esgBenchmarkSetupTitle}
        </h3>
        {isSubmitted ? (
          <Tag color='success' icon={<CheckCircleOutlined />}>
            {I18N.carbonAgent.esgBenchmarkSubmittedTag}
          </Tag>
        ) : null}
      </div>

      <div className={styles.metaRow}>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>
            {I18N.carbonAgent.esgBenchmarkTargetCompany}
          </span>
          <div className={styles.companyBox}>
            <span>{data.company.name}</span>
            {data.company.industry ? (
              <Tag color='default'>{data.company.industry}</Tag>
            ) : null}
            {data.company.listingType ? (
              <Tag color='cyan'>{data.company.listingType}</Tag>
            ) : null}
          </div>
        </div>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>
            {I18N.carbonAgent.esgBenchmarkReportYear}
          </span>
          <Select
            disabled={locked}
            value={period}
            options={yearOptions.map(year => ({ label: year, value: year }))}
            onChange={setPeriod}
          />
        </div>
      </div>

      <div className={styles.selfReportRow}>
        <div className={styles.selfReportText}>
          {data.company.selfReportMatched?.fileName
            ? I18N.template(I18N.carbonAgent.esgBenchmarkSelfReportMatched, {
                fileName: data.company.selfReportMatched.fileName,
              })
            : I18N.carbonAgent.esgBenchmarkSelfReportMissing}
        </div>
        {!locked ? (
          <Upload
            name='file'
            multiple
            showUploadList={false}
            accept={ACCEPT_REPORT_FILES}
            action={`${
              process.env.REACT_APP_API_URL || ''
            }/file/file/uploadImg`}
            beforeUpload={file => {
              if (!process.env.REACT_APP_API_URL) {
                setSelfFiles(prev => [
                  ...prev,
                  {
                    fileId: `local-${Date.now()}-${file.name}`,
                    name: file.name,
                    size: file.size,
                  },
                ]);
                return false;
              }
              return true;
            }}
            onChange={({ file }) => {
              if (file.status === 'done') {
                const url = (file.response as { data?: string })?.data;
                setSelfFiles(prev => [
                  ...prev,
                  {
                    fileId: String(file.uid),
                    name: file.name,
                    url,
                    size: file.size,
                  },
                ]);
              }
            }}
          >
            <Button size='small' icon={<UploadOutlined />}>
              {I18N.carbonAgent.esgBenchmarkUploadSelfReport}
            </Button>
          </Upload>
        ) : null}
      </div>

      {selfFiles.length > 0 ? (
        <div className={styles.fileTags}>
          {selfFiles.map(file => (
            <Tag
              key={file.fileId || file.name}
              closable={!locked}
              color='geekblue'
              onClose={() =>
                setSelfFiles(prev =>
                  prev.filter(
                    item =>
                      (item.fileId || item.name) !== (file.fileId || file.name),
                  ),
                )
              }
            >
              {file.name}
            </Tag>
          ))}
        </div>
      ) : null}

      <div className={styles.sectionHeader}>
        <span className={styles.sectionTitle}>
          {I18N.template(I18N.carbonAgent.esgBenchmarkRecommendedPeers, {
            selected: selectedPeers.length,
            max: data.maxPeerCount,
          })}
        </span>
        {!locked ? (
          <Button
            type='link'
            size='small'
            icon={<ReloadOutlined />}
            loading={refreshingPeers}
            onClick={handleRefreshRecommendations}
          >
            {I18N.carbonAgent.esgBenchmarkRefreshPeers}
          </Button>
        ) : null}
      </div>

      <div className={styles.peerList}>
        {peers.map(peer => (
          <div
            key={peer.peerId}
            className={classNames(styles.peerItem, {
              [styles.peerItemSelected]: peer.selected,
            })}
          >
            <div className={styles.peerMain}>
              <Checkbox
                checked={peer.selected}
                disabled={locked}
                onChange={() => togglePeer(peer.peerId)}
              />
              <div className={styles.peerContent}>
                <div className={styles.peerNameRow}>
                  <span className={styles.peerName}>{peer.name}</span>
                  {peer.tag ? <Tag color='cyan'>{peer.tag}</Tag> : null}
                  {peer.ratingSummary ? <Tag>{peer.ratingSummary}</Tag> : null}
                </div>
                {peer.recommendReason ? (
                  <div className={styles.peerReason}>
                    {peer.recommendReason}
                  </div>
                ) : null}
                {peer.reportFileName ? (
                  <div className={styles.peerReport}>{peer.reportFileName}</div>
                ) : null}
              </div>
            </div>
            {!locked ? (
              <Button
                type='text'
                size='small'
                danger
                icon={<DeleteOutlined />}
                aria-label={peer.name}
                onClick={() => removePeer(peer.peerId)}
              />
            ) : null}
          </div>
        ))}
      </div>

      {!locked ? (
        <div className={styles.addPeerBar}>
          <AutoComplete
            className={styles.addPeerInput}
            value={peerSearch}
            placeholder={I18N.carbonAgent.esgBenchmarkSearchPeerPlaceholder}
            options={searchCandidates.map(company => ({
              value: company.name,
              label: company.industryCategory
                ? `${company.name} · ${company.industryCategory}`
                : company.name,
            }))}
            onChange={handleSearchChange}
            onSelect={value => {
              const matched = searchCandidates.find(
                company => company.name === value,
              );
              appendPeer(value, matched);
            }}
          />
          <Button
            icon={<PlusOutlined />}
            disabled={!peerSearch.trim()}
            onClick={() => appendPeer(peerSearch)}
          >
            {I18N.carbonAgent.esgBenchmarkAddPeer}
          </Button>
        </div>
      ) : null}

      {!isSubmitted && !readonly ? (
        <div className={styles.footer}>
          <Button
            type='primary'
            disabled={locked || selectedPeers.length === 0}
            onClick={handleConfirm}
          >
            {I18N.carbonAgent.esgBenchmarkStartAnalyze}
          </Button>
        </div>
      ) : null}
    </section>
  );
};

export default EsgBenchmarkSetupCard;
