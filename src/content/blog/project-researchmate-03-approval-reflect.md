---
title: '[2026 ABC 프로젝트 멘토링 16기] 프로젝트 3주차 - 승인 카드와 원고 반영'
description: PI가 승인한 버전만 승인한 내용 그대로 원고에 커밋되게 만들었습니다. 근거가 붙은 섹션 패치, 해시로 버전을 고정하는 승인 카드,
  원고 반영의 세 단계, CLI로 확인한 결과와 만들면서 고친 두 곳을 기록했습니다.
pubDate: '2026-12-14'
author: Beomdo Park
categories:
- ABC프로젝트멘토링
- 유클리드소프트
- 고용노동부
- 대한상공회의소
- 미래내일일경험사업
- AI에이전트
tags:
- ABC프로젝트멘토링
- 유클리드소프트
- 고용노동부
- 대한상공회의소
- 미래내일일경험사업
- 승인워크플로
- Git
- MariaDB
- 백엔드
- 연구자동화
lang: ko
draft: false
series: ResearchMate
seriesOrder: 3
heroImage: /blog-assets/project-researchmate-03-approval-reflect/card-state.svg
---

> ABC 프로젝트 멘토링 16기 ResearchMate의 세 번째 기술노트입니다. 지난 글은 <a class="link-quiet" href="/blog/project-researchmate-02-schema-backend/">2주차, 스키마와 백엔드 뼈대</a>입니다. 그사이 중간결과보고서를 제출했고, 이번 글은 보고서에 짧게 적은 PI 승인과 원고 반영을 자세히 다룹니다.

> [!NOTE] 이번 주에 한 일
> **PI가 승인한 버전만, 승인한 내용 그대로 원고에 커밋되게 만들었습니다.**
>
> - 섹션 패치의 새 문장에는 PI가 승인한 근거만 붙습니다. 근거가 없는 문장은 차단 목록으로 빠집니다.
> - 승인 카드는 요청한 버전을 해시로 기록합니다. 요청 뒤에 버전이 바뀌면 승인이 거부됩니다.
> - 승인하면 같은 명령 안에서 원고 저장소의 main에 커밋되고, 반영된 문장마다 승인 결정까지 거슬러 올라갈 수 있습니다.
> - 이 범위의 테스트 118개가 통과합니다. 화면은 아직 없습니다.

## 시작 전에, 해시란

이번 글의 규칙은 대부분 해시를 비교해서 동작합니다. 아는 내용이면 <a class="link-quiet" href="#1-지난주에-남긴-것">1절로 넘어가도 됩니다</a>.

해시 함수는 길이가 제각각인 데이터를 정해진 길이의 값으로 바꿉니다. ResearchMate가 쓰는 SHA-256은 어떤 입력이든 16진수 64자리를 냅니다. 입력이 같으면 결과도 늘 같고, 한 글자만 달라도 결과가 완전히 달라집니다. 그래서 두 글이 같은지 확인할 때 글 전체 대신 해시 두 개를 비교하면 됩니다.

아래는 낱말 하나만 다른 두 문장의 해시입니다.

```text
$ printf 'We compare against two baselines.\n' | sha256sum
4e638c7f4555baa59cdbc7794b7785eb54c60098ef4062e677f272ea54ce0a73  -
$ printf 'We compare against three baselines.\n' | sha256sum
78164ffffc7e4b9cab8eb325c491a064d0fb448886633793417cb0024c354908  -
```

ResearchMate는 섹션 패치 본문의 해시를 세 곳에서 씁니다.

1. 패치를 저장할 때 섹션 본문의 해시를 `section_patch.patch_hash` 컬럼에 기록합니다.
2. 승인을 요청하면 승인 카드가 그 값을 `approval_card.target_hash` 컬럼에 기록합니다.
3. PI가 승인할 때와 원고에 커밋할 때 DB가 카드의 해시를 지금 최신 버전의 해시와 비교합니다. 다르면 거부합니다.

`patch_hash` 값은 git에 저장된 패치 본문을 `sha256sum`으로 계산한 값과 같습니다.

