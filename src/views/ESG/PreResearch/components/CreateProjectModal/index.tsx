import I18N from '@src/lang/I18N';
import { Form, Input, Modal, Select } from 'antd';
import dayjs from 'dayjs';
import { FC, useEffect } from 'react';
import { useSelector } from 'react-redux';

import { RootState } from '@/store';
import { getYear, uuid } from '@/utils';

import styles from './index.module.less';
import {
  DEFAULT_RATING_OPTIONS,
  DEFAULT_STANDARD_OPTIONS,
} from '../../mockService';
import { PreResearchProject } from '../../types';

export interface ICreateProjectModalProps {
  open: boolean;
  editingProject?: PreResearchProject | null;
  onCancel: () => void;
  onCreate: (project: PreResearchProject) => void;
  onUpdate?: (project: PreResearchProject) => void;
}

type CreateFormValues = {
  projectName: string;
  companyName: string;
  period: string;
  listingType: string;
  standards: string[];
  ratings: string[];
};

export const CreateProjectModal: FC<ICreateProjectModalProps> = ({
  open,
  editingProject,
  onCancel,
  onCreate,
  onUpdate,
}) => {
  const [form] = Form.useForm<CreateFormValues>();
  const userCompanyName = useSelector<RootState, string>(
    state => state.companyUserInfo?.userInfo?.companyName || '',
  );

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      form.setFieldsValue({
        companyName: editingProject.companyName,
        projectName: editingProject.projectName,
        period: editingProject.period,
        listingType: editingProject.listingType,
        standards: editingProject.standards || [],
        ratings: editingProject.ratings || [],
      });
      return;
    }
    const defaultPeriod = String(new Date().getFullYear() - 1);
    const currentCompany = userCompanyName.trim();
    form.setFieldsValue({
      companyName: currentCompany,
      projectName: currentCompany
        ? `${currentCompany} ${defaultPeriod} ${I18N.esg.preResearchProjectNameSuffix}`
        : '',
      period: defaultPeriod,
      listingType: I18N.esg.preResearchListingAShare,
      standards: [DEFAULT_STANDARD_OPTIONS[0], DEFAULT_STANDARD_OPTIONS[2]],
      ratings: [DEFAULT_RATING_OPTIONS[0], DEFAULT_RATING_OPTIONS[2]],
    });
  }, [open, editingProject, userCompanyName, form]);

  const handleOk = async () => {
    const values = await form.validateFields();
    if (editingProject && onUpdate) {
      const updated: PreResearchProject = {
        ...editingProject,
        projectName: values.projectName.trim(),
        companyName: values.companyName.trim(),
        period: values.period,
        listingType: values.listingType,
        standards: values.standards || [],
        ratings: values.ratings || [],
        updatedAt: dayjs().format('YYYY-MM-DD HH:mm'),
      };
      onUpdate(updated);
      form.resetFields();
      return;
    }
    const project: PreResearchProject = {
      id: `pr-${uuid().slice(0, 8)}`,
      projectName: values.projectName.trim(),
      companyName: values.companyName.trim(),
      period: values.period,
      industry: '',
      listingType: values.listingType,
      status: 'draft',
      updatedAt: dayjs().format('YYYY-MM-DD HH:mm'),
      selfMaterials: [],
      websiteHighlights: '',
      annualReportClues: '',
      departments: [],
      standards: values.standards || [],
      ratings: values.ratings || [],
      gapFrameworks: [],
      peers: [],
      gapItems: [],
      benchmarkRows: [],
      highlightCases: [],
      interviewQuestions: [],
    };
    onCreate(project);
    form.resetFields();
  };

  return (
    <Modal
      title={
        editingProject
          ? I18N.esg.preResearchEditModalTitle
          : I18N.esg.preResearchCreateModalTitle
      }
      open={open}
      width={620}
      destroyOnClose
      onCancel={onCancel}
      onOk={handleOk}
    >
      <Form
        form={form}
        className={styles.form}
        layout='vertical'
        initialValues={{
          period: String(new Date().getFullYear() - 1),
          listingType: I18N.esg.preResearchListingAShare,
          standards: [DEFAULT_STANDARD_OPTIONS[0], DEFAULT_STANDARD_OPTIONS[2]],
          ratings: [DEFAULT_RATING_OPTIONS[0], DEFAULT_RATING_OPTIONS[2]],
        }}
      >
        <Form.Item
          name='companyName'
          label={I18N.esg.preResearchCompanyName}
          rules={[{ required: true }]}
        >
          <Input
            placeholder={I18N.esg.pleaseEnterTheCompany}
            onChange={e => {
              const curName = form.getFieldValue('projectName');
              const period = form.getFieldValue('period') || '';
              if (!curName) {
                form.setFieldValue(
                  'projectName',
                  `${e.target.value} ${period} ${I18N.esg.preResearchProjectNameSuffix}`,
                );
              }
            }}
          />
        </Form.Item>
        <Form.Item
          name='projectName'
          label={I18N.esg.preResearchProjectName}
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>
        <div className={styles.gridRow}>
          <Form.Item
            name='period'
            label={I18N.esg.preResearchPeriod}
            rules={[{ required: true }]}
          >
            <Select
              options={getYear(2015, new Date().getFullYear()).map(y => ({
                label: String(y),
                value: String(y),
              }))}
            />
          </Form.Item>
          <Form.Item
            name='listingType'
            label={I18N.esg.preResearchListingType}
            rules={[{ required: true }]}
          >
            <Select
              options={[
                {
                  label: I18N.esg.preResearchListingAShare,
                  value: I18N.esg.preResearchListingAShare,
                },
                {
                  label: I18N.esg.preResearchListingHkex,
                  value: I18N.esg.preResearchListingHkex,
                },
                {
                  label: I18N.esg.preResearchListingDual,
                  value: I18N.esg.preResearchListingDual,
                },
                {
                  label: I18N.esg.preResearchListingUs,
                  value: I18N.esg.preResearchListingUs,
                },
                {
                  label: I18N.esg.preResearchListingEu,
                  value: I18N.esg.preResearchListingEu,
                },
                {
                  label: I18N.esg.preResearchListingNonListed,
                  value: I18N.esg.preResearchListingNonListed,
                },
              ]}
            />
          </Form.Item>
        </div>
        <Form.Item name='standards' label={I18N.esg.referenceStandards}>
          <Select
            mode='multiple'
            options={DEFAULT_STANDARD_OPTIONS.map(s => ({
              label: s,
              value: s,
            }))}
          />
        </Form.Item>
        <Form.Item name='ratings' label={I18N.esg.esgRating}>
          <Select
            mode='multiple'
            options={DEFAULT_RATING_OPTIONS.map(r => ({ label: r, value: r }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
