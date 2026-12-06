---
title: '[2026 ABC 프로젝트 멘토링 16기] 프로젝트 2주차 - 스키마와 백엔드 뼈대'
description: 규칙은 DB가 지키고 백엔드는 DB의 거부를 그대로 전달하게 만들었습니다. FastAPI 백엔드 뼈대와 프로젝트, 정책 API,
  CLI로 확인한 흐름, 만들면서 고친 세 곳(LPAD 표시용 코드, 게이트 이벤트 중복, ERROR 1267)을 기록했습니다.
pubDate: '2026-12-06'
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
- 백엔드
- FastAPI
- MariaDB
- 데이터베이스설계
- 연구자동화
lang: ko
draft: false
series: ResearchMate
seriesOrder: 2
heroImage: /blog-assets/project-researchmate-02-schema-backend/request.svg
---

> ABC 프로젝트 멘토링 16기 ResearchMate의 두 번째 기술노트입니다. 지난 글은 <a class="link-quiet" href="/blog/project-researchmate-01-design-first/">1주차, 연구 검증 플랫폼 설계</a>입니다.

> [!NOTE] 이번 주에 한 일
> **규칙은 DB가 지키고 백엔드는 DB의 거부를 그대로 전달하게 만들었습니다.**
>
> - 지난주에 검증한 설계 DDL 위에 FastAPI 백엔드 뼈대와 프로젝트, 정책 API를 올렸습니다.
> - CLI에서 프로젝트 생성부터 정책 확정까지 실행해 확인했습니다. 이 범위의 테스트 80개가 통과합니다.
> - 만들면서 세 곳을 고쳤습니다. 표시용 코드 중복, 게이트 이벤트 중복, DB 연결 설정의 ERROR 1267입니다.
> - 화면은 아직 없습니다.

## 시작 전에, DDL이란

본문에 DDL이라는 말이 계속 나와서 이것부터 풀고 갑니다. 아는 내용이면 <a class="link-quiet" href="#1-지난주에-남긴-것">1절로 넘어가도 됩니다</a>.

SQL은 하는 일에 따라 나눠 부릅니다. 구조를 만드는 문장이 DDL(Data Definition Language)입니다. 만들어진 테이블에 행을 추가하고 수정하는 문장은 DML(Data Manipulation Language)이라고 부릅니다.

| 구분 | 하는 일 | 대표 문장 |
| --- | --- | --- |
| DDL | 테이블, 뷰, 트리거 같은 구조를 만들고 바꿈 | `CREATE`, `ALTER`, `DROP` |
| DML | 행을 추가, 수정, 삭제, 조회 | `INSERT`, `UPDATE`, `DELETE`, `SELECT` |

지난주에 검증했다고 한 설계 DDL은 이런 문장을 모아 둔 파일 하나입니다. 이 파일을 빈 데이터베이스에 실행하면 테이블 35개, 뷰 18개, 트리거 42개가 만들어집니다. 이렇게 만들어진 구조 전체를 스키마라고 부릅니다.

아래는 3절에 나오는 정책 테이블의 DDL을 줄여 옮긴 것입니다. 번호를 붙인 다섯 줄만 보면 됩니다.

```sql
CREATE TABLE IF NOT EXISTS project_policy (
  policy_id        BIGINT        NOT NULL AUTO_INCREMENT,
  project_id       BIGINT        NOT NULL,
  version_no       INT           NOT NULL,
  cost_cap         DECIMAL(12,2) NOT NULL,                      -- (1)
  max_iterations   INT           NOT NULL,
  policy_state     VARCHAR(10)   NOT NULL DEFAULT 'draft',
  -- (컬럼과 제약 조건 일부 생략)
  CONSTRAINT pk_project_policy PRIMARY KEY (policy_id),
  CONSTRAINT fk_policy_project FOREIGN KEY (project_id)
    REFERENCES project (project_id),                            -- (2)
  CONSTRAINT uq_policy_version UNIQUE (project_id, version_no), -- (3)
  CONSTRAINT chk_policy_cost_cap CHECK (cost_cap > 0)           -- (4)
);

CREATE OR REPLACE TRIGGER trg_policy_bu                         -- (5)
  BEFORE UPDATE ON project_policy FOR EACH ROW
BEGIN
  IF OLD.policy_state = 'confirmed' THEN
    CALL p_reject('H1', '확정된 정책 판본은 변경할 수 없습니다. 새 판본을 만드세요');
  END IF;
END
```

