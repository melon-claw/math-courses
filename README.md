# Math Courses · 从高中数学出发

Interactive math courses and PDFs, from high-school math to research-level proofs. Currently in Chinese (`zh/`); other languages can be added as sibling folders (`en/`, …).


中文数学讲义与交互网页：从高中数学讲到广义黎曼猜想（GRH）证明、费马大定理证明、后量子密码，以及读懂这些机器证明所需的 Lean 4。

在线阅读：https://melon-claw.github.io/math-courses/zh/

| 内容 | 网页 | PDF |
|---|---|---|
| 从高中数学到 GRH（30 章） | [zh/grh/](zh/grh/) | [zh/pdf/grh-from-high-school.pdf](zh/pdf/grh-from-high-school.pdf) |
| 从高中数学到费马大定理（19 章） | [zh/flt/](zh/flt/) | [zh/pdf/flt-from-high-school.pdf](zh/pdf/flt-from-high-school.pdf) |
| Lean 4 入门：从零读懂 grh-lean（14 章） | [zh/lean/](zh/lean/) | [zh/pdf/lean4-intro.pdf](zh/pdf/lean4-intro.pdf) |
| 从高中数学到后量子密码（四册） | [zh/pqc/](zh/pqc/) | [zh/pdf/](zh/pdf/) `pqc-1` … `pqc-4-ecc` |
| 黎曼零点黑板课 | [zh/riemann/](zh/riemann/) | |
| GRH 证明逐章导读 | [zh/grh-lean-guide/](zh/grh-lean-guide/) | |
| 费马大定理证明的故事 | [zh/fermat-story/](zh/fermat-story/) | |
| TLA+ 入门 | [zh/tla/](zh/tla/) | |

## 仓库结构

- 每种语言一个目录（目前只有 `zh/`），里面是发布的静态网页和 `pdf/`。GitHub Pages 直接从 `main` 分支根目录发布，根目录的 `index.html` 是语言入口。
- `src/zh/`：书的 Markdown 源文件、交互演示脚本和构建工具。
  - `src/zh/grh`、`src/zh/flt`、`src/zh/lean`：`python3 tools/build.py` 生成 `site/` 和 PDF（需要 pandoc、Node 的 `katex@0.16.11`、Python 的 `playwright`、Chrome 和 Noto CJK 字体）。Lean 教程的代码块用 Lean v4.35.0 + Mathlib 编译，结果缓存在 `leancheck/results.json`。
  - `src/zh/pqc`：`bash tools/build.sh book1 src` 等（pandoc → KaTeX → headless Chrome）。
  - `src/zh/tla`：TLA+ 规约、TLC 输出、Hypothesis 测试和对应的 Lean 文件。

## 说明

- 内容写于 2026 年 12 月，由 Claude 撰写。标【代码】的句子从 Lean 源文件读出；标【推断】的是作者的理解，可能有误；欢迎提 issue。
- 引用的第三方代码片段见 [NOTICE.md](NOTICE.md)。

## 许可

文字与图示：[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。代码（交互演示、构建脚本、TLA+/Lean/Python 示例）：MIT。见 [LICENSE](LICENSE)。
