/**
 * Data parsed from the GitHub profile README by scripts/readme-sync.mjs.
 * Do not edit profile-readme.json by hand: edit the README on GitHub and let the sync job run.
 */
import data from './readme/profile-readme.json';

export interface ReadmePaper {
  year: number;
  title: string;
  url?: string;
  venueTag: string;
  venue: string;
  authors: string;
  role: number;
  award?: string;
  tags: string[];
}

export interface ReadmePatent {
  year: number;
  title: string;
  number: string;
  date: string;
  application?: string;
  holder?: string;
  share?: number;
  inventors: string;
}

export interface ReadmeActivity {
  period: string;
  title: string;
  detail: string;
  org: string;
  url?: string;
}

export interface ReadmeAward {
  kind: 'award' | 'competition' | 'certification';
  title: string;
  detail?: string;
  date: string;
}

export const README = data as {
  papers: ReadmePaper[];
  patents: ReadmePatent[];
  activities: ReadmeActivity[];
  awards: ReadmeAward[];
};