1. NOT NULL. 비용 상한(`cost_cap`)을 비워 둔 행은 추가할 수 없습니다.
2. 외래 키. 실제로 있는 프로젝트의 정책만 만들 수 있습니다.
3. 유니크 키. 한 프로젝트에 같은 버전 번호가 둘일 수 없습니다.
4. CHECK. 비용 상한은 0보다 커야 합니다.
5. 트리거. 행을 수정하려 할 때 DB가 자동으로 실행하는 코드입니다. 여기서는 확정된 정책을 수정하려 하면 오류를 내서 그 변경을 취소합니다.

1에서 4처럼 DB가 컬럼 값에 거는 규칙을 제약 조건이라고 부릅니다. 코드 속 오류 메시지의 판본은 버전과 같은 말입니다. 나머지 용어는 본문에서 처음 나올 때 풀었고 전체 용어 표는 글 끝 부록에 모았습니다.

## 1. 지난주에 남긴 것

지난 글 끝에 캔버스와 설계 문서가 어긋난 곳을 적어 두었습니다. 구현을 시작하려면 먼저 정해야 해서 다음과 같이 정리했습니다.

| 남아 있던 것 | 이번 주에 정한 것 |
| --- | --- |
| 캔버스의 스택은 FastAPI에 SQLite 또는 PostgreSQL, DDL 검증은 MariaDB | Python 3.12, FastAPI, MariaDB 12.1.2. ORM 없이 SQL을 직접 씁니다 |
| 캔버스에 추가한 플랫폼 관리자 역할 | 역할은 연구원과 PI(연구책임자) 둘만 둡니다. 계정과 모델 목록은 CLI(명령줄 도구)로 넣습니다 |
| 캔버스에서 정한 기본값(비용 상한 20달러, 최대 반복 횟수 5회) | 스키마에 기본값을 넣지 않았습니다. 둘 다 필수 입력이고 0보다 커야 합니다 |

MariaDB로 정한 이유는 둘입니다. 지난주에 검증을 마친 DDL이 MariaDB 문법이고 팀에 배정된 실습 DB가 같은 버전입니다. ORM은 테이블을 코드의 객체로 다루게 해 주는 도구인데 쓰지 않았습니다.

역할과 기본값은 캔버스 값을 스키마에 반영하려던 지난주 계획과 달라졌습니다. 구현의 기준으로 삼은 기능 명세(요구사항 56건)는 캔버스를 고치기 전의 설계 문서에서 나왔습니다. 이 명세는 역할을 둘로 두고 비용 상한과 최대 반복 횟수를 기본값 없는 필수 입력으로 정해 두었습니다. 이번 주에는 그 기준을 그대로 따랐습니다.

## 2. 백엔드 뼈대

위 예시에서 본 것처럼 규칙은 이미 스키마에 들어 있습니다. 비용 상한이 0보다 커야 한다는 것도, 확정된 정책을 수정할 수 없다는 것도 DB가 거부합니다. 그래서 백엔드는 얇게 만들었습니다.

- 요청 하나가 트랜잭션 하나입니다. 트랜잭션은 여러 SQL을 하나로 묶은 단위이고 전부 반영되거나(커밋) 전부 취소됩니다(롤백).
- 게이트 상태는 뷰에서 읽습니다. 게이트는 조건을 못 채우면 다음 단계로 갈 수 없는 지점이고 G0부터 G11까지 열두 개입니다. 뷰는 이름을 붙여 저장한 SELECT입니다.
- DB가 요청을 거부하면 백엔드는 이를 API 오류 응답으로 변환합니다.

같은 검증을 파이썬 코드에서 다시 구현하지 않습니다.

아래 그림은 같은 요청을 두 번 보낸 모습입니다. 한 번은 비용 상한 20으로, 한 번은 0으로 보냈습니다.

![요청이 통과할 때와 거부될 때의 흐름](/blog-assets/project-researchmate-02-schema-backend/request-flow.gif)

그림 1. 파란 점이 요청입니다. 비용 상한 20은 CHECK를 통과해 커밋되고 비용 상한 0은 DB가 거부해 롤백된 뒤 오류 응답으로 변환됩니다.

DB가 낸 오류 번호에 따라 응답의 상태 코드(HTTP 응답에 붙는 세 자리 숫자)를 정합니다.

