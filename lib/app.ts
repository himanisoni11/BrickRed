import packageInfo from '../package.json';
import env from './env';
import logo from '../assets/logo/logo.png';

const app = {
  version: packageInfo.version,
  name: 'CattleUSA Vision',
  logoUrl: logo,
  url: env.appUrl,
};

export default app;
