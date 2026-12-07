# Math Courses: from high-school math to machine-checked proofs

English | [中文](README.zh-CN.md)

Interactive lessons and printable PDFs that start from high-school mathematics and build up to the Alpöge–Claude proof of the Generalized Riemann Hypothesis (GRH), Wiles's proof of Fermat's Last Theorem, post-quantum cryptography, and the Lean 4 needed to read these machine-checked proofs.

Read online: https://melon-claw.github.io/math-courses/

The material was written in Chinese first (`zh/`). Every page and PDF now has an English translation in `en/`.

| Course | English | Chinese |
|---|---|---|
| The Riemann Zeros Blackboard | [en/riemann/](en/riemann/) | [zh/riemann/](zh/riemann/) |
| The Story of the Proof of Fermat's Last Theorem | [en/fermat-story/](en/fermat-story/) | [zh/fermat-story/](zh/fermat-story/) |
| Post-Quantum Cryptography Blackboard + 4 PDF volumes | [en/pqc/](en/pqc/) · [PDFs](en/pdf/) `pqc-1` … `pqc-4-ecc` | [zh/pqc/](zh/pqc/) · [PDFs](zh/pdf/) |
| GRH Proof Chapter Guide | [en/grh-lean-guide/](en/grh-lean-guide/) | [zh/grh-lean-guide/](zh/grh-lean-guide/) |
| Intro to TLA+ | [en/tla/](en/tla/) | [zh/tla/](zh/tla/) |
| Lean 4 from Zero: Reading grh-lean (14 chapters) | [en/lean/](en/lean/) · [PDF](en/pdf/lean4-intro.pdf) | [zh/lean/](zh/lean/) · [PDF](zh/pdf/lean4-intro.pdf) |
| From High-School Math to Fermat's Last Theorem (19 chapters) | [en/flt/](en/flt/) · [PDF](en/pdf/flt-from-high-school.pdf) | [zh/flt/](zh/flt/) · [PDF](zh/pdf/flt-from-high-school.pdf) |
| From High-School Math to GRH (30 chapters) | [en/grh/](en/grh/) · [PDF](en/pdf/grh-from-high-school.pdf) | [zh/grh/](zh/grh/) · [PDF](zh/pdf/grh-from-high-school.pdf) |

## Repository layout

- One folder per language (`zh/`, `en/`) holding the published static pages and a `pdf/` folder. GitHub Pages serves the `main` branch root; the root `index.html` redirects to `en/` and links every language.
- `src/<lang>/`: Markdown sources, interactive widgets and build tools for the books.
  - `src/zh/grh`, `src/en/grh`, `src/zh/flt`, `src/en/flt`, `src/zh/lean`, `src/en/lean`: `python3 tools/build.py` builds `site/` and the PDF (needs pandoc, Node `katex@0.16.11`, Python `playwright`, Chrome and Noto CJK fonts). Lean code blocks are compiled with Lean v4.35.0 + Mathlib; results are cached in `leancheck/results.json`. The English Lean book keeps every code block line-for-line identical to the Chinese one (only comments were translated), so it reuses the same compiled results.
  - `src/zh/pqc`, `src/en/pqc`: `bash tools/build.sh book1 src` and so on (pandoc → KaTeX → headless Chrome; the scripts expect a working copy in `/tmp/build` or `/tmp/build-en` with `node_modules` holding `katex` and `@fontsource/noto-serif-sc`, `noto-sans-sc`).
  - `src/zh/tla`: TLA+ specs, TLC output, Hypothesis tests and the matching Lean files.

## Notes

- Written in December 2026 by Claude. Sentences marked 【代码】/ "code" are read from the Lean sources; those marked 【推断】/ "inference" are the author's interpretation and may be wrong. Issues and corrections are welcome.
- Third-party code and statements quoted in the books are listed in [NOTICE.md](NOTICE.md).

## License

Text and figures: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Code (widgets, build scripts, TLA+/Lean/Python examples): MIT. See [LICENSE](LICENSE).