```text
$ scripts/rm patch show 1 --as ana@example.org | jq -r .patch.patch_hash
8d7c69ab3a4c59f8a62ebb3ed8266f27c9bb7e849c5210dc96528cb38ca00e04
$ git show rm/sections-related.tex/v1:sections/related.tex | sha256sum
8d7c69ab3a4c59f8a62ebb3ed8266f27c9bb7e849c5210dc96528cb38ca00e04  -
```

## 1. 지난주에 남긴 것

지난 글에서 정책을 확정한 뒤에도 G7과 G9가 작업을 막고 있었고, 둘 다 승인 쪽 게이트라 이번 글로 미뤘습니다.

- G7은 프로젝트에 PI가 승인한 근거가 하나도 없다는 뜻입니다. 2절의 주제 채택 카드를 승인하면 해제됩니다.
- G9는 조회한 사람이 PI가 아니면 게이트 목록에 들어갑니다. 연구원 Ana에게는 계속 보이고 PI Pat이 조회하면 빠집니다. 결정을 막는 규칙은 3절에서 다룹니다.

지난 글 끝에 적은 자기 승인 문제는 이번 주에도 막지 않았고 6절에 다시 적었습니다.

이 글의 출력은 모두 빈 스키마에서 CLI를 순서대로 실행해 얻었습니다. 사용자는 연구원 Ana와 PI Pat 두 명이고 모델은 규칙으로 답하는 시연용 모델(`demo-rules`) 하나입니다.

## 2. 근거가 붙은 섹션 패치

프로젝트마다 원고용 git 저장소를 두고 섹션은 그 안의 파일로 관리합니다. 섹션 패치는 섹션 한 개의 새 버전입니다. 패치의 문장마다 근거가 붙고, PI가 승인한 근거만 쓸 수 있습니다.

이번 시연의 근거 후보는 연구 공백 분석 모듈이 찾은 문헌의 DOI 다섯 개이고, 모듈 자체는 이 글에서 다루지 않습니다. 주제 채택 카드를 승인하기 전에는 다섯 개 모두 `approved: false`였고 G7이 작업을 막고 있었습니다. Pat이 카드를 승인하자 다섯 개가 모두 `approved: true`가 되고 G7이 해제됐습니다.

초안을 만들면 기존 문장은 `keep`, 새 문장은 `add`, 지운 문장은 `del`로 나뉩니다. `add` 문장에는 승인된 근거가 하나 이상 있어야 합니다. 연구원이 문장 목록을 고쳐 올리면 그 목록으로 새 버전이 생기고 새 문장마다 다음 기준을 적용합니다.

| 새 문장 | 처리 |
| --- | --- |
| 승인된 근거가 붙은 문장 | 본문에 들어갑니다 |
| 근거가 없는 문장 | G8로 차단 목록에 남습니다 |
| 승인되지 않은 근거만 붙은 문장 | G7로 차단 목록에 남습니다 |

v1의 문장 일곱 개(기존 문장 2, 새 문장 5)에 근거 없는 문장 하나와 승인되지 않은 DOI를 단 문장 하나를 더해 올린 결과입니다. 첫 줄은 새로 생긴 버전 번호입니다.

```text
$ scripts/rm patch revise 1 --file sentences.json --as ana@example.org \
    | jq -c '.patch.version_no, (.blocked[] | {sentence_no, gate, text})'
2
{"sentence_no":8,"gate":"G8","text":"Our decoder is 40 percent faster than the baseline."}
{"sentence_no":9,"gate":"G7","text":"A recent preprint reports a lower threshold."}
```

차단된 두 문장은 v2의 본문에 들어가지 않습니다. 그래서 **v2의 본문은 v1과 같고 해시도 `8d7c69ab`로 같습니다.** 같은 규칙이 DB 트리거에도 있어서 백엔드를 거치지 않고 근거 없는 `add` 문장을 본문에 포함되는 문장으로 넣으려 해도 G8로 거부됩니다.

패치는 main을 건드리지 않고 저장됩니다. 버전마다 `rm/<섹션>/v<N>` 브랜치에 커밋 하나를 만듭니다. 브랜치는 같은 이름으로 다시 쓰일 수 있어서, 커밋마다 이름이 바뀌지 않는 참조 `refs/rm/patches/<커밋>`도 함께 남깁니다. 원고 작업 폴더와 main은 승인 전까지 그대로입니다.

