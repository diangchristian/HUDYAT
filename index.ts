
import { concurrently } from 'concurrently';

concurrently([
   {
      name: 'client',
      command: 'npm run dev',
      cwd: 'client',
      prefixColor: 'green',
   },
   {
      name: 'server',
      command: 'npm run dev',
      cwd: 'server',
      prefixColor: 'cyan',
   },
]);