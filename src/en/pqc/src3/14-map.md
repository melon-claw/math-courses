# Chapter 14　Paper 1 at a Glance

## 14.1　Five parts

| Part | Contents | In this volume |
|-|------|--|
| Part 1 | Rotations of $\mathbb Z^m$; discrete Gaussian sampling on duals of integral lattices | Chapter 16 |
| Part 2 | The canonical filtration of module lattices (Theorem A) and its applications: SVP/CVP/SIVP (Theorem B), Module-LWE (Theorem C), Module-SIS and NTRU (Theorem D) | Chapter 15 |
| Part 3 | Proof of Theorem A: integral forms, Weyl modules, certificates | §15.5 |
| Part 4 | List decoding of integral lattices; short vectors in ideals of number fields | brief |
| Part 5 | Orthogonal decompositions, isomorphisms, and better bounds | brief |

## 14.2　Main results (the paper's "summary of results")

All algorithms are **quantum** algorithms, with running time **quasi-polynomial** in the rank of the lattice, i.e. at most $2^{(\log m)^{O(1)}}$.

- **The lattice isomorphism problem for $\mathbb Z^m$**: given the Gram matrix of a lattice isometric to $\mathbb Z^m$, find an orthonormal basis (Theorem 1.1). The best previously known algorithms were exponential time (classical $2^{0.146m}$ heuristic, quantum $2^{0.1235m}$).
- **Integral lattices**: find $m$ linearly independent dual vectors of length $O(m)$, decode to radius $\tfrac12$, and sample discrete Gaussians on the dual lattice (Theorem 1.4, Corollary 1.5).
- **Module lattices** ($\mathbb Z[x]/(x^n+1)$, rank $k\le(\log n)^{O(1)}$): compute the canonical filtration; solve SVP, SIVP and CVP to within an approximation factor $O(kn)$; for large enough $n$, solve random search Module-LWE.
- **Ideals**: for number fields that are Galois over their totally real subfield, approximate SVP on ideal lattices to within a factor of $n^{O(1)}\times$ the root discriminant.

## 14.3　How fast, and how slow, "quasi-polynomial" is

| Type | Form | Rough size at $n=256$ |
|---|---|---|
| Polynomial | $n^3$ | $2^{24}$ |
| Quasi-polynomial | $n^{\log n}=2^{(\log n)^2}$ | $2^{64}$ |
| Subexponential | $2^{\sqrt n}$ | $2^{16}$ |
| Exponential | $2^{n}$ | $2^{256}$ |

Quasi-polynomial sits between polynomial and subexponential. Note that at $n=256$ in the table, $2^{\sqrt n}$ is actually smaller than $2^{(\log n)^2}$: the two are equal at $n=2^{16}$ ($\sqrt{65536}=256=16^2$), and only after that is subexponential really slower. The asymptotic ordering shows up only when $n$ is large enough, which is exactly the flavor of "galactic". But the quasi-polynomial in the paper is $2^{c\,k^8(\log n)^2}$ (the form of the module-LWE theorem in Lean), with the constant $c$ not given, and $k^8$ is already 256 for $k=2$. Chapter 17 will show that the real bottleneck is that an intermediate step blows the dimension of the lattice up to $n^{52k^2}$.

So the $n=256$ column of this table **cannot** be used to estimate the cost of attacking ML-KEM: quasi-polynomial only describes the growth rate as $n\to\infty$.
