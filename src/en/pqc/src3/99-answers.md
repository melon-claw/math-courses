# Answers to Exercises {.unnumbered}

**Chapter 15**

15.1　Points $(0,0)$, $(1,0)$ (from $\mathbb Z(1,0)$), $(2,-\ln3)$. Upper hull $(0,0)\to(1,0)\to(2,-\ln3)$, with slopes $0>-\ln3$. Filtration $0\subset\mathbb Z(1,0)\subset X$.

15.2　$\det X=\sqrt{\det G}$ where $G$ is a positive definite integer matrix, so $\det G$ is a positive integer; hence $\det X\ge1$ and $\deg X=-\ln\det X\le0$.

15.3　On a module lattice, multiplication by $x$ is an isometry, so if $\mathbf v$ is short, then $x\mathbf v,x^2\mathbf v,\dots,x^{n-1}\mathbf v$ are equally short, and they are linearly independent ($x^n+1$ is irreducible). By Hadamard's inequality, the $n$-dimensional sublattice they span has small volume and large slope.

**Chapter 16**

16.1　$\pm(1,0)$, $\pm(0,1)$. The reflection matrices are $\begin{pmatrix}-1&0\\0&1\end{pmatrix}$ and $\begin{pmatrix}1&0\\0&-1\end{pmatrix}$. $h-1$ is $\begin{pmatrix}-2&0\\0&0\end{pmatrix}$ and so on, whose image lies in $2\mathbb Z^2$.

16.2　$\Lambda^\sharp=\tfrac13\mathbb Z$, $\mathbf z=\tfrac13$, $\vartheta=1-\tfrac19=\tfrac89$. The basis $\{3,\mathbf t+\mathbf e_0\}$ has Gram matrix $\begin{pmatrix}9&1\\1&1\end{pmatrix}$.

16.3　If different bases had the same label, they would merge into the same basis state in the superposition, and the class state would no longer "know" the actual basis; after an automorphism acts, the states need not be orthogonal either, and the hidden subgroup structure breaks down. Minkowski's lemma guarantees that the label (Gram matrix + class mod $2^\kappa$) determines the basis uniquely.

# References {.unnumbered}

- Anthropic, *Galactic quasi-polynomial quantum algorithms for integral and module lattices*, together with Papers 2–4 and the Lean formalization: github.com/anthropics/formal-math/tree/main/lattices (especially: overview, §1.2, §9.6, §12.5, Lemma 15.9)
- U. Stuhler (1976); D. Grayson, *Reduction theory using semistability* (1984)
- G. Kuperberg (2005); O. Regev (2005, 2009)
- Y. André, *On nef and semistable Hermitian lattices* (2011)
- Reports on the preliminary assessment by the Cryptography Incident Review Group (2026-11-30)
- This series: Chapters 4 and 8 of *Reading the GRH Proof Chapter by Chapter*; step 4 of *The Riemann Zeros Blackboard*
