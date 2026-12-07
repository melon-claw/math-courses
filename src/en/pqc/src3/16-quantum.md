# Chapter 16　Class States and Hidden Subgroups: the Quantum Part

## 16.1　A vector of length 1 is a reflection

Let $J$ be an integral lattice and $J^\sharp$ its dual (Chapter 7: $J\subseteq J^\sharp$). If $\mathbf u\in J$ has length 1, consider the reflection in $\mathbf u$:
$$h(\mathbf y)=\mathbf y-2\langle\mathbf y,\mathbf u\rangle\mathbf u.$$
It maps $J$ to itself ($\langle\mathbf y,\mathbf u\rangle$ is an integer), and for $\mathbf y\in J^\sharp$, $h(\mathbf y)-\mathbf y=-2\langle\mathbf y,\mathbf u\rangle\mathbf u\in2J$. That is,
$$(h-1)J^\sharp\subseteq2J.$$
The isometries satisfying this condition form an **elementary abelian 2-group** (every element squares to 1, and they commute). Finding these reflections finds all vectors of length 1 in $J$.

## 16.2　Minkowski's lemma: the Gram matrix plus a "class mod $2^\kappa$" identifies a basis

**Minkowski's lemma (1887)**　If an isometry $h$ of a lattice $L$ satisfies $(h-1)L\subseteq4L$, then $h=1$.

(This is another incarnation of "integers cannot be too small": an integer matrix of finite order that is congruent to the identity mod 4 must be the identity.)

Consequence: two bases with the same Gram matrix differ by an isometry; if they are also congruent mod $2^\kappa J$ ($\kappa\ge2$), that isometry is 1. So **"Gram matrix + class mod $2^\kappa J$" determines a basis uniquely**.

## 16.3　Class states

Superpose over all bases $B$ of $J^\sharp$:
$$\Theta=\sum_B f(\mathrm{Gram}(B))\,\big|\,B\bmod2^\kappa J,\ \mathrm{Gram}(B)\big\rangle,$$
where $f$ is a weight (in practice a discrete Gaussian). This is called a **class state**.

**The key property**　Let an automorphism $g$ of $J^\sharp/2^\kappa J$ act on $\Theta$:

