import I18N from '@src/lang/I18N';
import { Form, Input, Modal, Radio, Select } from 'antd';
import dayjs from 'dayjs';
import { FC, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router-dom';

import { RouteMaps } from '@/router/route-paths';
import { RootState } from '@/store';
import { getYear, Toast } from '@/utils';

import styles from './index.module.less';
import {
  createPhase1ProjectFromModal,
  saveLocalPhase1Project,
} from '../phase1/mockService';
import { buildAutoProcessStatement } from '../phase1/rules';
import {
  EvaluationModeType,
  ListingMarketType,
  NonSurveyInitStrategy,
  Phase1AnalysisProject,
} from '../phase1/types';
import { getLocalPreResearchList } from '../../PreResearch/mockService';
import { resolveEsgRoute } from '../../routeUtils';

type AddAnalysisModalProps = {
  open: boolean;
  editingProject?: Phase1AnalysisProject | null;
  onCancel: () => void;
  onSaved?: () => void;
};

interface CreateFormValues {
  name: string;
  companyName: string;
  year: number;
  listingMarket: ListingMarketType;
  evaluationMode: EvaluationModeType;
  nonSurveyStrategy: NonSurveyInitStrategy;
  preResearchId?: string;
  description?: string;
}

const buildDefaultAnalysisName = (companyName: string, year?: number) => {
  const trimmed = companyName.trim();
  if (!trimmed) return '';
  return `${trimmed} ${year || dayjs().year()} ${
    I18N.esg.phase1AnalysisNameSuffix
  }`;
};

const AddAnalysisModal: FC<AddAnalysisModalProps> = ({
  open,
  editingProject,
  onCancel,
  onSaved,
}) => {
  const [form] = Form.useForm<CreateFormValues>();
  const [loading, setLoading] = useState(false);
  const [nameEdited, setNameEdited] = useState(false);
  const isEdit = Boolean(editingProject);

  const evaluationMode = Form.useWatch('evaluationMode', form);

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

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setNameEdited(true);
      form.setFieldsValue({
        name: editingProject.name,
        companyName: editingProject.companyName,
        year: editingProject.year,
        listingMarket: editingProject.listingMarket,
        evaluationMode: editingProject.evaluationMode,
        nonSurveyStrategy: editingProject.nonSurveyStrategy,
        preResearchId: editingProject.preResearchId,
        description: editingProject.description || '',
      });
    } else {
      const defaultYear = Number(dayjs().format('YYYY'));
      setNameEdited(false);
      form.setFieldsValue({
        name: buildDefaultAnalysisName(userCompanyName, defaultYear),
        companyName: userCompanyName,
        year: defaultYear,
        listingMarket: 'a_share',
        evaluationMode: 'questionnaire',
        nonSurveyStrategy: 'history_matrix',
        preResearchId: undefined,
        description: '',
      });
    }
  }, [open, editingProject, userCompanyName, form]);

  const handleSubmit = async () => {
    const values = await form.validateFields();
    try {
      setLoading(true);
      const matchedPre = preResearchOptions.find(
        item => item.value === values.preResearchId,
      );
      if (editingProject) {
        const updated: Phase1AnalysisProject = {
          ...editingProject,
          name: values.name.trim(),
          companyName: values.companyName.trim(),
          year: values.year,
          listingMarket: values.listingMarket,
          nonSurveyStrategy:
            values.nonSurveyStrategy || editingProject.nonSurveyStrategy,
          preResearchId: values.preResearchId,
          preResearchName: matchedPre?.label,
          description: values.description?.trim(),
        };
        updated.processStatement = buildAutoProcessStatement(updated);
        saveLocalPhase1Project(updated);
        Toast('success', I18N.carbonFootprint.modifiedSuccessfully);
        onSaved?.();
        onCancel();
        return;
      }
      const created = createPhase1ProjectFromModal({
        name: values.name.trim(),
        companyName: values.companyName.trim(),
        year: values.year,
        description: values.description?.trim(),
        listingMarket: values.listingMarket,
        evaluationMode: values.evaluationMode,
        nonSurveyStrategy: values.nonSurveyStrategy || 'history_matrix',
        scoreScale: 5,
        preResearchId: values.preResearchId,
        preResearchName: matchedPre?.label,
      });
      onSaved?.();
      onCancel();
      history.push(
        resolveEsgRoute(
          RouteMaps.ESGImportanceAnalysisWorkbench.replace(':id', created.id),
          location.pathname,
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      width={560}
      open={open}
      title={isEdit ? I18N.esg.phase1EditAnalysisTitle : I18N.esg.newAnalysis}
      confirmLoading={loading}
      onOk={handleSubmit}
      onCancel={onCancel}
    >
      <Form
        form={form}
        layout='vertical'
        className={styles.form}
        initialValues={{
          year: Number(dayjs().format('YYYY')),
          listingMarket: 'a_share',
          evaluationMode: 'questionnaire',
          nonSurveyStrategy: 'history_matrix',
        }}
      >
        <div className={styles.twoCol}>
          <Form.Item
            name='companyName'
            label={I18N.cbam.corporateName}
            rules={[
              { required: true, message: I18N.esg.pleaseEnterTheCompany },
            ]}
          >
            <Input
              placeholder={I18N.esg.pleaseEnterTheCompany}
              maxLength={50}
              onChange={e => {
                if (!nameEdited) {
                  form.setFieldValue(
                    'name',
                    buildDefaultAnalysisName(
                      e.target.value,
                      form.getFieldValue('year'),
                    ),
                  );
                }
              }}
            />
          </Form.Item>
          <Form.Item
            name='year'
            label={I18N.questionnaire.collectYear}
            rules={[{ required: true }]}
          >
            <Select
              options={getYear().map(yearVal => ({
                value: yearVal,
                label: yearVal.toString(),
              }))}
              onChange={yearVal => {
                if (!nameEdited) {
                  form.setFieldValue(
                    'name',
                    buildDefaultAnalysisName(
                      form.getFieldValue('companyName') || '',
                      yearVal,
                    ),
                  );
                }
              }}
            />
          </Form.Item>
        </div>

        <Form.Item
          name='name'
          label={I18N.esg.analysisName}
          rules={[
            {
              required: true,
              message: I18N.esg.phase1AnalysisNamePlaceholder,
            },
          ]}
        >
          <Input
            placeholder={I18N.esg.phase1AnalysisNamePlaceholder}
            maxLength={100}
            onChange={() => setNameEdited(true)}
          />
        </Form.Item>

        <Form.Item
          name='listingMarket'
          label={I18N.esg.phase1ListingMarketLabel}
          rules={[{ required: true }]}
        >
          <Select
            options={[
              { value: 'a_share', label: I18N.esg.phase1MarketAShare },
              { value: 'hkex', label: I18N.esg.phase1MarketHkex },
              { value: 'a_plus_h', label: I18N.esg.phase1MarketAPlusH },
              { value: 'us_stock', label: I18N.esg.phase1MarketUs },
              { value: 'eu_market', label: I18N.esg.phase1MarketEu },
              { value: 'non_listed', label: I18N.esg.phase1MarketNonListed },
            ]}
          />
        </Form.Item>

        <Form.Item
          name='evaluationMode'
          label={I18N.esg.phase1EvalModeLabel}
          rules={[{ required: true }]}
        >
          <Radio.Group disabled={isEdit}>
            <Radio value='questionnaire'>{I18N.esg.phase1ModeSurvey}</Radio>
            <Radio value='non_questionnaire'>
              {I18N.esg.phase1ModeNonSurvey}
            </Radio>
          </Radio.Group>
        </Form.Item>

        {evaluationMode === 'non_questionnaire' && (
          <Form.Item
            name='nonSurveyStrategy'
            label={I18N.esg.phase1NonSurveyInitLabel}
          >
            <Radio.Group>
              <Radio value='history_matrix'>
                {I18N.esg.phase1StrategyHistory}
              </Radio>
              <Radio value='fresh_multi_source'>
                {I18N.esg.phase1StrategyFresh}
              </Radio>
            </Radio.Group>
          </Form.Item>
        )}

        {preResearchOptions.length > 0 && (
          <Form.Item
            name='preResearchId'
            label={I18N.esg.phase1PreResearchLinkLabel}
          >
            <Select
              allowClear
              placeholder={I18N.esg.phase1PreResearchLinkPlaceholder}
              options={preResearchOptions}
              onChange={val => {
                const matched = preResearchOptions.find(
                  item => item.value === val,
                );
                if (matched?.companyName) {
                  form.setFieldValue('companyName', matched.companyName);
                  if (!nameEdited) {
                    form.setFieldValue(
                      'name',
                      buildDefaultAnalysisName(
                        matched.companyName,
                        form.getFieldValue('year'),
                      ),
                    );
                  }
                }
              }}
            />
          </Form.Item>
        )}

        <Form.Item
          name='description'
          label={I18N.esg.phase1AnalysisDescLabel}
          className={styles.lastItem}
        >
          <Input.TextArea
            rows={3}
            placeholder={I18N.esg.pleaseInputAnalysis}
            maxLength={200}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default AddAnalysisModal;
