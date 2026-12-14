# 프로필 README 연동

사이트의 논문, 특허, 활동, 수상 목록은 GitHub 프로필 README(beomdo-park/beomdo-park)를 따릅니다.
README를 고쳐 push하면 프로필 저장소의 `update-stats.yml`이 이 저장소에 신호(repository_dispatch)를 보내고, `.github/workflows/readme-sync.yml`이 README를 받아 와서 바뀐 내용이 있으면 검사와 빌드를 거쳐 이 폴더에 커밋합니다. 그 커밋이 Cloudflare 배포를 일으킵니다. 신호가 빠질 때를 대비해 하루 한 번(한국 시각 03:17)도 확인합니다. 신호에는 프로필 저장소 Secret `SITE_SYNC_TOKEN`(이 저장소의 Contents 쓰기 권한만 있는 fine-grained 토큰)이 필요합니다.

- `profile-readme.md`: 마지막으로 통과한 README 사본
- `profile-readme.json`: 그 사본을 `scripts/readme-sync.mjs`가 바꾼 데이터 (손으로 고치지 않음)
- 지금 바로 맞추기: `pnpm readme:sync` 뒤 커밋, 또는 Actions 탭에서 Sync profile README 수동 실행

## README에서 읽는 줄

| README 구역 | 줄 모양 |
|---|---|
| `## Research Timeline` 아래 `` ### `2026` `` | `- 배지 **제목** ...` 다음 줄에 `  <sub>저자 · 학회 · `1st author`</sub>` |
| `### Co-authored Papers` | `**2026**` 줄 아래 `- 배지 제목 · `4th`` (링크는 `[제목](주소)`) |
| `### Patent` | `**제목**`, `등록번호 N (YYYY.MM.DD) · 출원 N · 기관 · 기여도 N%`, `발명자: ...` 세 줄 |
| `## Experience & Activities` | `| 기간 | 활동 | 내용 | 기관 |` 표 |
| `## Awards & Certifications` | `- 🏆 **제목**: 내용 <sub>(YYYY.MM)</sub>` (📊 대회, 🪪 자격) |

모양이 틀린 줄이 하나라도 있으면 그 판은 반영하지 않고 Actions 실행이 실패로 남습니다. 사이트는 직전 판을 그대로 보여 줍니다.

## README에 없는 정보

- 논문: `src/data/publications.ts`의 `PUBLICATION_DETAILS`가 BibTeX, DBpia 링크, 영어 학회명, 분야, 대표 논문 표시를 제목으로 붙입니다. 연도, 제목, 저자 순서, 링크는 README가 우선입니다. 상세가 없는 새 논문도 목록에 바로 나오고 BibTeX는 자동으로 만들어집니다.
- 활동과 수상: `src/data/profile.ts`의 항목이 `readme:` 제목으로 README 줄에 붙어 문구와 영어를 줍니다. 기간과 날짜, 순서는 README를 따릅니다.
- README에서 제목을 바꾸면 그 상세가 떨어집니다. 빌드 로그에 `[readme] ... not in the README` 경고가 나오면 상세 쪽 제목도 같이 고칩니다.