## 3. 승인 카드

승인 카드는 승인 요청 한 건입니다. 종류는 주제 채택, 대규모 탐색, 통계 결과, 원고 반영 넷이고 이 글은 주제 채택과 원고 반영을 다룹니다. 카드의 상태는 테이블에 저장하지 않고 뷰 `v_card_status`가 결정과 커밋, 근거 연결 수, 해시를 바탕으로 조회할 때마다 계산합니다.

![승인 카드의 다섯 상태와 바뀌는 조건](/blog-assets/project-researchmate-03-approval-reflect/card-state.svg)

그림 1. 원고 반영 카드만 approved에서 머물고, 다른 종류는 승인하면 바로 reflected입니다.

결정은 트리거 `trg_decision_bi`와 제약 조건이 검사합니다. 아래 다섯 경우는 결정이 저장되지 않습니다.

| 결정이 거부되는 경우 | 응답 | code |
| --- | --- | --- |
| PI가 아닌 멤버가 결정 | 403 | G9 |
| 근거가 빠진 항목이 있는 카드를 승인 | 409 | G10 |
| 요청 뒤 대상의 버전이 바뀐 카드를 승인 | 409 | Q7 |
| 사유 없이 반려 | 422 | chk_decision_reason |
| 이미 결정된 카드에 다시 결정 | 409 | uq_decision_card |

`chk_`와 `uq_`로 시작하는 code는 DB 제약 조건 이름이 그대로 나온 것입니다. Q7은 G로 시작하는 게이트와 따로 세는 규칙 코드입니다. 카드 하나에 결정은 하나라서, 반려된 뒤에 다시 승인받으려면 새 카드를 요청합니다. 시연에서 Ana가 v2로 요청한 카드 APV-0002를 직접 승인하려 하자 G9로, Pat이 사유 없이 반려하려 하자 `chk_decision_reason`으로 거부됐습니다.

### 요청 뒤에 버전이 바뀐 카드

APV-0002를 요청한 뒤 Ana가 근거가 붙은 문장 하나를 더해 v3를 저장했습니다. 카드에는 v2의 해시 `8d7c69ab`가 남아 있고 최신 버전의 해시는 v3의 `a3be4fbd`로 바뀝니다.

![카드의 해시와 최신 버전의 해시가 달라져 승인이 거부되는 과정](/blog-assets/project-researchmate-03-approval-reflect/stale-card.gif)

그림 2. 해시는 앞 8자리만 표시했습니다.

v3를 저장한 뒤 APV-0002를 조회하고 승인한 결과입니다.

```text
$ scripts/rm card show 2 --as pat@example.org \
    | jq -c '{card_code, card_status, block_reason}'
{"card_code":"APV-0002","card_status":"blocked","block_reason":"STALE"}
$ scripts/rm card decide 2 --decision approve --as pat@example.org \
    | jq -c '.error | {code, message}'
{"code":"Q7","message":"요청 이후 대상이 바뀌어 이 카드는 승인할 수 없습니다. 새 카드로 다시 요청하세요"}
```

이렇게 요청 뒤 대상이 바뀐 카드를 낡은 카드(STALE)라고 부릅니다. 이 검사가 없으면 PI가 카드를 확인한 뒤 연구원이 패치를 고쳤을 때 PI가 본 것과 다른 본문이 승인됩니다. 낡은 카드도 반려는 가능해서 Pat이 사유를 적어 APV-0002를 반려했고, Ana가 v3로 새 카드 APV-0003을 요청했습니다. **APV-0003의 근거 연결은 새 문장 6개 가운데 6개입니다.**

## 4. 원고 반영의 세 단계

원고 반영 카드를 승인하면 같은 명령 안에서 반영까지 이어집니다. 반영은 git과 DB를 함께 바꾸는 일이라 순서를 정해 두었습니다.

![커밋 객체, 커밋 기록, main 이동 순서로 진행되는 원고 반영](/blog-assets/project-researchmate-03-approval-reflect/reflect-order.gif)

