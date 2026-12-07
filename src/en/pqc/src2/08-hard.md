# Chapter 8　Hard Problems on Lattices

## 8.1　Shortest and closest vectors

**Shortest vector problem (SVP)**　Given a basis, find the shortest nonzero vector in the lattice. Its length is written $\lambda_1(L)$.

**Closest vector problem (CVP)**　Given a basis and a target point $\mathbf t$ (not necessarily on the lattice), find the lattice point closest to $\mathbf t$.

**Approximate versions**　Finding a nonzero vector of length at most $\gamma\cdot\lambda_1$ is called $\mathrm{SVP}_\gamma$; $\gamma$ is the approximation factor. There are also variants such as **SIVP** (find $n$ linearly independent short vectors), **GapSVP** (decide whether $\lambda_1$ is below $1$ or above $\gamma$) and **BDD** (find the closest lattice point when the target is very close to the lattice).

| Approximation factor $\gamma$ | What is known |
|---|------|
| constant | NP-hard (under randomized reductions) |
| around $2^{n/2}$ | solvable in polynomial time by the LLL algorithm |
| $\mathrm{poly}(n)$ (the range used in cryptography) | the best classical and quantum algorithms both need $2^{\Theta(n)}$ time (**for general lattices**) |

Cryptography lands exactly in the middle region, "not NP-hard, but no good algorithm either", much like factoring. The difference: no known quantum algorithm reaches polynomial time here.

## 8.2　Minkowski's first theorem: short vectors must exist

**Minkowski's convex body theorem**　Let $S\subset\mathbb R^n$ be a convex set symmetric about the origin with volume $\operatorname{vol}(S)>2^n\det L$. Then $S$ contains a nonzero point of $L$.

**Proof idea (pigeonhole)**　Translate $\tfrac12S$ to every lattice point. Its volume exceeds $\det L$ (the space "allotted" to each lattice point), so two translates must overlap: $\tfrac12\mathbf s_1+\mathbf x_1=\tfrac12\mathbf s_2+\mathbf x_2$. Then $\mathbf x_1-\mathbf x_2=\tfrac12\mathbf s_2-\tfrac12\mathbf s_1\in S$ (symmetric + convex), and it is a nonzero lattice point.

Taking $S$ to be a ball gives:

**Minkowski's first theorem**　$\lambda_1(L)\le\sqrt n\,(\det L)^{1/n}=\sqrt n\cdot\mathrm{nd}(L)$.

Note that the right side is the normalized determinant of Chapter 7. In practice, $\lambda_1$ of a random lattice is usually close to the **Gaussian heuristic** $\sqrt{n/(2\pi e)}\,\mathrm{nd}(L)$. The theorem only guarantees existence; it does not tell you **how to find** the vector.

::: {.box .grh}
**Where this meets GRH**　Minkowski's "geometry of numbers" is an old friend of number theorists: the finiteness of the class number and Dirichlet's unit theorem are both proved with it. The Siegel-lemma-style arguments in the GRH proof (building auxiliary functions with small integer coefficients) belong to the same family. When Anthropic's Paper 1 solves Module-SIS, the approximation factor is "$O(\sqrt{kn})$ times the Minkowski bound".
:::

## 8.3　Two dimensions: Gauss reduction

SVP in two dimensions has a beautiful algorithm, similar to Euclid's algorithm:

1. If $|\mathbf b_1|>|\mathbf b_2|$, swap them.
2. Let $\mu=\operatorname{round}\!\big(\langle\mathbf b_1,\mathbf b_2\rangle/|\mathbf b_1|^2\big)$ and $\mathbf b_2\leftarrow\mathbf b_2-\mu\mathbf b_1$ ("straighten" $\mathbf b_2$ as much as possible).
3. If $\mathbf b_2$ is still shorter than $\mathbf b_1$, go back to 1; otherwise stop.

When it stops, $\mathbf b_1$ is a shortest vector, and the angle between $\mathbf b_1,\mathbf b_2$ is between $60^\circ$ and $120^\circ$. For $(5,8),(3,5)$: first swap so $\mathbf b_1=(3,5)$; $\mu=\operatorname{round}(55/34)=2$, $\mathbf b_2=(5,8)-2(3,5)=(-1,-2)$; swap, $\mathbf b_1=(-1,-2)$, $\mu=\operatorname{round}(-13/5)=-3$, $\mathbf b_2=(3,5)+3(-1,-2)=(0,-1)$; swap, $\mathbf b_1=(0,-1)$, $\mu=\operatorname{round}(2/1)=2$, $\mathbf b_2=(-1,-2)-2(0,-1)=(-1,0)$. Stop: we are back to a good basis.

## 8.4　High dimensions: LLL and BKZ

In 1982 Lenstra, Lenstra and Lovász generalized Gauss reduction to $n$ dimensions (the **LLL algorithm**): repeatedly "straighten" and "swap adjacent vectors" until every pair of adjacent basis vectors roughly satisfies the two-dimensional reduction condition. In polynomial time it finds a vector of length at most $2^{(n-1)/2}\lambda_1$.

$2^{n/2}$ is astronomical for $n=500$, so LLL is useless against cryptographic parameters. The stronger **BKZ** algorithm solves SVP exactly on blocks of dimension $\beta$, with approximation factor about $\beta^{n/(2\beta)}$ and cost about $2^{0.292\beta}$ (classical sieving) or $2^{0.265\beta}$ (quantum-accelerated sieving). This is how the security of cryptographic parameters is estimated: "how large a block $\beta$ would BKZ need to break it?"

**Babai rounding**　With a good basis, CVP is easy: write $\mathbf t$ in terms of the basis with real coefficients $\mathbf t=\sum c_i\mathbf b_i$, and round each $c_i$. The closer the basis is to orthogonal, the smaller the error; rounding with a bad basis can land far from the true closest point.

::: {.box .try}
**Try it**　Section 8 of the web page: click a target point and do Babai rounding with the good basis and the bad basis, and see which one finds the closest lattice point; then run Gauss reduction step by step.
:::

## 8.5　Why believe lattice problems are hard for quantum computers too

- Chapter 6: Shor-type algorithms solve the abelian hidden subgroup problem; lattice problems correspond to non-abelian groups such as dihedral groups, for which the best known method is Kuperberg's subexponential algorithm.
- For decades, for general lattices, the best quantum algorithms have improved on classical ones only in the constant in the exponent (e.g. $0.292\to0.265$).
- Chapter 9 will show that the average-case hardness of LWE can be **reduced** to the worst-case hardness of lattice problems, a theoretical guarantee RSA does not have.

But note the qualifier "for general lattices". ML-KEM uses **structured lattices** (Chapter 10), and whether that structure can be exploited is exactly the question Anthropic's Paper 1 addresses.

## Exercises

8.1　With the bases $(1,0),(0,1)$ and $(5,8),(3,5)$, use Babai rounding to find the lattice point closest to $\mathbf t=(2.4,\,3.6)$. Which one is right?

8.2　A lattice $L$ has basis $(4,1),(1,3)$. Find $\det L$, give an upper bound for $\lambda_1$ from Minkowski's first theorem, and then find $\lambda_1$ with Gauss reduction.

8.3　Explain why Minkowski's theorem requires the convex set to be **symmetric about the origin**. Give an asymmetric counterexample.
