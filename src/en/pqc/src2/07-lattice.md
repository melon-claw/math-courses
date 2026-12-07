# Chapter 7　Lattices, Bases and Gram Matrices

## 7.1　Starting from plane vectors

From high school: two non-collinear vectors $\mathbf b_1,\mathbf b_2$ in the plane can express any vector in the plane as $x_1\mathbf b_1+x_2\mathbf b_2$ ($x_1,x_2$ real). What if only **integer** coefficients are allowed?

**Definition**　Let $\mathbf b_1,\dots,\mathbf b_n$ be linearly independent vectors in $\mathbb R^m$. The set of all their integer combinations
$$L=\{x_1\mathbf b_1+\cdots+x_n\mathbf b_n:\ x_i\in\mathbb Z\}$$
is called a **lattice**; $\mathbf b_1,\dots,\mathbf b_n$ is a **basis** of it, and $n$ is its **rank** (dimension).

The simplest example is $\mathbb Z^2$: all integer points in the plane, with basis $(1,0)$ and $(0,1)$. A lattice is an infinite "grid of points" that looks the same everywhere, like atoms in a crystal or trees in an orchard.

Arranging the basis vectors as the columns of a matrix $B=[\mathbf b_1\ \cdots\ \mathbf b_n]$, the lattice is $L=B\mathbb Z^n$.

## 7.2　One lattice, many bases

$\mathbb Z^2$ also has the basis $(1,0)$ and $(1,1)$, because $(0,1)=(1,1)-(1,0)$. It can even be $(5,8)$ and $(3,5)$:

$$\begin{pmatrix}5&3\\8&5\end{pmatrix},\qquad \det=25-24=1.$$

**Theorem**　$B$ and $B'$ generate the same lattice if and only if $B'=BU$, where $U$ is an integer matrix with $\det U=\pm1$ (a **unimodular matrix**).

Reason: the inverse $U^{-1}=\frac{1}{\det U}\operatorname{adj}U$ must also be an integer matrix, which requires $\det U=\pm1$.

**Good bases and bad bases**　$(1,0),(0,1)$ are short and perpendicular: a "good basis"; $(5,8),(3,5)$ are long and nearly parallel: a "bad basis". In two dimensions you can see at a glance that they generate the same lattice; in 500 dimensions, **given a bad basis, it is almost impossible to recover a good one**. This is the trapdoor of lattice cryptography: the private key is a good basis (or equivalent short vectors), and the public key is a bad basis.

::: {.box .try}
**Try it**　Section 7 of the web page: drag the two basis vectors and see the grid they generate; click "scramble" to replace the good basis with a bad basis of the same lattice.
:::

## 7.3　Volume: the fundamental parallelepiped and the determinant

The parallelogram spanned by the basis vectors (a parallelepiped in higher dimensions), $\{\sum t_i\mathbf b_i: 0\le t_i<1\}$, is called a **fundamental domain**. Translating it to every lattice point tiles the whole space exactly, with no overlaps.

So the volume of the fundamental domain does not depend on which basis is chosen; it is a property of the lattice itself, written $\det L$ and called the **determinant** or **covolume** of the lattice. It says "how much space each lattice point takes up": the smaller $\det L$, the denser the lattice.

- When $B$ is square, $\det L=|\det B|$.
- In general ($B$ is $m\times n$, $m>n$), use the **Gram matrix** $G=B^{\mathsf T}B$, with $G_{ij}=\langle\mathbf b_i,\mathbf b_j\rangle$:
$$\det L=\sqrt{\det G}.$$

**Why**　In two dimensions $\det G=|\mathbf b_1|^2|\mathbf b_2|^2-\langle\mathbf b_1,\mathbf b_2\rangle^2=|\mathbf b_1|^2|\mathbf b_2|^2\sin^2\theta$, which is exactly the square of the area of the parallelogram.

**The Gram matrix remembers the whole "shape" of the lattice**: lengths and angles. Rotating the whole lattice does not change $G$. In Anthropic's Paper 1, lattices are always "given by the Gram matrix of a basis", with no coordinates needed.