- if $g$ comes from an isometry of $J$, $\Theta$ is unchanged (swapping for another basis with the same Gram matrix leaves the superposition the same);
- otherwise $g\Theta$ is **orthogonal** to $\Theta$ (by Minkowski's lemma, a basis is determined uniquely by its Gram matrix and class, so $g$ maps each term to a different term).

So $\Theta$ "hides" the isometry group. This is a state version of the **hidden subgroup problem** of Chapter 6. The whole isometry group can be very complicated (for example containing the symmetric group $S_r$, with no known efficient HSP algorithm), so the paper searches only in a carefully chosen **2-group**:
$$\Gamma=\{1+2X:\ XJ^\sharp\subseteq J\},\qquad\Gamma=\Gamma_0\supset\Gamma_1\supset\cdots\supset\Gamma_{\kappa-1}=\{1\},\quad\Gamma_i/\Gamma_{i+1}\cong\mathbb F_2^{r^2}.$$
The hidden subgroup $H=\Gamma\cap(\text{isometries})$ is exactly the isometries with $(h-1)J^\sharp\subseteq2J$ from §16.1 (plus the elements they induce).

## 16.4　Digging layer by layer: Simon's algorithm + Kuperberg-style combination

- Bottom layer: $\Gamma/\Gamma_1\cong\mathbb F_2^{r^2}$ is abelian. **Simon's algorithm** (the $\mathbb F_2$ version of the abelian HSP of Volume 1, §6.5) reads off $H\Gamma_1/\Gamma_1$ from states hiding the subgroup.
- One layer up: Imran–Ivanyos's **subgroup state conversion** combines $r^2+1$ states "hiding $H\Gamma_{i+1}$", by linear algebra over $\mathbb F_2$, into one state "hiding $H\Gamma_i$". The paper calls this an analogue of "combining two states into a better one" in the **Kuperberg sieve**.
- Each layer up multiplies the number of copies needed by about $r^2+1$; there are $\kappa\approx\log(\cdots)$ layers, so the total number of copies is $2^{O(\log^2(rR))}$.

**This is where the quasi-polynomial comes from**: $(\text{polynomial})^{\log}=2^{O(\log^2)}$.

## 16.5　Decoding = finding a vector of length 1

This is the most beautiful step of the paper. Let $\Lambda$ be an integral lattice and $\mathbf t\in\Lambda^\sharp$ a target, and suppose the coset $\mathbf t+\Lambda$ contains a short vector $\mathbf z$ with $\|\mathbf z\|<1$ (that is, $\mathbf t$ is very close to some lattice point).

1. $\langle\mathbf z,\mathbf z\rangle\equiv\langle\mathbf t,\mathbf t\rangle\pmod1$, so $\vartheta=1-\langle\mathbf z,\mathbf z\rangle\in(0,1]$ is determined by $\mathbf t$, without knowing $\mathbf z$.
2. Add a new direction $\mathbf e_0$ orthogonal to $\Lambda$, with $\langle\mathbf e_0,\mathbf e_0\rangle=\vartheta$.
3. The new lattice $J=\Lambda\oplus\mathbb Z(\mathbf t+\mathbf e_0)$ is **integral**, and $\mathbf z+\mathbf e_0\in J$ has length exactly 1!

So "find the lattice point closest to $\mathbf t$" becomes "find a vector of length 1 in the integral lattice $J$", which §§16.1–16.4 turn into a hidden subgroup problem.

**A one-dimensional example**　$\Lambda=2\mathbb Z$ (Gram matrix $(4)$), $\Lambda^\sharp=\tfrac12\mathbb Z$. Take $\mathbf t=\tfrac12$; in the coset, $\mathbf z=\tfrac12$ satisfies $|\mathbf z|<1$. $\vartheta=1-\tfrac14=\tfrac34$. The basis $\{2,\ \mathbf t+\mathbf e_0\}$ of the new lattice $J$ has Gram matrix
$$\begin{pmatrix}4&1\\1&\tfrac14+\tfrac34\end{pmatrix}=\begin{pmatrix}4&1\\1&1\end{pmatrix},$$
all integers, and the second basis vector has length 1.

## 16.6　From decoding to discrete Gaussians: Regev's quantum step

With a decoder in hand, the paper applies Regev's 2005 **quantum step** (the core of the reduction in Volume 2, §9.4):

- Put a Gaussian superposition of width $s$ on the lattice $\Lambda$, add a random offset; use the decoder to "erase" the lattice point and keep only the offset; apply the quantum Fourier transform; measure to get **discrete Gaussian samples of width about $1/s$ on the dual lattice $\Lambda^\sharp$**.
- These samples give shorter dual vectors, so one can decode at a smaller scale; iterating shrinks the length by $\sqrt2$ each time.

**Riemann's theta function is hiding here.**　The total mass of the discrete Gaussian, $\rho_s(L)=\sum_{\mathbf y\in L}e^{-\pi\|\mathbf y\|^2/s^2}$, is a theta series. The Poisson summation formula gives
$$\rho_s(L)=\frac{s^n}{\det L}\,\rho_{1/s}(L^*),$$
"a wide Gaussian on the lattice = a narrow Gaussian on the dual lattice". For $L=\mathbb Z$ this is exactly $\theta(1/t)=\sqrt t\,\theta(t)$, which Riemann used in 1859 to prove the functional equation of $\zeta(s)$ (step 4, "the functional equation", of *The Riemann Zeros Blackboard*). This formula is why the Fourier transform in the quantum step turns a lattice into its dual.

## Exercises

16.1　In $J=\mathbb Z^2$, which vectors have length 1? What matrices are the corresponding reflections? Check that $(h-1)\mathbb Z^2\subseteq2\mathbb Z^2$.

16.2　Using the method of §16.5, construct the integral lattice $J$ for $\Lambda=3\mathbb Z$, $\mathbf t=\tfrac13$, and write down its Gram matrix.

16.3　Why does the construction of class states need Minkowski's lemma? What would go wrong if two different bases could have the same Gram matrix and the same class mod $2^\kappa$?