| DB 오류 | API 응답 | code에 담는 값 |
| --- | --- | --- |
| 1644, 트리거의 SIGNAL | 409. 권한 쪽(G0, G9, Q1)은 403 | 게이트나 규칙의 코드 |
| 4025, CHECK 위반 | 422 | 제약 조건 이름 |
| 1048과 1364, 필수 값 없음 | 422 | 컬럼 이름 |
| 1062, 중복 키 | 409 | 키 이름 |
| 1264와 1406, 범위나 길이 초과 | 422 | 컬럼 이름 |

트리거는 요청을 거부할 때 `G1: 메시지` 형식의 오류를 냅니다. 백엔드는 앞의 코드만 떼어 내고 메시지와 해제 주체는 `gate_def` 테이블에서 읽습니다. 게이트 메시지를 코드에 다시 적지 않습니다.

오류 응답의 형식은 하나로 고정했습니다. 정책을 확정하기 전에 자동 작업을 요청하면 다음 응답이 옵니다.

```json
{
  "error": {
    "code": "G1",
    "message": "비용 상한과 최대 반복 횟수를 입력해야 실행할 수 있습니다",
    "kind": "gate",
    "release_party": "self",
    "fields": []
  }
}
```

`code`에는 작업을 막은 게이트 코드가 들어가고 `release_party`에는 그 게이트를 해제할 수 있는 주체가 들어갑니다. self는 요청한 본인입니다.

이번 주에 만든 파일은 여섯 묶음입니다.

- `db.py`: 엔진, DB 연결 설정, 요청당 트랜잭션
- `errors.py`: DB의 거부를 API 오류 응답으로 변환
- `auth.py`, `access.py`: 로그인과 권한 확인. 로그인하면 JWT(서명된 토큰)를 받고 이후 요청에 붙여 보냅니다
- `gates.py`: 게이트 상태 조회, 게이트 이벤트 기록
- `storage.py`: 내용 해시로 위치를 정하는 파일 저장소
- `routers/projects.py`, `routers/policies.py`: 프로젝트, 멤버, 접근 요청, 정책 API. 라우터는 주소마다 처리할 함수를 이어 주는 부분입니다

## 3. CLI로 확인한 흐름

화면이 아직 없어서 확인은 CLI에서 했습니다. `scripts/rm`은 서버를 띄우지 않고 API와 같은 코드를 프로세스 안에서 호출합니다. 종료 코드는 0이 통과, 2가 거부, 1이 그 밖의 실패입니다.

확인한 순서는 아래 그림과 같습니다.

![프로젝트 생성부터 정책 v2 확정까지 게이트 G1과 버전의 변화](/blog-assets/project-researchmate-02-schema-backend/policy-gate.gif)

그림 2. 프로젝트를 만들면 G1이 작업을 막고 있고 정책 v1을 확정하면 해제됩니다. 비용 상한을 바꾸면 v1을 수정하지 않고 v2가 생깁니다. 레일은 프로젝트가 다섯 단계 가운데 어디까지 왔는지 보여 주는 진행 표시입니다.

빈 스키마에서 직접 실행한 순서와 결과입니다. 예시의 사용자와 프로젝트는 시연용 가상 데이터입니다.

1. 프로젝트를 만들고 PI를 멤버로 추가했습니다. 표시용 코드는 `PRJ-2026-001`이 붙었고 다른 사용자의 이름과 메일은 `P**`, `***@***.org`처럼 가려져 나옵니다.
2. 정책이 없는 상태를 조회했습니다. 레일은 1단계이고 G1이 작업을 막고 있습니다.
3. 비용 상한을 0으로 보냈습니다. CHECK 제약 조건이 거부했고(`chk_policy_cost_cap`, 종료 코드 2) 행은 남지 않았습니다. 그림 1의 두 번째 경우입니다.
4. 비용 상한 20으로 다시 보냈습니다. v1이 확정되고 G1이 해제되어 레일이 2단계로 넘어갔습니다.
5. 비용 상한을 30으로 바꿨습니다. v1은 그대로 있고 v2가 생겼습니다.

2번과 4번에서 조회한 상태입니다. 첫 줄의 숫자가 레일 단계이고 그 아래가 지금 작업을 막고 있는 게이트입니다.

