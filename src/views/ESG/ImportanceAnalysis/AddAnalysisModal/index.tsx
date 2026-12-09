import AiIconImg from '@assets/svg/ai_green.svg';
import AiSvg from '@src/assets/icon/esg/ai.svg';
import upArrowSvg from '@src/assets/icon/esg/upArrow.svg';
import I18N from '@src/lang/I18N';
import { Button, Input, Modal, Radio, Select } from 'antd';
import dayjs from 'dayjs';
import { FC, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router-dom';

import { RouteMaps } from '@/router/route-paths';
import { RootState } from '@/store';
import { getYear, Toast } from '@/utils';

import styles from './index.module.less';
import { checkCompanyTopics } from './service';
import { createPhase1ProjectFromModal } from '../phase1/mockService';
import {
  EvaluationModeType,
  ListingMarketType,
  NonSurveyInitStrategy,
} from '../phase1/types';
import { getLocalPreResearchList } from '../../PreResearch/mockService';
import { resolveEsgRoute } from '../../routeUtils';

type AddAnalysisModalProps = {
  open: boolean;
  onCancel: () => void;
};

const AddAnalysisModal: FC<AddAnalysisModalProps> = ({ open, onCancel }) => {
  const [companyName, setCompanyName] = useState('');

  const [year, setYear] = useState(Number(dayjs().format('YYYY')));

  const [query, setQuery] = useState('');

  const [listingMarket, setListingMarket] =
    useState<ListingMarketType>('a_share');

  const [evaluationMode, setEvaluationMode] =
    useState<EvaluationModeType>('questionnaire');

  const [nonSurveyStrategy, setNonSurveyStrategy] =
    useState<NonSurveyInitStrategy>('history_matrix');

  const [preResearchId, setPreResearchId] = useState<string | undefined>();

  const [loading, setLoading] = useState(false);

  const { userInfo } = useSelector<RootState, RootState['companyUserInfo']>(
    state => state.companyUserInfo,
  );

  const userCompanyName = userInfo?.companyName || '';

  const history = useHistory();
  const location = useLocation();

  const preResearchOptions = useMemo(
    () =>
      getLocalPreResearchList().map(item => ({
        value: item.id,
        label: item.projectName,
        companyName: item.companyName,
      })),
    [open],
  );

  const submit = async () => {
    try {
      setLoading(true);
      if (!companyName.trim()) {
        Toast('warn', I18N.esg.pleaseEnterTheCompany);
        return;
      }

      if (evaluationMode === 'non_questionnaire') {
        const matchedPre = preResearchOptions.find(
          item => item.value === preResearchId,
        );
        const created = createPhase1ProjectFromModal({
          companyName: companyName.trim(),
          year,
          description: query.trim(),
          listingMarket,
          evaluationMode,
          nonSurveyStrategy,
          scoreScale: 5,
          preResearchId,
          preResearchName: matchedPre?.label,
        });
        onCancel();
        history.push(
          resolveEsgRoute(
            RouteMaps.ESGImportanceAnalysisWorkbench.replace(':id', created.id),
            location.pathname,
          ),
        );
        return;
      }

      const { data } = await checkCompanyTopics();

      if (!data.data) {
        Toast('warn', I18N.esg.thisOrganizationIsCurrentlyUnavailable);
        return;
      }
      history.push(
        resolveEsgRoute(
          `${
            RouteMaps.ESGImportanceAnalysisAdd
          }?companyName=${encodeURIComponent(
            companyName.trim(),
          )}&year=${year}&query=${encodeURIComponent(
            query,
          )}&listingMarket=${listingMarket}`,
          location.pathname,
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && userCompanyName) {
      setCompanyName(userCompanyName);
    }
  }, [open, userCompanyName]);

  return (
    <Modal
      width={720}
      open={open}
      title={
        <>
          <span className={styles.modalTitleText}>
            {I18N.carbonFootprint3.apply}
          </span>
          <img className={styles.aiIcon} alt='' src={AiIconImg} />
          <span className={styles.modalTitleText}>
            {I18N.esg.quicklyCreateDuplicates}
          </span>
        </>
      }
      footer={null}
      onCancel={onCancel}
      onClose={onCancel}
    >
      <div className={styles.content}>
        <div className={styles.basicInfo}>
          <img className={styles.aiSvg} alt='' src={AiSvg} />
          <span>{I18N.esg.for}</span>
          <div className={styles.infoWrapper}>
            <Input
              className={styles.companyNameInput}
              value={companyName}
              variant='borderless'
              placeholder={I18N.cbam.corporateName}
              maxLength={20}
              onChange={e => setCompanyName(e.target.value)}
            />
          </div>
          <span>{I18N.esg.generateACopy}</span>
          <div className={styles.infoWrapper}>
            <Select
              value={year}
              variant='borderless'
              popupMatchSelectWidth={false}
              suffixIcon={null}
              options={getYear().map(yearVal => ({
                value: yearVal,
                label: yearVal.toString(),
              }))}
              onChange={setYear}
            />
          </div>
          <span>{I18N.esg.esgIsImportant}</span>
        </div>
        <div className={styles.configGrid}>
          <div className={styles.configItem}>
            <span className={styles.configLabel}>
              {I18N.esg.phase1ListingMarketLabel}
            </span>
            <Select
              size='small'
              value={listingMarket}
              style={{ width: 200 }}
              options={[
                { value: 'a_share', label: I18N.esg.phase1MarketAShare },
                { value: 'hkex', label: I18N.esg.phase1MarketHkex },
                { value: 'a_plus_h', label: I18N.esg.phase1MarketAPlusH },
                { value: 'non_listed', label: I18N.esg.phase1MarketNonListed },
              ]}
              onChange={setListingMarket}
            />
          </div>
          <div className={styles.configItem}>
            <span className={styles.configLabel}>
              {I18N.esg.phase1EvalModeLabel}
            </span>
            <Radio.Group
              size='small'
              value={evaluationMode}
              onChange={e => setEvaluationMode(e.target.value)}
            >
              <Radio value='questionnaire'>{I18N.esg.phase1ModeSurvey}</Radio>
              <Radio value='non_questionnaire'>
                {I18N.esg.phase1ModeNonSurvey}
              </Radio>
            </Radio.Group>
          </div>
          {evaluationMode === 'non_questionnaire' && (
            <div className={styles.configItem}>
              <span className={styles.configLabel}>
                {I18N.esg.phase1NonSurveyInitLabel}
              </span>
              <Radio.Group
                size='small'
                value={nonSurveyStrategy}
                onChange={e => setNonSurveyStrategy(e.target.value)}
              >
                <Radio value='history_matrix'>
                  {I18N.esg.phase1StrategyHistory}
                </Radio>
                <Radio value='fresh_multi_source'>
                  {I18N.esg.phase1StrategyFresh}
                </Radio>
              </Radio.Group>
            </div>
          )}
          {preResearchOptions.length > 0 && (
            <div className={styles.configItem}>
              <span className={styles.configLabel}>
                {I18N.esg.phase1PreResearchLinkLabel}
              </span>
              <Select
                size='small'
                allowClear
                value={preResearchId}
                placeholder={I18N.esg.phase1PreResearchLinkPlaceholder}
                style={{ width: 240 }}
                options={preResearchOptions}
                onChange={val => {
                  setPreResearchId(val);
                  const matched = preResearchOptions.find(
                    item => item.value === val,
                  );
                  if (matched?.companyName) {
                    setCompanyName(matched.companyName);
                  }
                }}
              />
            </div>
          )}
        </div>
        <Input.TextArea
          className={styles.descInput}
          variant='borderless'
          value={query}
          placeholder={I18N.esg.pleaseInputAnalysis}
          maxLength={200}
          onChange={e => setQuery(e.target.value)}
        />
        <div className={styles.contentFooter}>
          <Button
            className={styles.submitButton}
            type='primary'
            loading={loading}
            icon={<img alt='' src={upArrowSvg} />}
            onClick={submit}
          />
        </div>
      </div>
    </Modal>
  );
};

export default AddAnalysisModal;
