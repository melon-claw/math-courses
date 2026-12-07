::: {.titlepage}
# From High-School Math to Post-Quantum Cryptography {.unnumbered .booktitle}

[Volume 3　Claude's "Galactic" Lattice Algorithm, and Where It Meets the GRH Proof]{.subtitle}

[December 2026]{.byline}
:::

# About This Volume {.unnumbered}

This volume reads Paper 1 released by Anthropic: *Galactic quasi-polynomial quantum algorithms for integral and module lattices* (about 270 pages, with a Lean 4 formalization). The paper was discovered by a Claude model used for internal research at Anthropic, and the formalization was also done by AI. We will not prove everything line by line; instead we use the language of the first two volumes to explain its **three ideas**:

1. **The canonical filtration** (Chapter 15): layer a lattice by "volume per dimension". The small error of LWE creates an unusually dense layer in a module lattice, and finding that layer solves LWE.
2. **Class states and hidden subgroups** (Chapter 16): in an integral lattice, "vectors of length 1" correspond to "reflections", and reflections can be hidden in the symmetries of a quantum state and dug out layer by layer with Simon's algorithm and a Kuperberg-style combination. The decoding problem (CVP) can be rewritten as "find a vector of length 1".
3. **Why it is galactic** (Chapter 17): the exponent of the quasi-polynomial contains $k^8$ and $(\log n)^2$, and the standards fix $n$ at 256, so there is no practical threat at all to ML-KEM.

The last chapter (Chapter 18) compares it point by point with the Alpöge–Claude GRH proof. You will see that the two pieces of work done by Claude share one core principle: **an integer cannot be smaller than 1**. In the GRH proof it is called "integral forms must be long" (Theorem C); in the lattice algorithm it is called "the slope of an integral lattice is at most 0".

Prerequisites: Volume 1, Chapters 2, 5, 6 (groups, characters, QFT, hidden subgroups); Volume 2, Chapters 7–10 (lattices, Gram matrices, duality, LWE, module lattices).

::: {.box .grh}
**An honest note**　Paper 1 has not been peer reviewed. The review group CIRG gave an impact assessment and did not check the proofs line by line; the Lean formalization covers the main theorems (three standard axioms, Comparator and two independent kernel checks), but "whether the Lean statements are faithful to the paper" still needs the reader's judgment. This volume's retelling of the paper defers to the original text and inevitably simplifies.
:::