**Hadamard's inequality**　$\det L\le|\mathbf b_1|\cdot|\mathbf b_2|\cdots|\mathbf b_n|$, with equality if and only if the basis is pairwise perpendicular. So "all basis vectors short" $\Rightarrow$ "small volume".

::: {.box .grh}
**Where this meets GRH**　The upper-bound side of the GRH proof (Lean file `TwistedLattice`) is exactly this Hadamard inequality: Theorem A gives a set of **short** integral forms, so the Gram determinant of the lattice they span is **small** (`covolumeLe_of_normSqAt_le`). The lower-bound side (Theorem C) proves the same determinant cannot be too small. Squeezing from both sides gives the main inequality.

Here we will use it the other way round: given the determinant, **how short is the shortest vector** in the lattice (Minkowski's theorem, Chapter 8)?
:::

## 7.4　Sublattices, quotients and "volume per dimension"

Some of the vectors of a lattice $L$ can also span a lattice $W$ of smaller rank (a **sublattice**). If $W$ is exactly the intersection of $L$ with some subspace, it is called a **primitive sublattice**.

To compare which of several sublattices of different ranks is "denser", the volume must be averaged over dimensions:
$$\mathrm{nd}(W)=(\det W)^{1/\operatorname{rank}W}.$$
This is called the **normalized determinant**. For example in $\mathbb Z^2$, the one-dimensional sublattice spanned by $(1,0)$ has $\mathrm{nd}=1$, and so does the whole lattice; the sublattice spanned by $(1,1)$ has $\mathrm{nd}=\sqrt2$ and is sparser.

This quantity is the protagonist of Volume 3: the "canonical filtration" of Anthropic's Paper 1 peels a lattice layer by layer, starting from the densest sublattice by $\mathrm{nd}$. Its logarithm $-\ln\mathrm{nd}$ is called the **slope**, a name that comes from vector bundles in algebraic geometry.

## 7.5　Dual lattices and integral lattices

**Dual lattice**　$L^*=\{\mathbf y\in\operatorname{span}L:\ \langle\mathbf y,\mathbf x\rangle\in\mathbb Z\ \text{for all}\ \mathbf x\in L\}$. If $L=B\mathbb Z^n$ (square), then $L^*=B^{-\mathsf T}\mathbb Z^n$ and $\det L^*=1/\det L$.

Example: $L=2\mathbb Z\times\mathbb Z$ (sparse horizontally, dense vertically); then $L^*=\tfrac12\mathbb Z\times\mathbb Z$ (dense horizontally). **Where the original lattice is sparse, the dual lattice is dense.** The "dual attack" on LWE and Paper 3's "converse of dual attacks" are both based on this correspondence.

**Integral lattices**　If the Gram matrix is all integers, i.e. all inner products $\langle\mathbf x,\mathbf y\rangle\in\mathbb Z$, the lattice is called integral. Then $L\subseteq L^*$, and for every nonzero vector $|\mathbf x|^2$ is a positive integer, so $|\mathbf x|\ge1$.

> In an integral lattice "there is no nonzero vector shorter than 1". This seemingly trivial fact gives the "absolute" decoding radii $\tfrac12$ and 1 in Paper 1; in the GRH proof, an advanced version of it is Theorem C, "integral forms must be long".

## Exercises

7.1　Check that $(5,8),(3,5)$ generate $\mathbb Z^2$: write $(1,0)$ and $(0,1)$ as integer combinations of them.

7.2　A lattice $L$ has basis $(2,0)$ and $(1,3)$. Find the Gram matrix and $\det L$. Is $(2,0),(3,3)$ a basis of the same lattice?

7.3　Find a basis of the dual of the lattice in Exercise 7.2, and check that $\det L^*=1/\det L$.

7.4　$E_8$ and $\mathbb Z^n$ are both integral lattices. Explain why any two points of an integral lattice are at distance at least 1.
