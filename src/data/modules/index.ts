import type { LearningModule } from './types';
import studio from './studio.ts';
import work from './work.ts';
import systems from './systems.ts';

export const modules: LearningModule[] = [...work, ...studio, ...systems];
