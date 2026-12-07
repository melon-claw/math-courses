# Chapter 2　Multiplicative Groups, Fermat and Euler

## 2.1　Groups: an abstract but labor-saving idea

**Definition**　A set $G$ with an operation $\cdot$ is called a **group** if: the operation is associative; there is an identity element $e$; and every element $g$ has an inverse $g^{-1}$. If it is also commutative, it is called an **abelian group**.

Examples:

- Integer addition $(\mathbb Z,+)$, with identity 0.
- Addition mod $n$, $(\mathbb Z/n\mathbb Z,+)$, with $n$ elements.
- **The multiplicative group mod $n$**, $(\mathbb Z/n\mathbb Z)^\times$: all remainders coprime to $n$, with multiplication mod $n$. Chapter 1 showed that these are exactly the numbers with inverses.
- Rotations of the plane, and the symmetries of a regular $n$-gon (the "dihedral group" of Chapter 6).

**Definition**　The number of elements of $(\mathbb Z/n\mathbb Z)^\times$ is written $\varphi(n)$ and called **Euler's totient function**.

- $p$ prime: $\varphi(p)=p-1$.
- $n=pq$ (two different primes): $\varphi(n)=(p-1)(q-1)$. Reason: among $1..pq$, $q$ numbers are divisible by $p$, $p$ are divisible by $q$, and 1 is divisible by both, so $\varphi=pq-p-q+1$.

## 2.2　Order and Lagrange's theorem

**Definition**　The **order** of a group element $g$ is the smallest positive integer $r$ with $g^r=e$.

Example: mod 7, the powers of $3$ are $3,2,6,4,5,1$, so 3 has order 6; the powers of $2$ are $2,4,1$, so it has order 3.

**Lagrange's theorem**　In a finite group, the order of every element divides the number of elements $|G|$.

Proof idea: the powers of $g$, $\{e,g,\dots,g^{r-1}\}$, form a subgroup $H$. Cut $G$ into "cosets" $aH=\{ah: h\in H\}$; each piece has exactly $r$ elements, and two pieces are either identical or disjoint. So $r\mid |G|$.

> Remember the idea of a **coset**: the "hidden subgroup problem" of Chapter 6 is exactly this: a function is constant on each coset, and we want to find the subgroup $H$.

## 2.3　Fermat's little theorem and Euler's theorem

Lagrange's theorem immediately gives:

**Euler's theorem**　If $\gcd(a,n)=1$, then $a^{\varphi(n)}\equiv 1 \pmod n$.

**Fermat's little theorem**　If $p$ is prime and $p\nmid a$, then $a^{p-1}\equiv 1\pmod p$.

For example $2^{10}\equiv 1\pmod{11}$: $2^{10}=1024=93\cdot 11+1$.

These two theorems are the reason RSA decryption works (Chapter 3), and the starting point of the Fermat primality test (Chapter 4).

## 2.4　Cyclic groups, primitive roots and discrete logarithms

**Theorem**　If $p$ is prime, $(\mathbb Z/p\mathbb Z)^\times$ is a **cyclic group**: there is an element $g$ (called a **primitive root**) whose powers $g^1,g^2,\dots,g^{p-1}$ run through exactly $1,\dots,p-1$.

Example: the primitive roots mod 11 are $2, 6, 7, 8$.

Since every $h\in(\mathbb Z/p\mathbb Z)^\times$ can be written as $h=g^x$, we can ask:

**Discrete logarithm problem (DLP)**　Given $p, g, h$, find $x$ with $g^x\equiv h\pmod p$.

Computing $g^x$ forwards with fast exponentiation takes only $\log x$ steps; finding $x$ backwards, the best known classical algorithm (the number field sieve) needs time of order $\exp\!\big(c\,(\ln p)^{1/3}(\ln\ln p)^{2/3}\big)$, which is infeasible for a 2048-bit $p$. $g^x$ looks like it jumps around $1..p-1$ at random:

::: {.box .try}
**Try it**　Section 2 of the web page, the "modular clock": arrange $1..p-1$ in a circle and draw the jumps $x\mapsto g^x$. A primitive root visits the whole circle; a non-primitive root only visits a small cycle (a subgroup).
:::

## 2.5　Characters: the "pure tones" of a group

This section is one of the deepest interfaces between this book and GRH, and it sets up the quantum Fourier transform of Chapter 5.

**Definition**　A **character** of an abelian group $G$ is a map $\chi:G\to\mathbb C^\times$ with $\chi(ab)=\chi(a)\chi(b)$.

For the additive group $\mathbb Z/N\mathbb Z$, the characters are exactly
$$\chi_k(x)=e^{2\pi i\,kx/N}=\omega^{kx},\qquad k=0,1,\dots,N-1,\quad \omega=e^{2\pi i/N}.$$
They are points on the unit circle turning at different "frequencies" $k$, like pure tones in sound.

**Orthogonality**　$\displaystyle\sum_{x=0}^{N-1}\chi_k(x)\overline{\chi_l(x)}=\begin{cases}N,&k=l\\0,&k\ne l.\end{cases}$

Proof: when $k\ne l$ this is a geometric series with ratio $\omega^{k-l}\ne1$, whose sum is $\frac{1-\omega^{(k-l)N}}{1-\omega^{k-l}}=0$.

Orthogonality means any function $f:\mathbb Z/N\mathbb Z\to\mathbb C$ can be decomposed uniquely as a superposition of pure tones, with coefficients
$$\hat f(k)=\frac1{\sqrt N}\sum_x f(x)\,\omega^{-kx}.$$
This is the **discrete Fourier transform** (DFT).

**The key phenomenon**　If $f$ has period $r$ (with $r\mid N$), then $\hat f(k)$ is nonzero only when $k$ is a multiple of $N/r$. **The shorter the period, the sparser the peaks in the spectrum.** Shor's algorithm in Chapter 6 uses exactly this to "hear" the period.

::: {.box .grh}
**Where this meets GRH**　The characters of the multiplicative group $(\mathbb Z/q\mathbb Z)^\times$ are exactly the **Dirichlet characters**. Extending them to all integers (with value 0 when not coprime) gives Dirichlet $L$-functions
$$L(s,\chi)=\sum_{n\ge1}\frac{\chi(n)}{n^s}=\prod_p\frac{1}{1-\chi(p)p^{-s}}.$$
GRH says precisely that the nontrivial zeros of these $L(s,\chi)$ all lie on $\operatorname{Re}s=\tfrac12$. Using the orthogonality of characters to "sieve out" the primes congruent to $a$ mod $q$ is how Dirichlet's theorem is proved. The same orthogonality becomes the quantum Fourier transform in Chapter 5.
:::

## Exercises

2.1　Find $\varphi(15)$ and list all elements of $(\mathbb Z/15\mathbb Z)^\times$.

2.2　Find the order of $2$ mod $13$. Is 2 a primitive root mod 13?

2.3　Use Euler's theorem to compute $7^{222}\bmod 15$.

2.4　Let $N=8$, $f(x)=1$ ($x$ even), $f(x)=0$ ($x$ odd). What is the period of $f$? Compute $\hat f(k)$ and check that it is nonzero only at $k=0,4$.

2.5　Prove: if $g$ has order $r$, then $g^m=e$ if and only if $r\mid m$.
