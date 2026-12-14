import { CheckCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import { LocaleContext } from '@src/components/LocaleProvider';
import I18N, { serviceLangMap } from '@src/lang/I18N';
import { Button, Select, Tag, message as antdMessage } from 'antd';
import dayjs from 'dayjs';
import { useContext, useEffect, useMemo, useState } from 'react';

import type { AgentFormRequestSubmitPayload } from '../../../service';
import { buildEsgBenchmarkSetupFormPayload } from '../../data';
import { esgBenchmarkError, recommendEsgBenchmarkPeers } from '../../service';
import type {
  EsgBenchmarkRecommendedPeer,
  EsgBenchmarkSetupCardData,
} from '../../types';
import styles from './index.module.less';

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
  const [refreshingPeers, setRefreshingPeers] = useState(false);
  const [submittedLocally, setSubmittedLocally] = useState(false);

  useEffect(() => {
    setPeriod(data.period);
    setPeers(data.recommendedPeers);
    if (data.status === 'submitted') {
      setSubmittedLocally(true);
    }
  }, [data.draftId, data.period, data.recommendedPeers, data.status]);

  const isSubmitted = data.status === 'submitted' || submittedLocally;
  const locked = readonly || disabled || isSubmitted;
  const yearOptions = useMemo(
    () => getYearOptions(period, data.availableYears),
    [period, data.availableYears],
  );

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
          recommended.slice(0, data.maxPeerCount).map(item => ({
            ...item,
            selected: true,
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
    if (peers.length === 0) {
      antdMessage.warning(I18N.carbonAgent.esgBenchmarkPeerMinRequired);
      return;
    }
    const lang = serviceLangMap[locale] || 'zh';
    const message = I18N.template(I18N.carbonAgent.esgBenchmarkConfirmMessage, {
      company: data.company.name,
      peers: peers.map(peer => peer.name).join('、'),
      period,
    });
    setSubmittedLocally(true);
    onSubmit(
      buildEsgBenchmarkSetupFormPayload({
        draftId: data.draftId,
        companyId: data.company.companyId,
        companyName: data.company.name,
        period,
        peers,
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
      </div>

      <div className={styles.sectionHeader}>
        <span className={styles.sectionTitle}>
          {I18N.template(I18N.carbonAgent.esgBenchmarkRecommendedPeers, {
            count: peers.length,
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
          <div key={peer.peerId} className={styles.peerItem}>
            <div className={styles.peerContent}>
              <div className={styles.peerNameRow}>
                <span className={styles.peerName}>{peer.name}</span>
                {peer.tag ? <Tag color='cyan'>{peer.tag}</Tag> : null}
                {peer.ratingSummary ? <Tag>{peer.ratingSummary}</Tag> : null}
              </div>
              {peer.recommendReason ? (
                <div className={styles.peerReason}>{peer.recommendReason}</div>
              ) : null}
              {peer.reportFileName ? (
                <div className={styles.peerReport}>{peer.reportFileName}</div>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      {!locked ? (
        <div className={styles.chatHint}>
          {I18N.carbonAgent.esgBenchmarkChatEditHint}
        </div>
      ) : null}

      {!isSubmitted && !readonly ? (
        <div className={styles.footer}>
          <Button
            type='primary'
            disabled={locked || peers.length === 0}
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
