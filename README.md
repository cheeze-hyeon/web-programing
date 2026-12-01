# 이게 어디가 웃긴데?

AI가 웃긴 발상을 찾으려다 어디서 헤맸는지 따라가는 웹 작업실입니다.

## 경험

한 소재의 초안을 읽고, AI가 다시 읽으며 짚은 문제를 본 뒤, 고친 원고를 확인합니다. 마지막에 처음 쓴 쪽과 고친 쪽 중 어느 쪽이 더 웃겼는지 고를 수 있습니다. 여덟 소재를 순서대로 살펴봅니다.

화면에 나오는 경로는 제공된 초안, AI 비평, 수정본, 수정 설명을 순서대로 엮은 것입니다. 실제 기록이 없는 다른 후보나 분기점은 표시하지 않습니다. 따라서 이 화면은 전체 생성 로그나 실시간 AI 사고 과정이 아닙니다.

사용자의 선택은 브라우저의 localStorage에만 저장하며 JSON으로 내려받을 수 있습니다. 서버 집계나 다른 관객과의 비교는 없습니다.

## 출발점

개그동아리에서 코미디를 기획하고 공연을 준비하며, AI가 농담의 구조를 설명하는 것과 실제로 사람을 웃기는 것이 다르다는 점에 관심을 가졌습니다. 이 작업은 완성된 농담의 우열보다, 초안에서 막힌 곳을 발견하고 방향을 바꾼 순간을 보여줍니다.

## 참고한 연구

- [Multi-Agent Comedy Club: Investigating Community Discussion Effects on LLM Humor Generation](https://aclanthology.org/2026.findings-acl.145/)
- [SemEval-2026 Task 1: MWAHAHA — Models Write Automatic Humor And Humans Annotate](https://aclanthology.org/2026.semeval-1.454/)
- [“Not Human, Funnier”: How Machine Identity Shapes Humor Perception in Online AI Stand-Up Comedy](https://doi.org/10.1145/3772318.3791678)

## 실행

`index.html`을 브라우저에서 열면 됩니다. 별도 빌드나 서버가 필요하지 않습니다.
