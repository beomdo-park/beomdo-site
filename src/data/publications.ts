export type PublicationScope = 'international' | 'domestic';
export type PublicationKind = 'journal' | 'conference' | 'workshop' | 'patent';
export type ResearchTopic = 'quantum-battery' | 'qec' | 'scientific-ml';

import { README, type ReadmePaper } from './readme';

export interface Publication {
  id: string;
  year: number;
  title: string;
  authorsKo: string;
  authorsEn: string;
  venueKo: string;
  venueEn: string;
  venueShort: string;
  scope: PublicationScope;
  kind: PublicationKind;
  roleKo: string;
  roleEn: string;
  isFirstAuthor: boolean;
  indexing?: string;
  awardKo?: string;
  awardEn?: string;
  featured?: boolean;
  topic: ResearchTopic;
  url?: string;
  urlLabel?: string;
  dbpiaUrl?: string;
  bibtex: string;
}

function dbpiaSearchUrl(query: string): string {
  return `https://www.dbpia.co.kr/search/topSearch?searchOption=all&query=${encodeURIComponent(query)}`;
}

/**
 * Hand-kept details the README does not carry (BibTeX, DBpia links, English venue names, topic, featured).
 * Which papers exist, their year, title, author position and link come from the profile README
 * (see ./readme.ts); an entry here is matched to a README item by title.
 */
