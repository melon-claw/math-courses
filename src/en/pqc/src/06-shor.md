# Chapter 6　Shor's Algorithm: the End of RSA and DH

In 1994 Peter Shor proved that a quantum computer can factor integers and compute discrete logarithms in polynomial time. This is where the whole post-quantum migration begins.

## 6.1　Step one: factoring ⇐ order finding (purely classical)

Let $N$ be the odd composite to be factored (not a prime power). Pick a random $a$; if $\gcd(a,N)>1$ we have already found a factor. Otherwise:

1. Find the **order** $r$ of $a$ mod $N$: the smallest $r$ with $a^r\equiv1\pmod N$. (This step is handed to the quantum computer.)
2. If $r$ is even, let $x=a^{r/2}\bmod N$. Then $x^2\equiv1$, i.e. $N\mid(x-1)(x+1)$.
3. If $x\not\equiv-1$, then $N$ divides neither $x+1$ nor $x-1$ (because $r$ is minimal), so $\gcd(x-1,N)$ is a nontrivial factor of $N$.

This is exactly the "fake square root of 1" trick from Miller–Rabin in Chapter 4. One can prove (by looking at the order mod each prime factor separately with the Chinese Remainder Theorem) that a random $a$ satisfies "$r$ even and $x\not\equiv-1$" with probability at least one half.

**Example 1**　$N=15$, $a=7$: $7,4,13,1$, so $r=4$. $x=7^2\bmod15=4$. $\gcd(3,15)=3$, $\gcd(5,15)=5$.

**Example 2**　$N=21$, $a=2$: $2,4,8,16,11,1$, $r=6$. $x=2^3=8$. $\gcd(7,21)=7$, $\gcd(9,21)=3$.

So **factoring reduces to order finding**. Classically, order finding is as hard as factoring; quantumly, it is easy.

## 6.2　Step two: order finding = period finding (quantum)

The function $f(x)=a^x\bmod N$ has period $r$: $f(x+r)=f(x)$. The quantum algorithm:

1. Prepare two registers; the first has $n$ bits, with $Q=2^n\approx N^2$. Apply $H^{\otimes n}$ to the first register to get a uniform superposition.
2. Compute $f$ with a fast-exponentiation circuit: $\frac1{\sqrt Q}\sum_x|x\rangle|a^x\bmod N\rangle$.
3. Measure the second register and get some value $y_0$. The first register collapses onto all $x$ with $a^x\equiv y_0$: $x_0,x_0+r,x_0+2r,\dots$, a periodic state. (In fact this step can be skipped without changing the conclusion.)
4. Apply the QFT to the first register and measure, getting $k$.

By Chapter 5, $k$ concentrates near integer multiples of $Q/r$. In general $r\nmid Q$, so the peaks do not land exactly on integers, but there are very tall spikes near $jQ/r$. So
$$\frac kQ\approx\frac jr\qquad\text{(for some unknown }j\text{)}.$$

## 6.3　Step three: continued fractions turn the decimal back into a fraction

Given $k/Q$, we want the best approximating fraction $j/r$ with denominator at most $N$. This is exactly what **continued fractions** are good at: choosing $Q\ge N^2$ guarantees the approximation is good enough, and one of the convergents of the continued fraction is $j/r$.

**Example**　$N=21$, $a=2$ ($r=6$), with $Q=512$. The peaks are near $512j/6\approx 0,\ 85.3,\ 170.7,\ 256,\ 341.3,\ 426.7$. Suppose we measure $k=427$:
$$\frac{427}{512}=0.83398\ldots=\cfrac{1}{1+\cfrac{1}{5+\cfrac{1}{\ddots}}}$$
The convergents are $1,\ \tfrac56,\ \ldots$. The denominator 6 of $\tfrac56$ is the candidate $r$, and indeed $2^6\equiv1\pmod{21}$.

If $j$ and $r$ share a common factor, the denominator obtained will be a divisor of $r$; run a few more times and take the least common multiple.

::: {.box .try}
**Try it**　Section 6 of the web page: choose $N$ and $a$, see the periodic plot of $a^x\bmod N$ and the spikes after the QFT, click "measure" to sample a random $k$, watch the continued fraction recover $r$, and finally factor $N$ with a gcd.
:::

## 6.4　Discrete logarithms and elliptic curves: the same trick