그림 3. 위는 원고 저장소, 아래는 DB입니다.

1. 먼저 세 가지를 확인합니다. 작업 폴더에 저장하지 않은 수정이 없는지(`WORKTREE_DIRTY`), 저장된 본문의 해시가 카드의 해시와 같은지, 패치를 만든 뒤 main의 그 섹션이 바뀌지 않았는지(`BASE_MOVED`)입니다. 그다음 main 위에 승인된 본문을 얹은 커밋 객체를 만듭니다. main은 아직 이동하지 않습니다.
2. `manuscript_commit` 테이블에 행을 추가합니다. 트리거 `trg_commit_bi`가 승인 결정인지(G11)와 커밋하려는 해시가 승인한 해시와 같은지(Q7)를 검사합니다.
3. main을 새 커밋으로 이동합니다. `git update-ref refs/heads/main <새 커밋> <이전 커밋>`처럼 이전 값을 함께 주면 git은 main이 아직 그 커밋일 때만 이동합니다. 그사이 main이 바뀌었으면 실패합니다. 반영은 결정과 같은 트랜잭션 안의 저장점(SAVEPOINT)에서 실행되어, 이때 2단계에서 추가한 행도 롤백되고 승인 결정만 남습니다.

1단계와 2단계에서 실패하면 main은 그대로입니다. main을 이동하는 일은 맨 마지막에 한 번만 하고, 반영 함수 안에서는 이동한 뒤에 실패할 수 있는 코드를 두지 않았습니다. **세 단계 가운데 어디에서 멈춰도 DB 기록 없이 main에 들어간 커밋이 생기지 않게 하려는 순서입니다.** 반영 함수가 끝난 뒤의 실패는 6절에 적었습니다.

원고 작업 폴더의 섹션 파일에 한 줄을 써 둔 상태에서 APV-0003을 승인한 결과입니다.

```text
$ echo '% local edit' >> sections/related.tex
$ scripts/rm card decide 3 --decision approve --as pat@example.org \
    | jq -c '{card_code, card_status, reflect_error}'
NOT_REFLECTED: card 3 is approved but was not reflected: 원고 작업 폴더에 저장하지 않은 수정이 있습니다; retry with: card reflect 3
{"card_code":"APV-0003","card_status":"approved","reflect_error":"원고 작업 폴더에 저장하지 않은 수정이 있습니다"}
$ git log --oneline main
2d59d98 Import manuscript
$ git checkout -- sections/related.tex
$ scripts/rm card reflect 3 --as pat@example.org | jq -c '{card_code, card_status}'
{"card_code":"APV-0003","card_status":"reflected"}
$ git log --oneline main
68b4038 APV-0003 related.tex v3 (decision 3)
2d59d98 Import manuscript
```

승인 결정은 저장되고 main은 그대로였습니다. 작업 폴더의 수정을 버리고 `card reflect`로 다시 반영하자 main에 커밋이 하나 늘었습니다. 이 확인이 없으면 main이 이동한 뒤 작업 폴더에는 이전 본문이 남고, 다음에 누군가 그 상태로 커밋하면 반영이 되돌아갑니다.

DB 쪽 검사는 백엔드를 거치지 않아도 동작합니다. Pat이 반려한 결정(2번)으로 `manuscript_commit`에 행을 직접 넣으면 `ERROR 1644 (45000): G11: PI 승인 전에는 반영되지 않습니다`로 거부됩니다.

### 커밋에서 승인까지 거슬러 올라가기

반영된 커밋에서 시작해 1주차에 설계한 역추적을 실행했습니다. 첫 줄은 커밋에 든 새 문장 수와 승인에 닿지 않는 문장 수(`missing`)이고, 둘째 줄은 첫 문장의 근거 하나를 따라간 결과입니다.