```text
# 2번, 정책 확정 전
$ scripts/rm status 1 --as ana@example.org \
    | jq -c ".rail.current_step,
             (.gates.gates[] | {gate_code, release_party})"
1
{"gate_code":"G9","release_party":"other"}
{"gate_code":"G1","release_party":"self"}
{"gate_code":"G7","release_party":"other"}

# 4번, 정책 v1 확정 후
$ scripts/rm status 1 --as ana@example.org \
    | jq -c ".rail.current_step, [.gates.gates[].gate_code]"
2
["G9","G7"]
```

확정 뒤에는 G1이 목록에서 빠졌습니다. G9와 G7은 승인 쪽 게이트라 다음 글에서 다룹니다.

5번 뒤에 이력 뷰(`v_policy_change`)를 조회하면 바뀐 항목만 한 행 추가되어 있습니다.

| 버전 | 항목 | 이전 값 | 바뀐 값 |
| --- | --- | --- | --- |
| 1 | cost_cap | 없음 | 20.00 |
| 1 | is_sensitive | 없음 | 0 |
| 1 | max_iterations | 없음 | 30 |
| 2 | cost_cap | 20.00 | 30.00 |

확정된 버전은 DB에서 직접 수정하려 해도 거부됩니다. 맨 위 예시의 트리거 `trg_policy_bu`가 낸 오류이고 삭제도 같은 방식으로 거부됩니다.

```text
UPDATE project_policy SET cost_cap = 99 WHERE policy_id = 1;
ERROR 1644 (45000): H1: 확정된 정책 판본은 변경할 수 없습니다. 새 판본을 만드세요
```

이 흐름은 테스트로도 묶어 두었습니다. 테스트는 실행할 때마다 새 스키마를 만들어 DDL을 적용하고 끝나면 지웁니다. 테스트 이름에는 요구사항 번호를 넣었습니다(`test_fr004_nothing_is_prefilled`). **이번 주 범위의 테스트 80개가 통과합니다.** 백엔드 기본 구조 테스트가 50개이고 프로젝트와 정책 API 테스트가 30개입니다. 확인한 것은 API와 DB의 동작이고 화면은 포함되지 않습니다.

## 4. 만들면서 고친 세 곳

뼈대를 만드는 동안 설계 DDL에서 두 곳, DB 연결 설정에서 한 곳을 고쳤습니다. 설계 DDL(`design/ddbm_ddl.sql`)은 원본으로 그대로 두고 사본인 `backend/sql/schema.sql`을 실제로 적용합니다. 설계와 달라진 곳은 문서 하나(`docs/deviations.md`)에 한 줄씩 적습니다.

### `LPAD`가 자른 표시용 코드

프로젝트에는 `PRJ-2026-001` 같은 표시용 코드가 붙습니다. 순번으로 계산해 채우는 생성 컬럼(GENERATED COLUMN)이고 설계는 `LPAD`로 순번을 세 자리로 채웠습니다. 그런데 MariaDB의 `LPAD`는 값이 지정한 길이보다 길면 잘라 냅니다. `LPAD(1000, 3, '0')`의 결과는 `100`입니다.

순번별로 코드를 적어 보면 다음과 같습니다.

| 순번 | 수정 전 코드 | 수정 후 코드 |
| --- | --- | --- |
| 99 | PRJ-2026-099 | PRJ-2026-099 |
| 100 | PRJ-2026-100 | PRJ-2026-100 |
| 1000 | PRJ-2026-100 | PRJ-2026-1000 |

**수정 전에는 1000번째 프로젝트의 코드가 100번째와 같아집니다.** 채우는 길이를 값의 길이 이상으로 잡아 고쳤습니다.

```sql
-- 수정 전
LPAD(project_seq, 3, '0')
-- 수정 후
LPAD(project_seq, GREATEST(3, CHAR_LENGTH(project_seq)), '0')
```

같은 방식으로 만든 실험 코드(`EXP-`), 승인 카드 코드(`APV-`), 통계 근거 코드(`STAT-`)도 함께 고쳤습니다. 표시용 코드는 화면에 보여 주는 값으로만 쓰고 조회와 조인에는 `project_id` 같은 키를 씁니다.

### 열린 게이트 이벤트의 중복

