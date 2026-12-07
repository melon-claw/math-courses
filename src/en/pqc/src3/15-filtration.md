# Chapter 15　The Canonical Filtration: Layering a Lattice

## 15.1　Degree and slope

Recall the normalized determinant of Chapter 7, $\mathrm{nd}(W)=(\det W)^{1/\operatorname{rank}W}$. The paper uses it in logarithmic form:

- **degree** $\deg W=-\ln\det W$ (the smaller the volume, the larger the degree);
- **slope** $\mu(W)=\deg W/\operatorname{rank}W=-\ln\mathrm{nd}(W)$.

Large slope = every dimension is "crowded" = dense lattice points.

**Semistable**　If every nonzero sublattice $W$ of a lattice $X$ satisfies $\mu(W)\le\mu(X)$ (no sublattice is denser than the whole), $X$ is called **semistable**. For example, $\mathbb Z^n$ is semistable.

## 15.2　The canonical filtration and the canonical polygon

**Theorem (Stuhler 1976, Grayson 1984)**　Every lattice $X$ has a unique chain of primitive sublattices
$$0=X_0\subsetneq X_1\subsetneq\cdots\subsetneq X_s=X$$
such that each quotient $X_i/X_{i-1}$ is semistable and their slopes are strictly decreasing.

- $X_1$ is called the **destabilizing sublattice**: it has the largest slope among all sublattices, and in case of ties it is the largest one.
- $X_2/X_1$ is the destabilizing sublattice of the quotient lattice $X/X_1$, and so on.

This is the same construction as the **Harder–Narasimhan filtration** of vector bundles in algebraic geometry: a lattice can be viewed as a "vector bundle with a metric" over $\operatorname{Spec}\mathbb Z$ (Arakelov theory).

**The canonical polygon**　Plot each sublattice $W$ as the point $(\operatorname{rank}W,\ \deg W)$ in the plane, and take the **upper convex hull** of these points. The vertices of the hull correspond exactly to the layers of the canonical filtration, and the slopes of the edges are the slopes of the layers.

**A two-dimensional example**　$X$ has basis $(1,0)$ and $(0,10)$, $\det X=10$.
The point $(0,0)$; among rank-1 sublattices, $\mathbb Z(1,0)$ gives $(1,-\ln1)=(1,0)$, and the others, such as $\mathbb Z(0,10)$ giving $(1,-\ln10)$, are all lower; the whole lattice gives $(2,-\ln10)$.
The upper hull is $(0,0)\to(1,0)\to(2,-\ln10)$, with slope dropping from $0$ to $-\ln10\approx-2.3$. So $X$ is **not** semistable, and the canonical filtration is $0\subset\mathbb Z(1,0)\subset X$: the shortest direction $(1,0)$ is peeled off on its own.

If the basis is changed to $(1,0),(0,1)$, no rank-1 point is higher than $(1,0)$, and the whole is at $(2,0)$; the hull is a straight line: semistable.

::: {.box .try}
**Try it**　Section 15 of the web page: drag the basis vectors of a two-dimensional lattice and see the points $(1,-\ln|\mathbf v|)$ of rank-1 sublattices and the canonical polygon; when some direction is especially short, the polygon "arches up".
:::

## 15.3　Why this solves LWE

Volume 2, Chapter 9: an LWE instance $\mathbf b=A\mathbf s+\mathbf e$ corresponds to a $q$-ary lattice $\Lambda_A$ and a target $\mathbf t$ very close to a lattice point. Kannan embedding appends the target, giving a lattice of rank one higher in which $(\mathbf e,1)$ is an unusually short vector.

In a **module lattice**, "one vector is short" is contagious: multiplying by $x,x^2,\dots,x^{n-1}$ are all isometries, so the **rank-1 submodule** spanned by $(\mathbf e,1)$ (of dimension $n$ over $\mathbb Z$) is dense as a whole. The paper's Proposition 11.11:

> If $\|\mathbf t-\mathbf v\|<\tfrac12\,\mathrm{nd}_{\min}(\Lambda)$, then the saturated rank-1 submodule containing $(\mathbf t-\mathbf v,1)$ is exactly the **first term** of the canonical filtration of the embedded lattice.

So: **compute the first layer of the canonical filtration, read off the error $\mathbf e$, and thereby solve for $\mathbf s$**. For a random matrix $A$, the paper also proves that $\mathrm{nd}_{\min}(\Lambda_A)$ is close to $\mathrm{nd}(\Lambda_A)$ with overwhelming probability, so the condition can be met.

Compare general lattices: the same embedding also makes $(\mathbf e,1)$ span a dense 1-dimensional sublattice, but a 1-dimensional sublattice is only a little denser than the whole, the "arch" is barely visible, and finding it is uSVP, for which no fast method is known. The module structure amplifies the single short vector into an $n$-dimensional dense layer, and that is what makes the canonical filtration computable and checkable.

## 15.4　Certificates: the filtration can be checked quickly

The paper's Theorem A and Corollary 24.8: for module lattices of bounded rank, the canonical filtration has a **certificate of polynomial length** that a deterministic algorithm can check in polynomial time. The certificate consists of a family of **integral forms**. Why can integral forms prove "there is no denser sublattice"?

**Integral forms**　A positive definite symmetric bilinear form $\varphi$ on a lattice that takes only integer values on the lattice is called an integral form.

**Lemma 15.9 (a)**　If an integral form $\varphi$ satisfies $\varphi\le e^{\Omega}h$ ($h$ is the original metric of the lattice), then every nonzero sublattice has slope $\mu(W)\le\tfrac12\Omega$. In particular, the maximal slope of an integral lattice is $\le0$ (an observation of André).

**The core of the proof is a single sentence**: the Gram matrix of $\varphi$ on a sublattice $W$ is a **positive definite integer matrix**, so its determinant is a **positive integer, at least 1**. Comparing this lower bound with the upper bound given by $\varphi\le e^\Omega h$ shows that $\det_h W$ cannot be too small, i.e. $W$ cannot be too dense.

> **An integer cannot be smaller than 1.**　This seemingly trivial fact is the whole source of "integral things must be long". Chapter 18 will show that it is also the foundation of Theorem C in the GRH proof.

## 15.5　How it is computed (outline of Part 3)

Part 3 of the paper views a module lattice as a "Hermitian vector bundle" over the ring of integers $O_N$ of the totally real subfield $\mathbb Q(\zeta+\zeta^{-1})$, and then constructs integral forms on a series of **Weyl modules** (submodules of exterior powers and tensor products, corresponding to irreducible representations of $GL$). The algorithm Approx repeatedly does three things:

- **Square-root step**: from integral forms on larger shapes, obtain integral forms with better bounds on smaller shapes;
- **Improvement step**: either push the bound on the integral forms lower, or output a saturated submodule, which is a term of the canonical filtration;
- **Rank-2 algorithm**: at the bottom level, use Gauss reduction (Chapter 8).

The integral forms themselves come from **discrete Gaussian samples** on the dual lattice, and the discrete Gaussian sampling comes from the quantum algorithm of Part 1. This is where quantum computation enters.

## Exercises

15.1　A lattice has basis $(1,0),(0,3)$. Draw the canonical polygon and find the canonical filtration.

15.2　Prove: if $X$ is an integral lattice, then $\det X$ is the square root of a positive integer, so $\deg X\le0$.

15.3　Why does the module structure turn "one short vector" into "an $n$-dimensional dense sublattice"? Explain using the fact that the action of $x$ is an isometry.
