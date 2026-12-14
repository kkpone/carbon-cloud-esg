import { FC } from 'react';

import PeerBenchmarkMatrix from '../../../components/PeerBenchmarkMatrix';
import { PreResearchProject } from '../../types';

export interface IPeerBenchmarkPanelProps {
  project: PreResearchProject;
  generating?: boolean;
}

export const PeerBenchmarkPanel: FC<IPeerBenchmarkPanelProps> = ({
  project,
  generating = false,
}) => (
  <PeerBenchmarkMatrix
    dataset={{
      companyName: project.companyName,
      period: project.period,
      peers: project.peers,
      benchmarkRows: project.benchmarkRows,
      highlightCases: project.highlightCases,
      crawledPeerReports: project.crawledPeerReports,
    }}
    generating={generating}
  />
);