게이트가 작업을 막기 시작하고 해제된 이력은 `gate_event` 테이블에 쌓입니다. 아직 해제되지 않은 행을 열린 이벤트라고 부릅니다. 같은 프로젝트, 같은 게이트, 같은 대상에 열린 이벤트는 하나여야 합니다. 설계에는 이를 막는 키가 없어서 두 요청이 동시에 같은 게이트를 발견하면 열린 행이 둘 생깁니다.

해제 전에만 값이 있는 생성 컬럼을 추가하고 유니크 키에 넣었습니다.

```sql
open_marker TINYINT AS (IF(released_at IS NULL, 1, NULL)) STORED,
CONSTRAINT uq_gate_event_open
  UNIQUE (project_id, gate_code, subject_ref, open_marker)
```

![수정 전과 수정 후의 게이트 이벤트 행](/blog-assets/project-researchmate-02-schema-backend/gate-event.svg)

그림 3. 유니크 키는 NULL끼리를 서로 다른 값으로 봅니다. 해제된 행은 `open_marker`가 NULL이라 이력으로 여러 건 남고 열린 행은 1이라 하나만 들어갑니다. 열린 행을 하나 더 추가하면 ERROR 1062로 거부됩니다.

두 곳을 고친 스키마에서도 지난주의 검증 스크립트 **70건이 모두 통과합니다.**

### DB 연결 설정의 ERROR 1267

처음에는 DB 연결을 열 때 `SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci`를 실행했습니다. collation은 문자열을 비교하고 정렬하는 규칙입니다. 그러자 뷰의 문자열 컬럼을 값과 비교하는 조회가 실패했습니다.

```sql
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
SELECT COUNT(*) FROM v_gate_status WHERE gate_code = 'G1';
-- ERROR 1267 (HY000): Illegal mix of collations
--   (utf8mb4_uca1400_ai_ci,COERCIBLE) and (utf8mb4_unicode_ci,COERCIBLE)
--   for operation '='
```

원인은 뷰가 만들어질 때의 collation입니다. `v_gate_status`의 `gate_code`는 뷰 안에서 `'G1'` 같은 문자열 상수로 만든 컬럼입니다. 이런 컬럼은 뷰를 만든 세션의 collation을 그대로 가집니다. 스키마는 `SET NAMES utf8mb4`로 적용했고 그때의 collation은 `utf8mb4_uca1400_ai_ci`였습니다.

![collation이 다를 때와 같을 때의 비교](/blog-assets/project-researchmate-02-schema-backend/collation.svg)

그림 4. 세션이 다른 collation을 쓰면 양쪽의 우선순위가 같아 비교가 거부됩니다.

뷰의 문자열 컬럼 **36개 가운데 9개**에서 이 문제가 생겼습니다. DB 연결 설정에서 COLLATE 지정을 빼고 `SET NAMES utf8mb4`만 실행하도록 고친 뒤에는 0건입니다.

DB 연결 설정은 이때 함께 정리했습니다.

| 설정 | 없을 때 생기는 일 |
| --- | --- |
| 엄격 모드(`STRICT_TRANS_TABLES`) | 필수 컬럼을 빠뜨린 INSERT가 기본값으로 저장될 수 있음 |
| `time_zone = '+00:00'` | 기본값으로 들어가는 현재 시각이 UTC가 아니게 됨 |
| 격리 수준 READ COMMITTED | 락을 거는 읽기(locking read)가 오류 1020으로 실패 |

격리 수준은 동시에 실행되는 트랜잭션이 서로의 변경을 언제부터 보는지 정하는 설정입니다. MariaDB 12.1의 기본값은 REPEATABLE READ에 스냅샷 격리가 켜진 상태입니다. 이 상태에서는 트랜잭션이 한 번 읽은 행이 그사이 바뀐 경우 락을 거는 읽기로 다시 읽으면 오류 1020이 납니다. 비용 상한과 게이트 뷰를 조회할 때 가장 최근에 커밋된 값을 읽어야 하기도 해서 READ COMMITTED로 정했습니다.

## 5. 아직 안 된 것

