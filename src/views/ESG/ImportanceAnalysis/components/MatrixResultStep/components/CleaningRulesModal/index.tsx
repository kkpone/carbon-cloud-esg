import { UndoOutlined } from '@ant-design/icons';
import I18N from '@src/lang/I18N';
import { Button, Checkbox, InputNumber, Modal, Switch } from 'antd';
import { FC, useEffect, useState } from 'react';

import styles from './index.module.less';
import { DEFAULT_CLEANING_RULES } from '../../../../phase1/surveyRecalc';
import { SurveyCleaningRules } from '../../../../phase1/types';

interface CleaningRulesModalProps {
  open: boolean;
  rules: SurveyCleaningRules;
  onCancel: () => void;
  onApply: (nextRules: SurveyCleaningRules) => void;
}

export const CleaningRulesModal: FC<CleaningRulesModalProps> = ({
  open,
  rules,
  onCancel,
  onApply,
}) => {
  const [draft, setDraft] = useState<SurveyCleaningRules>(rules);

  useEffect(() => {
    if (open) {
      setDraft({ ...DEFAULT_CLEANING_RULES, ...rules });
    }
  }, [open, rules]);

  return (
    <Modal
      open={open}
      width={560}
      title={I18N.esg.phase1CleaningRulesTitle}
      okText={I18N.esg.phase1CleaningApplyBtn}
      onCancel={onCancel}
      onOk={() => onApply(draft)}
      footer={(_, { OkBtn, CancelBtn }) => (
        <div className={styles.footerRow}>
          <Button
            type='link'
            size='small'
            icon={<UndoOutlined />}
            className={styles.resetBtn}
            onClick={() => setDraft({ ...DEFAULT_CLEANING_RULES })}
          >
            {I18N.esg.phase1CleaningResetDefault}
          </Button>
          <div className={styles.footerActions}>
            <CancelBtn />
            <OkBtn />
          </div>
        </div>
      )}
    >
      <div className={styles.ruleList}>
        <div className={styles.ruleItem}>
          <div className={styles.ruleMain}>
            <div className={styles.ruleTitle}>
              {I18N.esg.phase1RuleMinDurationTitle}
            </div>
            <div className={styles.ruleControl}>
              <span>{I18N.esg.phase1RuleMinDurationPrefix}</span>
              <InputNumber
                size='small'
                min={5}
                max={600}
                disabled={!draft.minDurationEnabled}
                value={draft.minDurationSec}
                style={{ width: 80 }}
                onChange={val =>
                  setDraft(prev => ({
                    ...prev,
                    minDurationSec: Number(val || 45),
                  }))
                }
              />
              <span>{I18N.esg.phase1RuleUnitSec}</span>
            </div>
          </div>
          <Switch
            checked={draft.minDurationEnabled}
            onChange={checked =>
              setDraft(prev => ({ ...prev, minDurationEnabled: checked }))
            }
          />
        </div>

        <div className={styles.ruleItem}>
          <div className={styles.ruleMain}>
            <div className={styles.ruleTitle}>
              {I18N.esg.phase1RuleStraightLineTitle}
            </div>
            <div className={styles.ruleControl}>
              <span>{I18N.esg.phase1RuleStraightLineDesc}</span>
              <Checkbox
                disabled={!draft.straightLineEnabled}
                checked={draft.exemptExecStraightLine}
                onChange={e =>
                  setDraft(prev => ({
                    ...prev,
                    exemptExecStraightLine: e.target.checked,
                  }))
                }
              >
                {I18N.esg.phase1RuleExemptExec}
              </Checkbox>
            </div>
          </div>
          <Switch
            checked={draft.straightLineEnabled}
            onChange={checked =>
              setDraft(prev => ({ ...prev, straightLineEnabled: checked }))
            }
          />
        </div>

        <div className={styles.ruleItem}>
          <div className={styles.ruleMain}>
            <div className={styles.ruleTitle}>
              {I18N.esg.phase1RuleDuplicateTitle}
            </div>
            <div className={styles.ruleControl}>
              <span>{I18N.esg.phase1RuleDuplicatePrefix}</span>
              <InputNumber
                size='small'
                min={1}
                max={1440}
                disabled={!draft.duplicateWindowEnabled}
                value={draft.duplicateWindowMin}
                style={{ width: 80 }}
                onChange={val =>
                  setDraft(prev => ({
                    ...prev,
                    duplicateWindowMin: Number(val || 5),
                  }))
                }
              />
              <span>{I18N.esg.phase1RuleDuplicateSuffix}</span>
            </div>
          </div>
          <Switch
            checked={draft.duplicateWindowEnabled}
            onChange={checked =>
              setDraft(prev => ({ ...prev, duplicateWindowEnabled: checked }))
            }
          />
        </div>

        <div className={styles.ruleItem}>
          <div className={styles.ruleMain}>
            <div className={styles.ruleTitle}>
              {I18N.esg.phase1RuleMaxIpTitle}
            </div>
            <div className={styles.ruleControl}>
              <span>{I18N.esg.phase1RuleMaxIpPrefix}</span>
              <InputNumber
                size='small'
                min={1}
                max={100}
                disabled={!draft.maxIpSubmitsEnabled}
                value={draft.maxIpSubmits ?? 3}
                style={{ width: 80 }}
                onChange={val =>
                  setDraft(prev => ({
                    ...prev,
                    maxIpSubmits: Number(val || 3),
                  }))
                }
              />
              <span>{I18N.esg.phase1RuleMaxIpSuffix}</span>
            </div>
          </div>
          <Switch
            checked={Boolean(draft.maxIpSubmitsEnabled)}
            onChange={checked =>
              setDraft(prev => ({ ...prev, maxIpSubmitsEnabled: checked }))
            }
          />
        </div>

        <div className={styles.ruleItem}>
          <div className={styles.ruleMain}>
            <div className={styles.ruleTitle}>
              {I18N.esg.phase1RuleMissingTitle}
            </div>
            <div className={styles.ruleControl}>
              <span>{I18N.esg.phase1RuleMissingPrefix}</span>
              <InputNumber
                size='small'
                min={1}
                max={100}
                disabled={!draft.missingRateEnabled}
                value={draft.maxMissingRatePct}
                addonAfter='%'
                style={{ width: 96 }}
                onChange={val =>
                  setDraft(prev => ({
                    ...prev,
                    maxMissingRatePct: Number(val || 20),
                  }))
                }
              />
            </div>
          </div>
          <Switch
            checked={draft.missingRateEnabled}
            onChange={checked =>
              setDraft(prev => ({ ...prev, missingRateEnabled: checked }))
            }
          />
        </div>

        <div className={styles.ruleItem}>
          <div className={styles.ruleMain}>
            <div className={styles.ruleTitle}>
              {I18N.esg.phase1RuleMinSampleTitle}
            </div>
            <div className={styles.ruleControl}>
              <span>{I18N.esg.phase1RuleMinSamplePrefix}</span>
              <InputNumber
                size='small'
                min={1}
                max={100}
                disabled={!draft.minRoleSampleEnabled}
                value={draft.minRoleSampleCount}
                style={{ width: 76 }}
                onChange={val =>
                  setDraft(prev => ({
                    ...prev,
                    minRoleSampleCount: Number(val || 3),
                  }))
                }
              />
              {I18N.esg.phase1RuleMinSampleSuffix && (
                <span>{I18N.esg.phase1RuleMinSampleSuffix}</span>
              )}
            </div>
          </div>
          <Switch
            checked={draft.minRoleSampleEnabled}
            onChange={checked =>
              setDraft(prev => ({ ...prev, minRoleSampleEnabled: checked }))
            }
          />
        </div>
      </div>
    </Modal>
  );
};

export default CleaningRulesModal;
