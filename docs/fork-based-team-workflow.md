# Fork 기반 팀 협업 브랜치 가이드

## 1. 저장소 구성

팀에는 공동 Repo, 팀원 각자의 개인 fork, 로컬 clone이 있습니다. 각 팀원의 로컬 저장소에서는 개인 fork를 `origin`, 공동 Repo를 `team`이라는 원격 별칭으로 연결합니다.

| 원격 별칭 | 저장소 | 용도 |
|---|---|---|
| `origin` | 내 개인 fork | 내 작업 브랜치 push |
| `team` | 공동 Repo | 기준 브랜치 fetch, 공동 브랜치 확인, PR 대상 |

```text
내 컴퓨터
├── origin → 내 fork
└── team   → 공동 Repo
```

## 2. 권장 브랜치 구성

```text
공동 Repo
main
└── feature/f3-1-step-playback       # 통합 브랜치

팀원 A 개인 fork: feature/f3-1-step-data
팀원 B 개인 fork: feature/f3-1-playback-hook
팀원 C 개인 fork: feature/f3-1-step-ui
```

각자의 기능 브랜치는 개인 fork에 push합니다. 각 기능 PR은 공동 Repo의 통합 브랜치로 보내고, 마지막에 통합 브랜치에서 공동 Repo의 `main`으로 최종 PR을 보냅니다.

## 3. 원격 저장소 연결

먼저 현재 연결을 확인합니다.

```bash
git remote -v
```

`origin`이 개인 fork를 가리키는지 확인한 뒤, 공동 Repo를 `team`으로 추가합니다.

```bash
git remote add team https://github.com/<팀 소유자>/<저장소>.git
git fetch team
git remote -v
```

팀원 각자가 자기 로컬에서 이 설정을 한 번 수행합니다. `origin`이 이미 다른 저장소를 가리키거나 `team`이 이미 등록되어 있다면 먼저 `git remote -v` 결과를 확인하고 중복 등록하지 않습니다.

## 4. 공동 통합 브랜치 만들기

공동 Repo에 브랜치를 만들 수 있는 팀원이 통합 브랜치를 생성해 push합니다.

```bash
git fetch team
git switch -c feature/f3-1-step-playback team/main
git push team feature/f3-1-step-playback
```

공동 Repo에 직접 push할 권한이 없는 경우 권한 있는 팀원이 이 단계를 맡습니다. 각 개인 fork에만 같은 이름의 브랜치를 만드는 것은 공동 Repo의 통합 브랜치를 만든 것과 다릅니다.

## 5. 개인 작업 브랜치 만들기

각 팀원은 공동 Repo의 통합 브랜치를 기준으로 개인 작업 브랜치를 만듭니다. 예를 들어 팀원 A는 다음과 같습니다.

```bash
git fetch team
git switch -c feature/f3-1-step-data team/feature/f3-1-step-playback
```

팀원 B와 C는 각각 다음 이름을 사용합니다.

```text
feature/f3-1-playback-hook
feature/f3-1-step-ui
```

작업 후에는 공동 Repo가 아니라 본인의 fork(`origin`)에 push합니다.

```bash
git add src/
git commit -m "Add sorting step data"
git push -u origin feature/f3-1-step-data
```

## 6. Pull Request 방향

기능 PR은 개인 fork의 작업 브랜치에서 공동 Repo의 통합 브랜치로 보냅니다.

```text
base repository: 공동 Repo
base branch:     feature/f3-1-step-playback
head repository: 내 개인 fork
compare branch:  내 작업 브랜치
```

GitHub PR 생성 화면에서 base와 head가 위처럼 설정됐는지 확인합니다. 기능 PR을 공동 Repo의 `main`으로 직접 보내지 않습니다.

세 작업이 통합 브랜치에 반영되고 연결을 마치면 최종 통합 PR을 엽니다.

```text
공동 Repo의 feature/f3-1-step-playback
                 ↓ 최종 PR
공동 Repo의 main
```

## 7. 통합 브랜치의 최신 변경 반영

다른 팀원의 PR이 통합 브랜치에 먼저 반영되면 내 작업 브랜치에 최신 내용을 가져옵니다.

```bash
git fetch team
git switch feature/f3-1-step-data
git merge team/feature/f3-1-step-playback
git push origin feature/f3-1-step-data
```

팀에서 별도로 합의하지 않았다면 이미 원격에 올린 공동 작업 브랜치에서는 `merge`를 사용합니다. 각 작업 브랜치의 담당자를 명확히 하고, 같은 브랜치에 여러 사람이 직접 커밋하지 않습니다.

## 8. F3-1 권장 PR 순서

1. 통합 담당자가 공동 Repo에 `feature/f3-1-step-playback`을 만듭니다.
2. A가 Step 데이터 생성 PR을 통합 브랜치에 올립니다.
3. B가 재생 hook과 상태 연결 PR을 올립니다.
4. C가 단계 제어 UI 컴포넌트 PR을 올립니다.
5. 통합 담당자가 전체 흐름을 연결하고 확인합니다.
6. 통합 담당자가 통합 브랜치에서 `main`으로 최종 PR을 엽니다.

서로 의존하지 않는 UI 작업은 예시 Props로 먼저 진행할 수 있습니다. PR 설명에 사용한 데이터 형식과 실제 연결에 필요한 사항을 적습니다.

## 9. PR 본문 권장 형식

```markdown
## 목적
이 PR이 해결하는 작업

## 변경 사항
- 추가/수정한 주요 내용

## 확인 방법
- 확인한 화면 또는 동작

## 연결 사항
- 다른 담당자가 알아야 할 Props, 함수, 데이터 형식
```

PR은 한 도메인에 집중하고, 변경 내용과 통합 방법을 리뷰어가 이해할 수 있도록 작성합니다.

## 10. 주의할 점

- `origin`은 개인 fork, `team`은 공동 Repo인지 `git remote -v`로 확인합니다.
- 작업 브랜치는 개인 fork의 `origin`에 push합니다.
- 기능 PR의 base는 공동 Repo 통합 브랜치로 설정합니다.
- 같은 브랜치 이름이어도 개인 fork와 공동 Repo의 브랜치는 서로 다른 브랜치입니다.
- `main`으로 보내는 PR은 최종 통합 PR 하나로 관리합니다.
- 통합 브랜치 생성과 최종 병합에는 공동 Repo 쓰기 권한이 필요할 수 있습니다.

## 11. 명령어 빠른 참조

```bash
# 원격 저장소 확인 및 공동 Repo 등록
git remote -v
git remote add team https://github.com/<팀 소유자>/<저장소>.git
git fetch team

# 통합 브랜치에서 개인 작업 브랜치 생성
git switch -c feature/f3-1-step-data team/feature/f3-1-step-playback

# 개인 fork에 작업 브랜치 push
git add src/
git commit -m "Add sorting step data"
git push -u origin feature/f3-1-step-data

# 통합 브랜치 최신 변경 반영
git fetch team
git merge team/feature/f3-1-step-playback
git push origin feature/f3-1-step-data
```
