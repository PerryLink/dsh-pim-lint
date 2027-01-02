# dsh-pim-lint

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 순수 로컬 PIM 상품 카탈로그 CSV 린터 — 게시 전에 필수 열, 중복 SKU, 중복 GTIN, GS1 체크 디지트, SSCC 및 가격 정밀도를 한 번에 점검합니다.**

![dsh-pim-lint 도구 카드](docs/assets/dsh-pim-lint-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 로컬 읽기 전용(R0)

## 개요

`dsh-pim-lint`는 상품 등록·가격 변경 전 UTF-8 CSV 카탈로그를 점검해 모든 문제를 구조화된 `SKU / field / error code` 목록으로 반환합니다. 4개의 읽기 전용(R0) 도구(`pim_validate`, `pim_gtin_check`, `pim_gtin_structure`, `pim_sscc_check`)를 등록하며 네트워크 요청, 모델 호출, 원본 파일 수정 없이 메모리에서 실행됩니다.

## 빠른 시작

DeepSeek Harness 프로필에 설치합니다:

```bash
dsh plugin --profile <profile> add dsh-pim-lint
```

기본 합성 샘플 검증을 실행합니다:

```bash
node samples/quickstart/run.mjs --check
```

## 핵심 기능

- **전체 카탈로그 검증(`pim_validate`)**: 필수 열(`sku`, `title`, `gtin`, `price`), 대소문자 무시 중복 SKU, 중복 GTIN, GTIN 체크 디지트, 음수 방지 및 소수 둘째 자리 가격 정밀도를 검사합니다.
- **GS1 GTIN 체크 디지트 검증(`pim_gtin_check`)**: GS1 3/1 가중 mod-10으로 GTIN-8/12/13/14를 검증합니다.
- **GTIN-14 구조 분해(`pim_gtin_structure`)**: 형식, 포장 지시자(`0`, `1–8`, `9`), `variable_measure` 플래그를 해석합니다.
- **18자리 SSCC 검증(`pim_sscc_check`)**: 형식 오류(`E_PIM_SSCC_FORMAT`)와 mod-10 체크섬 오류(`E_PIM_SSCC_CHECKSUM`)를 구분 보고합니다.
- **엄격한 CSV 가드**: 빈 데이터(`E_PIM_CSV_EMPTY`), 필수 헤더 누락(`E_PIM_HEADER`), 열 개수 불일치(`E_PIM_CSV_ROW`)를 명시적으로 보고합니다.

## 작동 방식

![dsh-pim-lint 워크플로 다이어그램](docs/assets/dsh-pim-lint-flow-v5-light.svg)

1. **채널 A(CSV 전체 검증)**: 구조 가드 후 모든 행에 4필드 × 7규칙 매트릭스를 적용해 `issues[]`를 반환합니다.
2. **채널 B(단일 코드 프로브)**: 단일 GTIN 또는 18자리 SSCC의 형식과 체크 디지트를 즉시 확인합니다.
3. **인메모리 읽기 전용 출력**: 디스크 쓰기나 `$DSH_HOME` 변경이 없습니다.

![dsh-pim-lint quickstart 출력](docs/assets/quickstart.png)

## 명령, 도구 및 UI

4개의 읽기 전용(R0) 에이전트 도구를 등록합니다(별도 슬래시 명령이나 Web UI 없음):

| 도구 | 필수 파라미터 | 위험 | 용도 |
| --- | --- | --- | --- |
| `pim_validate` | `csv_text` | R0 | `sku,title,gtin,price` CSV 검증 및 문제 목록 반환 |
| `pim_gtin_check` | `gtin` | R0 | GTIN-8/12/13/14 체크 디지트 검증 |
| `pim_gtin_structure` | `gtin` | R0 | GTIN 형식·포장 지시자·가변 계량 플래그 해석 |
| `pim_sscc_check` | `sscc` | R0 | 18자리 SSCC 형식 및 mod-10 체크 디지트 검증 |

12개 오류 코드와 상세 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

Schemastery 설정 키가 없으며 모든 입력은 도구 호출 시 인자로 전달합니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **읽기 전용(R0), 부작용 없음**: `$DSH_HOME` 쓰기, 임시 파일 생성, 원본 CSV 수정, 네트워크 요청이 전혀 없습니다.
- **권장 크기**: 1회 입력은 `5 MB`(약 2만 행) 이하를 권장합니다.
- **범위 경계**: 로컬 카탈로그와 GS1 규칙만 검증하며 마켓/ERP API 연동이나 공식 GS1 등록을 대체하지 않습니다(`alpha` 단계).

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **인코딩**: UTF-8 CSV(BOM 포함/미포함 지원)

## 확장 및 고급 활용

- **오류 코드 해결**: [TROUBLESHOOTING.md](TROUBLESHOOTING.md)를 참고하세요.
- **수락 게이트 재실행**: `pnpm run check` 또는 `pnpm gate`를 실행합니다.

## FAQ

**`sku,title,gtin,price` 외의 추가 열을 제거해야 하나요?**
아니요. 헤더는 대소문자를 구분하지 않으며 추가 열과 빈 `gtin` 셀이 허용됩니다.

**오류가 발견되면 CSV를 자동으로 수정하나요?**
아니요. 네 도구 모두 읽기 전용(R0)이며 원본 파일은 변경되지 않습니다.

**GTIN-14의 첫 번째 숫자는 무엇을 의미하나요?**
GS1 규격에서 `0`은 기본 단위, `1–8`은 포장 단계, `9`는 가변 계량 상품을 의미합니다.

## 생태계 및 상호운용성

`dsh-pim-lint`는 PerryLink DSH 플러그인 제품군에 속합니다. 전체 목록은 [docs/family.md](docs/family.md)를 참조하세요.

## 개발 및 라이선스

```bash
pnpm install --frozen-lockfile
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