```text
$ SHA=$(git rev-parse main)
$ scripts/rm trace commit $SHA --as ana@example.org \
    | jq -c '{card: .card.card_code, decided_by: .decision.decided_by,
              sentences: (.sentences | length), missing}'
{"card":"APV-0003","decided_by":"P**","sentences":6,"missing":0}
$ scripts/rm trace commit $SHA --as ana@example.org \
    | jq -c '.sentences[0].evidence[0] | {ref, approvals: [.approvals[].card_code],
              model: .run.model_name, policy_version: .policy.version_no}'
{"ref":"doi:10.48550/arxiv.2301.00001","approvals":["APV-0001"],"model":"demo-rules","policy_version":1}
```

**반영된 새 문장 6개가 모두 PI 승인까지 닿았습니다(`missing` 0).** 문장 하나의 근거를 따라가면 그 근거를 승인한 주제 채택 카드 APV-0001, 문장을 만든 모델, 그때의 정책 버전이 나옵니다.

## 5. 만들면서 고친 두 곳

두 곳 모두 구현 뒤 코드 검토에서 찾았습니다.

### 이전 버전에 낸 카드가 최신 해시를 받던 문제

v3가 있는데 v2로 승인을 요청하면 카드가 v3의 해시를 받았습니다. 카드를 만드는 코드가 해시를 대상의 최신 버전에서 계산해 넣었기 때문입니다. 트리거는 최신 해시와 카드의 해시를 비교하는데 둘이 늘 같아서 이 카드는 낡은 카드로 보이지 않았고 승인할 수 있었습니다. 카드는 v2를 가리키고 해시는 v3의 것이라 근거 연결 수 검사(G10)와 해시 검사가 서로 다른 버전을 보게 됩니다.

카드 네 종류 모두 요청한 대상 자신의 해시를 읽도록 바꿨습니다. 아래는 원고 반영 카드 부분만 줄인 코드입니다.

```python
# 수정 전: 대상의 최신 버전 해시
target_hash = scalar(conn, "SELECT target_current_hash(:t, :g, :c, :u, :p)", ...)
# 수정 후: 요청한 버전 자신의 해시
target_hash = scalar(conn, "SELECT patch_hash FROM section_patch WHERE patch_id = :t",
                     t=target_id)
```

비교 규칙은 트리거에 그대로 두고 파이썬에는 다시 쓰지 않았습니다. 수정 후에는 v3가 있는 상태에서 v2로 요청하면 트리거가 `Q7: 요청한 판본이 최신 판본이 아닙니다`로 거부합니다. DB 메시지 속 판본은 버전과 같은 말입니다.

### 한 항목에 여러 문장을 넣으면 근거 하나로 들어가던 문제

패치를 고칠 때 올리는 문장 목록의 한 항목에 여러 문장을 넣으면, 근거 하나만 붙여도 전부 본문에 들어갔습니다. 문장마다 근거를 요구하는 규칙이 실제로는 항목마다 적용되고 있었습니다.

기존 문장이 아닌 항목은 문장 분리기로 나눠 보고 두 문장 이상이면 거부하도록 바꿨습니다. `Decoders are fast. They beat every baseline.`을 한 항목으로 올리면 이제 422 `one_sentence_per_item`(한 항목에는 한 문장만 넣을 수 있습니다)으로 거부되고 새 버전도 생기지 않습니다.

## 6. 아직 안 된 것

- 화면은 없습니다. 승인된 근거가 없을 때 버튼을 비활성으로 두는 것 같은 화면 쪽 요구사항은 확인하지 않았습니다.
- 사유 없는 반려는 거부되지만 응답 메시지가 제약 조건 이름(`chk_decision_reason`)을 그대로 보입니다. 지난주에 적은 CHECK 위반 메시지와 같은 문제입니다.
- 지난주에 적은 자기 승인 문제를 아직 막지 않았습니다. 연구원이 API로 프로젝트를 만들며 자기 역할을 PI로 고르면 자기 카드를 승인할 수 있습니다.
- 반영 함수가 끝난 뒤 같은 요청의 다른 작업이 실패해 트랜잭션이 취소되면 결정과 커밋 기록은 사라지고 main은 이동한 채 남습니다. 코드를 읽어 찾은 경우이고 아직 재현하지 않았습니다.

다음 글에서는 실제 연구실 원고 저장소에 시범 적용한 과정을 적겠습니다.