- 화면은 없습니다. 프런트엔드는 공통 컴포넌트 일곱 개와 로그인, 기본 라우팅 구조까지만 만들어 두었고 아직 검토하지 않았습니다. 지난주에 그린 승인 화면도 아직 구현하지 않았습니다.
- 정책을 확정하면 실행 환경에 전달하는 단계가 있습니다. 지금은 정책을 파일로 저장하는 단계까지만 구현했고 Herdr 세션과는 아직 연결하지 않았습니다. 응답의 `herdr_delivery` 값은 delivered로 나오지만 실제 전달은 아닙니다.
- CHECK 위반 응답은 제약 조건 이름(`chk_policy_cost_cap`)을 그대로 보여 줍니다. 사람이 읽을 메시지로는 아직 바꾸지 않았습니다.
- 프로젝트를 만드는 사람이 API로 자기 역할을 PI로 고를 수 있습니다. 이 경우 자기 요청을 스스로 승인할 수 있는데 어떻게 막을지 정하지 않았습니다.

다음 글에서는 승인 카드와 원고 반영 쪽을 적겠습니다.

## 부록. 용어 표

본문과 예시 코드에 나온 용어를 한곳에 모았습니다.

DB 쪽 용어입니다.

| 용어 | 뜻 |
| --- | --- |
| DDL | 테이블, 뷰, 트리거 같은 구조를 만들고 바꾸는 SQL |
| DML | 행을 추가, 수정, 삭제, 조회하는 SQL |
| 스키마 | DDL로 만든 구조 전체. MariaDB에서는 데이터베이스와 같은 말 |
| 제약 조건 | 컬럼에 들어갈 수 있는 값을 DB가 제한하는 규칙 |
| NOT NULL | 값을 비워 둘 수 없음 |
| CHECK | 조건식을 만족해야 함 |
| 기본 키 | 행 하나를 가리키는 값. 예시 코드의 `PRIMARY KEY` |
| 유니크 키 | 중복되면 안 되는 값의 조합. NULL끼리는 중복으로 보지 않음 |
| 외래 키 | 다른 테이블에 실제로 있는 값만 넣을 수 있음 |
| 트리거 | 행을 추가, 수정, 삭제할 때 DB가 자동으로 실행하는 코드 |
| 뷰 | 이름을 붙여 저장한 SELECT. 읽을 때마다 계산함 |
| 생성 컬럼 | 다른 컬럼의 값으로 계산해 채우는 컬럼 |
| NULL | 값이 없다는 표시. 0이나 빈 문자열과 다름 |
| 트랜잭션 | 여러 SQL을 하나로 묶은 단위. 전부 반영하거나(커밋) 전부 취소함(롤백) |
| 격리 수준 | 동시에 실행되는 트랜잭션이 서로의 변경을 언제부터 보는지 정하는 설정 |
| collation | 문자열을 비교하고 정렬하는 규칙 |
| 엄격 모드 | 잘못된 값을 경고만 하고 넣는 대신 오류로 거부하는 설정 |
| 락을 거는 읽기 | 읽은 행을 다른 트랜잭션이 바꾸지 못하게 락을 걸면서 읽는 조회. `SELECT ... FOR UPDATE` 같은 문장 |

백엔드와 이 프로젝트에서 쓰는 말입니다.

| 용어 | 뜻 |
| --- | --- |
| API | 프로그램이 다른 프로그램에 일을 시키는 창구. 여기서는 HTTP 주소로 요청을 보내고 JSON으로 답을 받음 |
| CLI | 터미널에서 명령으로 쓰는 도구. 이 글에서는 `scripts/rm` |
| 라우터 | 주소마다 어떤 함수가 처리할지 이어 주는 부분 |
| 상태 코드 | HTTP 응답에 붙는 세 자리 숫자. 201 생성됨, 403 권한 없음, 409 지금 상태와 충돌, 422 값이 잘못됨 |
| JWT | 로그인하면 받는 서명된 토큰. 이후 요청에 붙여 보내면 서버가 누구인지 확인함 |
| ORM | 테이블을 코드의 객체로 다루게 해 주는 도구 |
| PI | 연구책임자. 승인과 반려를 결정하는 역할 |
| 게이트 | 조건을 못 채우면 다음 단계로 갈 수 없는 지점. G0부터 G11까지 열두 개 |
| 정책 | 프로젝트마다 정하는 비용 상한, 최대 반복 횟수, 민감 여부, 쓸 모델 후보 |
| 버전 | 정책의 판. 확정한 것은 수정하지 않고 새 번호로 하나 더 만듦. DB 메시지에는 판본으로 나옴 |
| 레일 | 프로젝트가 다섯 단계 가운데 어디까지 왔는지 보여 주는 진행 표시 |
