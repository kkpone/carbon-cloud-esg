import I18N from '@src/lang/I18N';
import { Cascader, Form, Input, Modal, Select } from 'antd';
import dayjs from 'dayjs';
import { FC, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { getYear, Toast } from '@/utils';

import styles from './index.module.less';
import {
  createPhase1ProjectFromModal,
  saveLocalPhase1Project,
} from '../phase1/mockService';
import { buildAutoProcessStatement } from '../phase1/rules';
import {
  getDefaultSubSector,
  getSasbIndustryCascaderOptions,
} from '../phase1/topicCatalog';
import { ListingMarketType, Phase1AnalysisProject } from '../phase1/types';
import { getLocalPreResearchList } from '../../PreResearch/mockService';

type AddAnalysisModalProps = {
  open: boolean;
  editingProject?: Phase1AnalysisProject | null;
  onCancel: () => void;
  onSaved?: (createdProjectId?: string) => void;
};

interface CreateFormValues {
  name: string;
  companyName: string;
  year: number;
  listingMarket: ListingMarketType;
  industryPath?: string[];
  preResearchId?: string;
  description?: string;
}

const mapPreResearchListingType = (raw?: string): ListingMarketType => {
  if (!raw) return 'a_share';
  if (raw.includes('A+H')) return 'a_plus_h';
  if (raw.includes('港股') || raw.includes('HKEX')) return 'hkex';
  if (raw.includes('美股') || raw.includes('NYSE') || raw.includes('NASDAQ')) {
    return 'us_stock';
  }
  if (raw.includes('欧盟') || raw.includes('CSRD')) return 'eu_market';
  if (raw.includes('非上市')) return 'non_listed';
  return 'a_share';
};

const mapPreResearchIndustrySector = (raw?: string): string => {
  if (!raw) return 'resource_mfg';
  if (/软件|互联网|科技|通信|半导体|电子信息/.test(raw)) return 'tech_comm';
  if (/光伏|风电|可再生|储能|氢能|新能源/.test(raw) && !/制造|装备/.test(raw)) {
    return 'renewable';
  }
  if (/汽车|交通|航空|海运|物流/.test(raw)) return 'transport';
  if (/石油|煤炭|钢铁|矿|采掘|水泥|建材/.test(raw)) return 'extractives';
  if (/服装|纺织|家电|日化|消费|零售|电商/.test(raw)) return 'consumer';
  if (/食品|饮料|农产|餐饮/.test(raw)) return 'food_bev';
  if (/医药|医疗|制药|健康/.test(raw)) return 'healthcare';
  if (/金融|银行|证券|保险|资管/.test(raw)) return 'financials';
  if (/电力|电网|燃气|水务|房地产|建筑|基建/.test(raw)) {
    return 'infrastructure';
  }
  if (/酒店|文旅|教育|传媒|咨询|服务/.test(raw)) return 'services';
  return 'resource_mfg';
};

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

  const { userInfo } = useSelector<RootState, RootState['companyUserInfo']>(
    state => state.companyUserInfo,
  );

  const userCompanyName = userInfo?.companyName || '';

  const preResearchOptions = open
    ? getLocalPreResearchList().map(item => ({
        value: item.id,
        label: item.projectName,
        companyName: item.companyName,
        listingMarket: mapPreResearchListingType(item.listingType),
        industrySector: mapPreResearchIndustrySector(item.industry),
        hasPriorReport: item.selfMaterials.some(
          m => m.category === 'esg_report',
        ),
      }))
    : [];
  const sasbCascaderOptions = getSasbIndustryCascaderOptions();

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setNameEdited(true);
      const sector = editingProject.industrySector || 'resource_mfg';
      const subSector =
        editingProject.industrySubSector || getDefaultSubSector(sector);
      form.setFieldsValue({
        name: editingProject.name,
        companyName: editingProject.companyName,
        year: editingProject.year,
        listingMarket: editingProject.listingMarket,
        industryPath: [sector, subSector],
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
        industryPath: ['resource_mfg', 'industrial_machinery'],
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
      const sector = values.industryPath?.[0] || 'resource_mfg';
      const subSector = values.industryPath?.[1] || getDefaultSubSector(sector);
      if (editingProject) {
        const updated: Phase1AnalysisProject = {
          ...editingProject,
          name: values.name.trim(),
          companyName: values.companyName.trim(),
          year: values.year,
          listingMarket: values.listingMarket,
          industrySector: sector,
          industrySubSector: subSector,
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
        industrySector: sector,
        industrySubSector: subSector,
        scoreScale: 5,
        preResearchId: values.preResearchId,
        preResearchName: matchedPre?.label,
        hasPriorReport: matchedPre?.hasPriorReport ?? false,
      });
      onSaved?.(created.id);
      onCancel();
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
          industryPath: ['resource_mfg', 'industrial_machinery'],
        }}
      >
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
                if (matched) {
                  form.setFieldsValue({
                    companyName: matched.companyName,
                    listingMarket: matched.listingMarket,
                    industryPath: [
                      matched.industrySector,
                      getDefaultSubSector(matched.industrySector),
                    ],
                  });
                  if (!nameEdited) {
                    form.setFieldValue(
                      'name',
                      buildDefaultAnalysisName(
                        matched.companyName,
                        form.getFieldValue('year'),
                      ),
                    );
                  }
                  Toast('success', I18N.esg.phase1PreResearchSyncedTip);
                }
              }}
            />
          </Form.Item>
        )}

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
          name='industryPath'
          label={I18N.esg.phase1IndustrySectorLabel}
        >
          <Cascader
            showSearch
            placeholder={I18N.esg.phase1IndustryCascaderPlaceholder}
            options={sasbCascaderOptions}
          />
        </Form.Item>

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