To find $x$ in $g^x=h$: consider the two-variable function $f(u,v)=g^uh^{-v}=g^{u-xv}$. It is invariant under $(u,v)\mapsto(u+x,v+1)$, i.e. $f$ is constant on the family of lines $u-xv=$ const. A two-dimensional QFT on two registers gives frequencies $(k_1,k_2)$ with $k_2\equiv -xk_1$ (mod the order of the group), from which $x$ follows. Elliptic curves work exactly the same way, with $g^u$ replaced by $uP$.

## 6.5　A unified view: the hidden subgroup problem

Abstracting the three examples:

**Hidden subgroup problem (HSP)**　A group $G$, an unknown subgroup $H$, and a function $f:G\to S$ that is constant on each coset of $H$ and takes different values on different cosets. Given a circuit computing $f$, find $H$.

- Order finding: $G=\mathbb Z$, $H=r\mathbb Z$.
- Discrete logarithm: $G=\mathbb Z_m\times\mathbb Z_m$, $H=\{(xv,v)\}$.
- Elliptic curves: as above.

**Theorem**　When $G$ is a **finite abelian group** (or a "nice" abelian group like $\mathbb Z^k$ or $\mathbb R^k$), HSP has a polynomial-time quantum algorithm. The method is always the same: uniform superposition → compute $f$ → Fourier transform (with the characters of $G$) → measure → classical post-processing.

What about **non-abelian groups**? This is where the story turns to lattices.

- HSP for the **dihedral group** $D_N$ (the symmetry group of a regular $N$-gon): in 2004 Regev proved that solving it efficiently (in a certain form) would solve the unique shortest vector problem on lattices.
- The best known quantum algorithm is the **Kuperberg sieve** (2005): subexponential time $2^{O(\sqrt{\log N})}$, not polynomial.

So lattice problems seem "immune to Shor": behind them is a non-abelian HSP, which quantum computers are not good at. This is one intuition behind NIST choosing lattices for the post-quantum standards.

::: {.box .grh}
**Preview: Volume 3**　The quantum part of Anthropic's Paper 1 turns a lattice problem into exactly such a **hidden subgroup problem**: it builds a "class state" (a superposition over all bases of a lattice, sorted by Gram matrix), whose symmetry group hides a subgroup, and then finds it with a **Kuperberg-style sieve**. The difference is that the group structure there is carefully chosen (a 2-group), and combined with the Stuhler–Grayson "canonical filtration" it gives quasi-polynomial time. Understanding Chapter 6 is enough to read the quantum skeleton of that paper.
:::

## 6.6　How big a quantum computer is needed

Shor's algorithm needs a **fault-tolerant** quantum computer: physical qubits make errors, and many physical qubits are needed to encode one "logical qubit".

| Estimate | Target | Physical qubits | Time |
|----|--|---|--|
| Gidney (Google, 2025) | RSA-2048 | fewer than 1 million | less than 1 week |
| Alice & Bob (October 2026, cat qubits) | RSA-2048 | about 22,600 | about 3 days |
| Same | 256-bit elliptic curves | about 29,600 | about 1 hour |

These are all theoretical estimates; no such machine exists today. But the estimates are falling fast, and "harvest now, decrypt later" means today's secrets must hold up for more than a decade. That is the reason for "migrate as soon as possible".

## 6.7　Summary and preview of Volume 2

- The hard problems behind RSA, DH and ECC are all **hidden periods in abelian groups**, and Shor's algorithm finds them in polynomial time with the QFT.
- A replacement needs a hard problem that cannot be turned into an abelian HSP. NIST chose **lattices**:
  - **ML-KEM** (formerly Kyber): key encapsulation based on Module-LWE, replacing ECDH / RSA key exchange;
  - **ML-DSA** (formerly Dilithium): signatures based on Module-LWE and Module-SIS;
  - **SLH-DSA** (formerly SPHINCS+): signatures relying only on hash functions, as insurance "not betting on lattices".

Volume 2 starts from high-school vectors and covers lattices, shortest vectors, LWE, the polynomial ring $\mathbb Z_q[x]/(x^{256}+1)$ and the number theoretic transform, and finally walks through ML-KEM and ML-DSA in full.

## Exercises

6.1　Run the classical part of §6.1 with $N=15$, $a=2$.

6.2　With $N=15$, $a=14$, what is $r$? Why does this $a$ fail?

6.3　$N=21$, $Q=512$: if we measure $k=171$, use continued fractions to find a candidate for $r$.

6.4　Why does §6.2 take $Q\approx N^2$ rather than $Q\approx N$?
