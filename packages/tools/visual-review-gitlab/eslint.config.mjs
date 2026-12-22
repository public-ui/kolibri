import { nodeConfig } from '@public-ui/eslint-config';

export default nodeConfig({ files: ['build.mjs', 'src/**/*.mjs', 'test/**/*.mjs'] });