const PUBLICATION_DETAILS: Publication[] = [
  {
    id: 'park-2026-aaai-qb',
    year: 2026,
    title: 'Multi-Stage Reinforcement Learning for Robust Charging of Quantum Batteries',
    authorsKo: '박범도, 장현석, 박준성, 백민석 외',
    authorsEn: 'Beomdo Park, H. Jang, J. Park, M. Baek, et al.',
    venueKo: 'AAAI-26 Student Abstract and Poster Program (싱가포르)',
    venueEn: 'AAAI-26 Student Abstract and Poster Program, Singapore',
    venueShort: 'AAAI-26',
    scope: 'international',
    kind: 'conference',
    roleKo: '1저자',
    roleEn: '1st author',
    isFirstAuthor: true,
    featured: true,
    topic: 'quantum-battery',
    url: 'https://github.com/beomdo-park/Portfolio/tree/main/2026/0120_AAAI26_StudentAbstract',
    urlLabel: 'Artifact',
    bibtex: `@inproceedings{park2026multistage,
  title={Multi-Stage Reinforcement Learning for Robust Charging of Quantum Batteries},
  author={Park, Beomdo and Jang, Hyunseok and Park, Junseong and Baek, Minseok and others},
  booktitle={Proceedings of the AAAI Conference on Artificial Intelligence (Student Abstract)},
  year={2026}
}`,
  },
  {
    id: 'lee-2026-tqe-safe-rl',
    year: 2026,
    title: 'Measurement-Informed Safe Reinforcement Learning for Quantum Battery Charging via Harmonic-Syndrome Diagnostics and BMS Constraints',
    authorsKo: '이상금, 박범도, 박준성, 장현석 외',
    authorsEn: 'S. Lee, Beomdo Park, J. Park, H. Jang, et al.',
    venueKo: 'IEEE Transactions on Quantum Engineering',
    venueEn: 'IEEE Transactions on Quantum Engineering',
    venueShort: 'IEEE T-QE',
    scope: 'international',
    kind: 'journal',
    roleKo: '2저자',
    roleEn: '2nd author',
    isFirstAuthor: false,
    indexing: 'ESCI',
    featured: true,
    topic: 'quantum-battery',
    url: 'https://tqe.ieee.org/2026/03/03/measurement-informed-safe-reinforcement-learning-for-quantum-battery-charging-via-harmonic-syndrome-diagnostics-and-bms-constraints/',
    urlLabel: 'IEEE T-QE',
    bibtex: `@article{lee2026measurement,
  title={Measurement-Informed Safe Reinforcement Learning for Quantum Battery Charging via Harmonic-Syndrome Diagnostics and BMS Constraints},
  author={Lee, Sanggeum and Park, Beomdo and Park, Junseong and Jang, Hyunseok and others},
  journal={IEEE Transactions on Quantum Engineering},
  year={2026},
  publisher={IEEE}
}`,
  },
  {
    id: 'ijcai-2026-curriculum-oqc',
    year: 2026,
    title: 'When Curriculum Becomes Critical: Automated Physics-Grounded Task Progressions for Open Quantum Control',
    authorsKo: '박준성, 장현석, 박범도 외',
    authorsEn: 'J. Park, H. Jang, Beomdo Park, et al.',
    venueKo: 'IJCAI 2026 (International Joint Conference on Artificial Intelligence)',
    venueEn: 'International Joint Conference on Artificial Intelligence (IJCAI 2026)',
    venueShort: 'IJCAI-26',
    scope: 'international',
    kind: 'conference',
    roleKo: '3저자',
    roleEn: '3rd author',
    isFirstAuthor: false,
    featured: true,
    topic: 'quantum-battery',
    bibtex: `@inproceedings{park2026curriculum,
  title={When Curriculum Becomes Critical: Automated Physics-Grounded Task Progressions for Open Quantum Control},
  author={Park, Junseong and Jang, Hyunseok and Park, Beomdo and others},
  booktitle={Proceedings of the International Joint Conference on Artificial Intelligence (IJCAI)},
  year={2026}
}`,
  },
  {
    id: 'park-2026-ieie-predecoder',
    year: 2026,
    title: '긍정, 부정 기여 분석과 선택적 호출 게이트 기반 표면 부호 AI 사전 디코더의 호출 보정',
    authorsKo: '박범도, 장현석, 박준성, 이상금',
    authorsEn: 'Beomdo Park, H. Jang, J. Park, S. Lee',
    venueKo: '대한전자공학회 하계종합학술대회 (Poster)',
    venueEn: 'IEIE Summer Conference 2026 (Poster)',
    venueShort: 'IEIE 2026',
    scope: 'domestic',
    kind: 'conference',
    roleKo: '1저자',
    roleEn: '1st author',
    isFirstAuthor: true,
    featured: true,
    topic: 'qec',
    url: 'https://github.com/beomdo-park/Portfolio/tree/main/2026/0624_IEIE26_Summer',
    urlLabel: 'Poster',
    dbpiaUrl: dbpiaSearchUrl('긍정, 부정 기여 분석과 선택적 호출 게이트 기반 표면 부호 AI 사전 디코더의 호출 보정'),
    bibtex: `@inproceedings{park2026predecoder,
  title={긍정, 부정 기여 분석과 선택적 호출 게이트 기반 표면 부호 AI 사전 디코더의 호출 보정},
  author={박범도 and 장현석 and 박준성 and 이상금},
  booktitle={대한전자공학회 하계종합학술대회},
  year={2026}
}`,
  },
  {
    id: 'park-2026-kics-gtn-qb',
    year: 2026,
    title: '물리 지식 기반 그래프 트랜스포머 강화학습을 이용한 강건한 양자 배터리 충전 최적화 연구',
    authorsKo: '박범도, 박준성, 장현석, 정훈, 허태욱, 이상금',
    authorsEn: 'Beomdo Park, J. Park, H. Jang, H. Jeong, T. Heo, S. Lee',
    venueKo: '한국통신학회 동계종합학술발표회 (Oral, 용평리조트)',
    venueEn: 'KICS Winter Conference 2026 (Oral)',
    venueShort: 'KICS 2026',
    scope: 'domestic',
    kind: 'conference',
    roleKo: '1저자',
    roleEn: '1st author',
    isFirstAuthor: true,
    topic: 'quantum-battery',
    dbpiaUrl: dbpiaSearchUrl('물리 지식 기반 그래프 트랜스포머 강화학습을 이용한 강건한 양자 배터리 충전 최적화 연구'),
    bibtex: `@inproceedings{park2026gtn,
  title={물리 지식 기반 그래프 트랜스포머 강화학습을 이용한 강건한 양자 배터리 충전 최적화 연구},
  author={박범도 and 박준성 and 장현석 and 정훈 and 허태욱 and 이상금},
  booktitle={한국통신학회 동계종합학술발표회},
  year={2026}
}`,
  },
  {
    id: 'ijcai-ecai-2026-deploy-rl',
    year: 2026,
    title: 'DEPLOY-RL: Active Boundary Discovery & Conservative Certification for Deployable RL in Safety-Critical Continuous Processes',
    authorsKo: 'Y. Jang, M. Baek, G. Gil, M. Jung, Beomdo Park, W. Kwon, H. Jang, J. Park, N. Sengar, A. Saurez, S. Lee',
    authorsEn: 'Y. Jang, M. Baek, G. Gil, M. Jung, Beomdo Park, W. Kwon, H. Jang, J. Park, N. Sengar, A. Saurez, S. Lee',
    url: 'https://doi.org/10.24963/ijcai.2026/718',
    urlLabel: 'DOI',
    venueKo: 'IJCAI / ECAI 2026',
    venueEn: 'IJCAI / ECAI 2026',
    venueShort: 'IJCAI/ECAI',
    scope: 'international',
    kind: 'conference',
    roleKo: '5저자',
    roleEn: '5th author',
    isFirstAuthor: false,
    topic: 'scientific-ml',
    bibtex: `@inproceedings{deployrl2026,
  title={DEPLOY-RL: Active Boundary Discovery \\& Conservative Certification for Deployable RL in Safety-Critical Continuous Processes},
  author={Jang, Yeojin and Baek, Minu and Gil, Gihun and Jung, Minsung and Park, Beomdo and Kwon, Woohyeon and Jang, Hyeok and Park, Junseong and Sengar, Neha and Saurez, Andres and Lee, Sangkeum},
  booktitle={IJCAI/ECAI},
  year={2026}
}`,
  },
  {
    id: 'kdd-2026-less-safer',
    year: 2026,
    title: 'Less Can Be Safer: Tail-Risk Reduction via Capacity-Constrained Policies in Industrial RL',
    authorsKo: 'Eco AI Lab (5저자 참여)',
    authorsEn: 'Co-authored (5th author)',
    venueKo: 'ACM SIGKDD 2026',
    venueEn: 'ACM SIGKDD Conference on Knowledge Discovery and Data Mining (KDD 2026)',
    venueShort: 'KDD-26',
    scope: 'international',
    kind: 'conference',
    roleKo: '5저자',
    roleEn: '5th author',
    isFirstAuthor: false,
    topic: 'scientific-ml',
    bibtex: `@inproceedings{lesssafer2026kdd,
  title={Less Can Be Safer: Tail-Risk Reduction via Capacity-Constrained Policies in Industrial RL},
  author={Eco AI Lab and Park, Beomdo},
  booktitle={Proceedings of the ACM SIGKDD Conference on Knowledge Discovery and Data Mining},
  year={2026}
}`,
  },
  {
    id: 'kddw-2026-sql-explain',
    year: 2026,
    title: 'Structured EXPLAIN Feedback Improves SQL Generation with a 4B SLM on Industrial Time-Series Data',
    authorsKo: 'B. Son, M. Jung, H. Jang, Beomdo Park, G. Gil, J. Park, M. Baek, Y. Jang, S. Lee',
    authorsEn: 'B. Son, M. Jung, H. Jang, Beomdo Park, G. Gil, J. Park, M. Baek, Y. Jang, S. Lee',
    venueKo: 'KDD 2026 Workshop (AIDataSci)',
    venueEn: 'KDD 2026 Workshop on AI for Data Science (AIDataSci)',
    venueShort: 'KDD Workshop',
    scope: 'international',
    kind: 'workshop',
    roleKo: '4저자',
    roleEn: '4th author',
    isFirstAuthor: false,
    topic: 'scientific-ml',
    url: 'https://usail-hkust.github.io/aidatasci/accepted-papers.html',
    urlLabel: 'Workshop',
    bibtex: `@inproceedings{explain2026aidatasci,
  title={Structured EXPLAIN Feedback Improves SQL Generation with a 4B SLM on Industrial Time-Series Data},
  author={Son, B. and Jung, M. and Jang, H. and Park, Beomdo and Gil, G. and Park, J. and Baek, M. and Jang, Y. and Lee, S.},
  booktitle={KDD Workshop on AI for Data Science (AIDataSci)},
  year={2026}
}`,
  },
  {
    id: 'kddw-2026-llm-priors',
    year: 2026,
    title: 'LLM Priors for Sample-Efficient Industrial Control in Digital-Twin Simulation',
    authorsKo: 'G. Gil, M. Baek, Y. Jang, B. Son, J. Park, Beomdo Park, H. Jang, M. Jung, S. Lee',
    authorsEn: 'G. Gil, M. Baek, Y. Jang, B. Son, J. Park, Beomdo Park, H. Jang, M. Jung, S. Lee',
    venueKo: 'KDD 2026 Workshop (AIDataSci)',
    venueEn: 'KDD 2026 Workshop on AI for Data Science (AIDataSci)',
    venueShort: 'KDD Workshop',
    scope: 'international',
    kind: 'workshop',
    roleKo: '6저자',
    roleEn: '6th author',
    isFirstAuthor: false,
    topic: 'scientific-ml',
    url: 'https://usail-hkust.github.io/aidatasci/accepted-papers.html',
    urlLabel: 'Workshop',
    bibtex: `@inproceedings{llmpriors2026aidatasci,
  title={LLM Priors for Sample-Efficient Industrial Control in Digital-Twin Simulation},
  author={Gil, G. and Baek, M. and Jang, Y. and Son, B. and Park, J. and Park, Beomdo and Jang, H. and Jung, M. and Lee, S.},
  booktitle={KDD Workshop on AI for Data Science (AIDataSci)},
  year={2026}
}`,
  },
  {
    id: 'ieie-2026-mlp-fpga-qec',
    year: 2026,
    title: '회전 표면 부호 기반 양자 오류 정정을 위한 경량 MLP 디코더의 양자화 및 FPGA 매핑 적합성 분석',
    authorsKo: '박준성, 박범도, 장현석, 이상금 외',
    authorsEn: 'J. Park, Beomdo Park, H. Jang, S. Lee, et al.',
    venueKo: '대한전자공학회 하계종합학술대회',
    venueEn: 'IEIE Summer Conference 2026',
    venueShort: 'IEIE 2026',
    scope: 'domestic',
    kind: 'conference',
    roleKo: '2저자',
    roleEn: '2nd author',
    isFirstAuthor: false,
    topic: 'qec',
    dbpiaUrl: dbpiaSearchUrl('회전 표면 부호 기반 양자 오류 정정을 위한 경량 MLP 디코더의 양자화 및 FPGA 매핑 적합성 분석'),
    bibtex: `@inproceedings{ieie2026mlpfpga,
  title={회전 표면 부호 기반 양자 오류 정정을 위한 경량 MLP 디코더의 양자화 및 FPGA 매핑 적합성 분석},
  author={박준성 and 박범도 and 장현석 and 이상금},
  booktitle={대한전자공학회 하계종합학술대회},
  year={2026}
}`,
  },
  {
    id: 'ieie-2026-hybrid-kd-ptq',
    year: 2026,
    title: '엣지 환경에서의 QEC를 위한 Hybrid 지식 증류 기반의 PTQ 경량화 파이프라인 설계',
    authorsKo: '장현석, 박준성, 박범도, 정훈, 허태욱, 이상금',
    authorsEn: 'H. Jang, J. Park, Beomdo Park, H. Jeong, T. Heo, S. Lee',
    venueKo: '대한전자공학회 하계종합학술대회',
    venueEn: 'IEIE Summer Conference 2026',
    venueShort: 'IEIE 2026',
    scope: 'domestic',
    kind: 'conference',
    roleKo: '3저자',
    roleEn: '3rd author',
    isFirstAuthor: false,
    topic: 'qec',
    dbpiaUrl: dbpiaSearchUrl('엣지 환경에서의 QEC를 위한 Hybrid 지식 증류 기반의 PTQ 경량화 파이프라인 설계'),
    bibtex: `@inproceedings{jang2026hybridkd,
  title={엣지 환경에서의 QEC를 위한 Hybrid 지식 증류 기반의 PTQ 경량화 파이프라인 설계},
  author={장현석 and 박준성 and 박범도 and 정훈 and 허태욱 and 이상금},
  booktitle={대한전자공학회 하계종합학술대회},
  year={2026}
}`,
  },
  {
    id: 'ieie-2026-tendon-sac',
    year: 2026,
    title: '추정 오차의 비대칭 전파와 SAC 정책 안정성: 텐던 구동 로봇에서의 사례 분석',
    authorsKo: 'Eco AI Lab (4저자 참여)',
    authorsEn: 'Co-authored (4th author)',
    venueKo: '대한전자공학회 하계종합학술대회',
    venueEn: 'IEIE Summer Conference 2026',
    venueShort: 'IEIE 2026',
    scope: 'domestic',
    kind: 'conference',
    roleKo: '4저자',
    roleEn: '4th author',
    isFirstAuthor: false,
    topic: 'scientific-ml',
    dbpiaUrl: dbpiaSearchUrl('추정 오차의 비대칭 전파와 SAC 정책 안정성 텐던 구동 로봇'),
    bibtex: `@inproceedings{ieie2026tendon,
  title={추정 오차의 비대칭 전파와 SAC 정책 안정성: 텐던 구동 로봇에서의 사례 분석},
  author={Eco AI Lab and 박범도},
  booktitle={대한전자공학회 하계종합학술대회},
  year={2026}
}`,
  },
  {
    id: 'kics-2026-nonmarkov-lstm-sac',
    year: 2026,
    title: '비마르코프 환경의 OQBs 충전 최적화를 위한 LSTM-SAC 프레임워크',
    authorsKo: '장현석, 박범도, 이상금 외',
    authorsEn: 'H. Jang, Beomdo Park, S. Lee, et al.',
    venueKo: '한국통신학회 종합학술발표회',
    venueEn: 'KICS Conference 2026',
    venueShort: 'KICS 2026',
    scope: 'domestic',
    kind: 'conference',
    roleKo: '2저자',
    roleEn: '2nd author',
    isFirstAuthor: false,
    topic: 'quantum-battery',
    dbpiaUrl: dbpiaSearchUrl('비마르코프 환경의 OQBs 충전 최적화를 위한 LSTM-SAC 프레임워크'),
    bibtex: `@inproceedings{kics2026lstmsac,
  title={비마르코프 환경의 OQBs 충전 최적화를 위한 LSTM-SAC 프레임워크},
  author={장현석 and 박범도 and 이상금},
  booktitle={한국통신학회 종합학술발표회},
  year={2026}
}`,
  },
  {
    id: 'kics-2026-open-qb-curriculum',
    year: 2026,
    title: '개방 양자계 환경에서의 양자 배터리 충전 프로토콜 최적화를 위한 커리큘럼 강화학습 프레임워크',
    authorsKo: '박준성, 장현석, 박범도, 이상금 외',
    authorsEn: 'J. Park, H. Jang, Beomdo Park, S. Lee, et al.',
    venueKo: '한국통신학회 종합학술발표회',
    venueEn: 'KICS Conference 2026',
    venueShort: 'KICS 2026',
    scope: 'domestic',
    kind: 'conference',
    roleKo: '3저자',
    roleEn: '3rd author',
    isFirstAuthor: false,
    topic: 'quantum-battery',
    dbpiaUrl: dbpiaSearchUrl('개방 양자계 환경에서의 양자 배터리 충전 프로토콜 최적화를 위한 커리큘럼 강화학습 프레임워크'),
    bibtex: `@inproceedings{kics2026openqb,
  title={개방 양자계 환경에서의 양자 배터리 충전 프로토콜 최적화를 위한 커리큘럼 강화학습 프레임워크},
  author={박준성 and 장현석 and 박범도 and 이상금},
  booktitle={한국통신학회 종합학술발표회},
  year={2026}
}`,
  },
  {
    id: 'patent-2026-qb-curriculum',
    year: 2026,
    title: '커리큘럼 강화학습을 이용한 양자 배터리의 강건한 충전 시스템',
    authorsKo: '이상금, 박범도, 장현석, 박준성, 허태욱, 정훈',
    authorsEn: 'S. Lee, Beomdo Park, H. Jang, J. Park, T. Heo, H. Jeong',
    venueKo: '대한민국 등록특허 제10-3019388호 (출원 10-2025-0162492, 2026.09.09 등록, 국립한밭대학교 산학협력단)',
    venueEn: 'Korean Granted Patent KR 10-3019388 (Granted Sep 9, 2026, HBNU IACF)',
    venueShort: '등록특허',
    scope: 'domestic',
    kind: 'patent',
    roleKo: '공동발명자 (기여도 15%)',
    roleEn: 'Co-inventor (15%)',
    isFirstAuthor: false,
    indexing: 'Granted',
    featured: true,
    topic: 'quantum-battery',
    bibtex: `@misc{patent2026qb,
  title={커리큘럼 강화학습을 이용한 양자 배터리의 강건한 충전 시스템},
  author={이상금 and 박범도 and 장현석 and 박준성 and 허태욱 and 정훈},
  howpublished={KR Patent 10-3019388},
  year={2026},
  month={sep}
}`,
  },
  {
    id: 'park-2025-kics-superabsorption',
    year: 2025,
    title: '그래프 신경망 기반 강화학습을 통한 양자 배터리 초흡수 이득 활용',
    authorsKo: '박범도, 장현석, 박준성, 정훈, 허태욱, 이상금',
    authorsEn: 'Beomdo Park, H. Jang, J. Park, H. Jeong, T. Heo, S. Lee',
    venueKo: '한국통신학회 추계종합학술발표회 학부생 캡스톤디자인 경진대회',
    venueEn: 'KICS Fall Conference 2025 Undergraduate Capstone Competition',
    venueShort: 'KICS 2025',
    scope: 'domestic',
    kind: 'conference',
    roleKo: '1저자',
    roleEn: '1st author',
    isFirstAuthor: true,
    awardKo: '우수상',
    awardEn: 'Excellence Award',
    topic: 'quantum-battery',
    dbpiaUrl: dbpiaSearchUrl('그래프 신경망 기반 강화학습을 통한 양자 배터리 초흡수 이득 활용'),
    bibtex: `@inproceedings{park2025superabsorption,
  title={그래프 신경망 기반 강화학습을 통한 양자 배터리 초흡수 이득 활용},
  author={박범도 and 장현석 and 박준성 and 정훈 and 허태욱 and 이상금},
  booktitle={한국통신학회 추계종합학술발표회},
  year={2025}
}`,
  },
  {
    id: 'kics-2025-multistage-encouragement',
    year: 2025,
    title: '단계적 강화학습 프레임워크를 통한 강건한 양자 배터리 충전',
    authorsKo: '박준성, 장현석, 박범도, 정훈, 허태욱, 이상금',
    authorsEn: 'J. Park, H. Jang, Beomdo Park, H. Jeong, T. Heo, S. Lee',
    venueKo: '한국통신학회 추계종합학술발표회',
    venueEn: 'KICS Fall Conference 2025',
    venueShort: 'KICS 2025',
    scope: 'domestic',
    kind: 'conference',
    roleKo: '3저자',
    roleEn: '3rd author',
    isFirstAuthor: false,
    awardKo: '우수논문상 장려상',
    awardEn: 'Best Paper Encouragement Award',
    topic: 'quantum-battery',
    dbpiaUrl: dbpiaSearchUrl('단계적 강화학습 프레임워크를 통한 강건한 양자 배터리 충전'),
    bibtex: `@inproceedings{park2025staged,
  title={단계적 강화학습 프레임워크를 통한 강건한 양자 배터리 충전},
  author={박준성 and 장현석 and 박범도 and 정훈 and 허태욱 and 이상금},
  booktitle={한국통신학회 추계종합학술발표회},
  year={2025}
}`,
  },
  {
    id: 'energies-2025-scie-power',
    year: 2025,
    title: 'A Comparative Study of Customized Algorithms for Anomaly Detection in Industry-Specific Power Data',
    authorsKo: 'M. Jung, H. Jang, W. Kwon, J. Seo, S. Park, Beomdo Park, J. Park, D. Yu, S. Lee (DBA K-Means 모듈 담당)',
    authorsEn: 'M. Jung, H. Jang, W. Kwon, J. Seo, S. Park, Beomdo Park, J. Park, D. Yu, S. Lee (DBA K-Means module)',
    venueKo: 'MDPI Energies, 18(14), 3720',
    venueEn: 'MDPI Energies, 18(14), 3720',
    venueShort: 'Energies',
    scope: 'international',
    kind: 'journal',
    roleKo: '6저자',
    roleEn: '6th author',
    isFirstAuthor: false,
    indexing: 'SCIE',
    featured: true,
    topic: 'scientific-ml',
    url: 'https://www.mdpi.com/1996-1073/18/14/3720',
    urlLabel: 'MDPI',
    bibtex: `@article{energies2025anomaly,
  title={A Comparative Study of Customized Algorithms for Anomaly Detection in Industry-Specific Power Data},
  author={Jung, Minsung and Jang, Hyeok and Kwon, Woohyeon and Seo, Jiyun and Park, Seung Ho and Park, Beomdo and Park, Junseong and Yu, Dachuan and Lee, Sangkeum},
  journal={Energies},
  volume={18},
  number={14},
  pages={3720},
  year={2025},
  publisher={MDPI}
}`,
  },
  {
    id: 'park-2025-ieie-fft-cnn-gru',
    year: 2025,
    title: '고속 푸리에 변환(FFT) 기반 주기 추출 및 윈도우 구성을 활용한 GELU CNN-GRU AE 모델의 산업 전력 시계열 이상치 탐지',
    authorsKo: '박범도, 권우현, 이충호, 허태욱, 이상금',
    authorsEn: 'Beomdo Park, W. Kwon, C. Lee, T. Heo, S. Lee',
    venueKo: '대한전자공학회 하계종합학술대회 (제주)',
    venueEn: 'IEIE Summer Conference 2025 (Jeju)',
    venueShort: 'IEIE 2025',
    scope: 'domestic',
    kind: 'conference',
    roleKo: '1저자',
    roleEn: '1st author',
    isFirstAuthor: true,
    topic: 'scientific-ml',
    url: 'https://github.com/beomdo-park/Portfolio/tree/main/2025/0624_0627_IEIE_Conference',
    urlLabel: 'Slides',
    dbpiaUrl: dbpiaSearchUrl('고속 푸리에 변환 기반 주기 추출 및 윈도우 구성을 활용한 GELU CNN-GRU AE'),
    bibtex: `@inproceedings{park2025fft,
  title={고속 푸리에 변환(FFT) 기반 주기 추출 및 윈도우 구성을 활용한 GELU CNN-GRU AE 모델의 산업 전력 시계열 이상치 탐지},
  author={박범도 and 권우현 and 이충호 and 허태욱 and 이상금},
  booktitle={대한전자공학회 하계종합학술대회},
  year={2025}
}`,
  },
  {
    id: 'kics-2025-nonmarkov-ppo',
    year: 2025,
    title: '비마르코프 노이즈를 활용한 PPO 기반 양자 배터리 충전 프로토콜 최적화',
    authorsKo: '장현석, 박준성, 박범도, 이상금 외',
    authorsEn: 'H. Jang, J. Park, Beomdo Park, S. Lee, et al.',
    venueKo: '한국통신학회 종합학술발표회',
    venueEn: 'KICS Conference 2025',
    venueShort: 'KICS 2025',
    scope: 'domestic',
    kind: 'conference',
    roleKo: '3저자',
    roleEn: '3rd author',
    isFirstAuthor: false,
    topic: 'quantum-battery',
    dbpiaUrl: dbpiaSearchUrl('비마르코프 노이즈를 활용한 PPO 기반 양자 배터리 충전 프로토콜 최적화'),
    bibtex: `@inproceedings{kics2025nonmarkov,
  title={비마르코프 노이즈를 활용한 PPO 기반 양자 배터리 충전 프로토콜 최적화},
  author={장현석 and 박준성 and 박범도 and 이상금},
  booktitle={한국통신학회 종합학술발표회},
  year={2025}
}`,
  },
  {
    id: 'kics-2025-dba-kmeans',
    year: 2025,
    title: 'DBA K-Means 군집화 알고리즘 기반 화공산업 전력 사용량 이상치 탐지',
    authorsKo: '장현석, 박범도, 강한성, 박선아, 이충호, 허태욱, 이상금',
    authorsEn: 'H. Jang, Beomdo Park, H. Kang, S. Park, C. Lee, T. Heo, S. Lee',
    venueKo: '한국통신학회 동계종합학술발표회 (용평리조트)',
    venueEn: 'KICS Winter Conference 2025',
    venueShort: 'KICS 2025',
    scope: 'domestic',
    kind: 'conference',
    roleKo: '2저자',
    roleEn: '2nd author',
    isFirstAuthor: false,
    topic: 'scientific-ml',
    url: 'https://github.com/beomdo-park/Portfolio/tree/main/2025/0205_0207_KICS_Conference',
    urlLabel: 'Slides',
    dbpiaUrl: dbpiaSearchUrl('DBA K-Means 군집화 알고리즘 기반 화공산업 전력 사용량 이상치 탐지'),
    bibtex: `@inproceedings{kics2025dbakmeans,
  title={DBA K-Means 군집화 알고리즘 기반 화공산업 전력 사용량 이상치 탐지},
  author={장현석 and 박범도 and 강한성 and 박선아 and 이충호 and 허태욱 and 이상금},
  booktitle={한국통신학회 동계종합학술발표회},
  year={2025}
}`,
  },
];

