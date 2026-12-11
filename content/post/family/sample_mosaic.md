---
title: "[샘플] 사진 모자이크"
date: 2026-12-05
tags: ["샘플"]
categories: ['생활/여가']
---
사진 모자이크 숏코드 샘플입니다. 사진은 직접 그린 샘플 풍경입니다.

사진은 `assets/images/sample-mosaic/` 폴더에 있고, 사진 설명은 같은 폴더의 `captions.yaml`에 적었습니다. 본문에는 이 한 줄만 넣었습니다.

```markdown
{{</* mosaic dir="images/sample-mosaic" */>}}
```

{{< mosaic dir="images/sample-mosaic" >}}

사진에 마우스를 올리면 칸이 떠오르며 설명이 보이고, 클릭하면 원본 미리보기가 열립니다. 미리보기에서는 ←/→ 키로 넘기고 Esc로 닫습니다.
