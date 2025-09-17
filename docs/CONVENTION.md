## 1. 목적

이 문서는 프로젝트의 일관성을 유지하고, 코드 품질을 향상시키며, 팀원 간의 원활한 협업을 돕기 위한 규칙과 절차를 정의합니다.

**모든 팀원은 이 가이드를 숙지하고 준수해야 합니다.**

## 2. 코드 스타일 및 포맷팅

- **자동화 도구 사용**: 코드 포맷팅과 린팅은 **Biome** (또는 ESLint/Prettier)을 통해 자동으로 관리합니다.
- **Pre-commit Hook**: 모든 커밋 전, `pre-commit` 훅이 자동으로 린트 검사와 포맷팅을 실행합니다. 이를 통해 스타일이 일관되지 않은 코드가 저장소에 커밋되는 것을 방지합니다.
- **규칙**: IDE에서 경고가 표시되거나 `npm run lint` 실행 시 오류가 발생하는 코드는 수정 전까지 커밋할 수 없습니다.

## 3. 아키텍처: Feature-Sliced Design (FSD)

[Welcome | Feature-Sliced Design](https://feature-sliced.design/kr)

우리는 유지보수성과 확장성을 위해 **Feature-Sliced Design (FSD)** 아키텍처를 채택합니다.

- **핵심 원칙**: 코드를 계층(Layer)과 조각(Slice)으로 분리하여 관심사를 분리하고, 의존성을 명확하게 관리합니다.
- **의존성 규칙**: 상위 레이어는 하위 레이어에만 의존할 수 있습니다. (예: `features`는 `shared`에 의존 가능, `shared`는 `features`에 의존 불가)

| 레이어 (Layer) | 설명 |
| --- | --- |
| **`app`** | 앱의 진입점. 전역 설정, 라우터, 프로바이더(Provider) 등을 설정합니다. |
| **`pages` (화면)** | 앱의 각 페이지(화면)를 정의합니다. Expo Router 사용 시 `app/` 디렉터리가 이 역할을 합니다. |
| **`widgets`** | 여러 `features`나 `entities`를 조합한 독립적인 UI 블록입니다. (예: 헤더, 사이드바, 게시물 목록) |
| **`features`** | 사용자에게 가치를 제공하는 비즈니스 로직 단위입니다. (예: 로그인, 게시물 작성, 좋아요 버튼) |
| **`entities`** | 핵심 비즈니스 모델입니다. (예: User, Post, Comment) 타입, API 함수, 관련 훅 등을 포함합니다. |
| **`shared`** | 특정 비즈니스 로직에 종속되지 않는, 앱 전반에서 재사용되는 코드입니다. (예: UI Kit, 유틸리티 함수, API 클라이언트 설정) |

## 4. 디렉터리 및 파일명 컨벤션

- **라우팅 (`app/`)**:
    - 경로(폴더명)는 `kebab-case`를 사용합니다. (예: `profile-edit`)
    - 동적 경로는 `[param]` 형식을 사용합니다. (예: `[user-id].tsx`)
- **모듈 및 컴포넌트 (`src/`)**:
    - 기능, 위젯 등 모듈 디렉터리명은 `kebab-case`를 사용합니다. (예: `src/features/user-login`)
    - 컴포넌트 파일명은 `kebab-case` 를 사용합니다. (예: `user-login-form.tsx`)
- **훅 (Hooks)**:
    - `use` 접두사를 사용합니다. (예: `use-user.ts`)
- **타입 (Types)**:
    - 공용 타입은 `src/shared/types/`에 정의합니다.
    - 특정 도메인 타입은 해당 슬라이스 내에 `.types.ts` 또는 `types.ts`로 정의합니다.
- **테스트 (`__tests__/`)**:
    - 테스트할 파일명에 `.test`를 붙입니다. (예: `user-profile-card.test.tsx`)

## 5. Git 협업 워크플로우

- **브랜치 전략**: **Git-flow**를 기본 전략으로 사용합니다.
    - `main`: 배포 가능한 프로덕션 코드.
    - `develop`: 다음 릴리즈를 위해 개발 중인 코드. 모든 `feature` 브랜치의 도착점.
    - `feature/{기능-이름}`: 새로운 기능 개발을 위한 브랜치. `develop`에서 분기합니다. (예: `feature/add-login-screen`)
    - `hotfix/{이슈-번호}`: `main` 브랜치의 긴급 버그 수정을 위한 브랜치.
- **커밋 메시지**: **Conventional Commits** 규칙을 따릅니다.
    - **형식**: `<type>(<scope>): <subject>`
    - **예시**:
        - `feat(auth): add kakao login functionality`
        - `fix(profile): resolve image upload error`
        - `docs(readme): update setup instructions`
        - `refactor(ui): improve Button component performance`
    - **주요 `type`**: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`
- **Pull Requests (PR)**:
    - **대상 브랜치**: `feature` 브랜치는 `develop` 브랜치로 PR을 생성합니다.
    - **코드 리뷰**: 최소 1명 이상의 팀원에게 리뷰를 받고 **Approve**를 받아야 머지할 수 있습니다.
    - **CI 통과**: 자동화된 테스트 및 빌드(CI)가 모두 통과해야 머지할 수 있습니다.
 