const normTitle = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const ordinalEn = (n: number) => {
  const tail = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${tail} author`;
};

function topicOf(title: string): ResearchTopic {
  if (/양자 ?배터리|quantum batter|OQB|open quantum/i.test(title)) return 'quantum-battery';
  if (/QEC|오류 ?정정|표면 ?부호|surface code|decoder|디코더|LDPC/i.test(title)) return 'qec';
  return 'scientific-ml';
}

/** A paper that is in the README but has no hand-kept details yet. */
function fromReadme(r: ReadmePaper): Publication {
  const tag = r.venueTag.replace(/\s*\(.*\)$/, '').trim();
  const domestic = /^(IEIE|KICS|KIPS|KIISE)\b/.test(tag);
  const kind: PublicationKind = /workshop/i.test(r.venueTag)
    ? 'workshop'
    : /IEEE|Energies|Journal|Transactions/i.test(r.venueTag) || r.tags.some((t) => t === 'SCIE' || t === 'ESCI')
      ? 'journal'
      : 'conference';
  const venue = r.venue || r.venueTag;
  const key = `${normTitle(r.title).slice(0, 24) || 'paper'}${r.year}`;
  return {
    id: `readme-${r.year}-${normTitle(r.title).slice(0, 32)}`,
    year: r.year,
    title: r.title,
    authorsKo: r.authors,
    authorsEn: r.authors,
    venueKo: venue,
    venueEn: venue,
    venueShort: /\d/.test(tag) ? tag : `${tag} ${r.year}`,
    scope: domestic ? 'domestic' : 'international',
    kind,
    roleKo: `${r.role}저자`,
    roleEn: ordinalEn(r.role),
    isFirstAuthor: r.role === 1,
    indexing: r.tags.find((t) => t === 'SCIE' || t === 'ESCI'),
    awardKo: r.award,
    awardEn: r.award,
    topic: topicOf(r.title),
    url: r.url,
    urlLabel: r.url ? 'Link' : undefined,
    dbpiaUrl: domestic ? dbpiaSearchUrl(r.title) : undefined,
    bibtex: `@${kind === 'journal' ? 'article' : 'inproceedings'}{${key},
  title={${r.title}},
  author={${r.authors}},
  ${kind === 'journal' ? 'journal' : 'booktitle'}={${venue}},
  year={${r.year}}
}`,
  };
}

/**
 * The README decides which papers and patents are listed; details fill in what it does not say.
 * Within a year, papers new in the README come first, then known ones in their hand-kept order.
 */
function mergeWithReadme(details: Publication[]): Publication[] {
  const byTitle = new Map(details.map((d) => [normTitle(d.title), d]));
  const order = new Map(details.map((d, i) => [d.id, i]));
  const merged: Publication[] = README.papers.map((r) => {
    const d = byTitle.get(normTitle(r.title));
    if (!d) return fromReadme(r);
    const url = r.url ?? d.url;
    return {
      ...d,
      year: r.year,
      title: r.title,
      roleKo: `${r.role}저자`,
      roleEn: ordinalEn(r.role),
      isFirstAuthor: r.role === 1,
      indexing: r.tags.find((t) => t === 'SCIE' || t === 'ESCI') ?? d.indexing,
      url,
      urlLabel: url === d.url ? d.urlLabel : 'Link',
    };
  });
  for (const r of README.patents) {
    const d = byTitle.get(normTitle(r.title));
    merged.push(
      d
        ? { ...d, year: r.year, title: r.title }
        : {
            id: `readme-patent-${r.number}`,
            year: r.year,
            title: r.title,
            authorsKo: r.inventors,
            authorsEn: r.inventors,
            venueKo: `대한민국 등록특허 제${r.number}호 (${r.date} 등록${r.holder ? `, ${r.holder}` : ''})`,
            venueEn: `Korean Patent No. ${r.number} (granted ${r.date})`,
            venueShort: '등록특허',
            scope: 'domestic',
            kind: 'patent',
            roleKo: r.share ? `공동발명자 (기여도 ${r.share}%)` : '공동발명자',
            roleEn: r.share ? `Co-inventor (${r.share}%)` : 'Co-inventor',
            isFirstAuthor: false,
            topic: topicOf(r.title),
            bibtex: `@misc{patent${r.number.replace(/\D/g, '')},
  title={${r.title}},
  author={${r.inventors}},
  note={Korean Patent ${r.number}},
  year={${r.year}}
}`,
          },
    );
  }
  const listed = new Set([...README.papers, ...README.patents].map((r) => normTitle(r.title)));
  const dropped = details.filter((d) => !listed.has(normTitle(d.title))).map((d) => d.id);
  if (dropped.length) console.warn(`[readme] publications kept in publications.ts but not in the README (not shown): ${dropped.join(', ')}`);
  const known = (p: Publication) => order.get(p.id) ?? -1;
  return merged.sort((a, b) => b.year - a.year || known(a) - known(b));
}

export const PUBLICATIONS: Publication[] = mergeWithReadme(PUBLICATION_DETAILS);

export const PUB_STATS = {
  totalPapers: PUBLICATIONS.filter((p) => p.kind !== 'patent').length,
  firstAuthor: PUBLICATIONS.filter((p) => p.kind !== 'patent' && p.isFirstAuthor).length,
  international: PUBLICATIONS.filter((p) => p.kind !== 'patent' && p.scope === 'international').length,
  domestic: PUBLICATIONS.filter((p) => p.kind !== 'patent' && p.scope === 'domestic').length,
  scie: PUBLICATIONS.filter((p) => p.indexing === 'SCIE').length,
  grantedPatents: PUBLICATIONS.filter((p) => p.kind === 'patent').length,
};
