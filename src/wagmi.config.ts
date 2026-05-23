import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { base, baseSepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'PullBase',
  projectId: '7c56e1a81c3d3a5f5f8f7a5b4c3d2e1f',
  chains: [base, baseSepolia],
});
