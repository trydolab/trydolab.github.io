import type { MiniLab } from '../mini-labs';

type Link = { label: string; href: string };

export type LearningModule = {
  slug: string;
  platform: string;
  title: string;
  outcome: string;
  minutes: number;
  level: 50 | 100 | 200 | 300;
  topics: string[];
  exercises: (Pick<MiniLab, 'situation' | 'evidence' | 'action' | 'result' | 'task' | 'hint' | 'why' | 'takeaway'> & {
    title: string;
    steps: string[];
  })[];
  next: Link;
  sources: Link[];
};
