# Answers to Exercises {.unnumbered}

**Chapter 7**

7.1　$(1,0)=5(5,8)-8(3,5)=(25-24,\,40-40)$; $(0,1)=-3(5,8)+5(3,5)=(0,1)$.

7.2　$G=\begin{pmatrix}4&2\\2&10\end{pmatrix}$, $\det G=36$, $\det L=6$. $(3,3)=(1,3)+(2,0)$, and the change-of-basis matrix $\begin{pmatrix}1&1\\0&1\end{pmatrix}$ has determinant 1, so it is a basis of the same lattice.

7.3　$B=\begin{pmatrix}2&1\\0&3\end{pmatrix}$, $B^{-\mathsf T}=\frac16\begin{pmatrix}3&0\\-1&2\end{pmatrix}$; dual basis $(\tfrac12,-\tfrac16)$, $(0,\tfrac13)$, with determinant $\tfrac16$.

7.4　The difference of two lattice points is again a lattice point; its squared length is a positive integer, hence at least 1.

**Chapter 8**

8.1　Good basis: the coefficients $(2.4,3.6)$ of $\mathbf t$ round to $(2,4)$, at distance $\approx0.57$, which is correct. Bad basis: the coefficients $(1.2,-1.2)$ round to $(1,-1)$, giving $(5,8)-(3,5)=(2,3)$ at distance $\approx0.72$, not the closest point.

8.2　$\det L=11$; Minkowski's bound is $\sqrt2\cdot\sqrt{11}\approx4.69$. Gauss reduction: $|(1,3)|^2=10<17$, so let $\mathbf b_1=(1,3)$; $\mu=\operatorname{round}(7/10)=1$, $\mathbf b_2=(4,1)-(1,3)=(3,-2)$, $|\mathbf b_2|^2=13>10$; stop. $\lambda_1=\sqrt{10}\approx3.16$.

8.3　The proof uses $\tfrac12\mathbf s_2-\tfrac12\mathbf s_1\in S$, which needs $-\mathbf s_1\in S$ (symmetry) and convexity. Counterexample: $L=\mathbb Z^2$, $S=(0.1,\,0.9)\times(-100,\,100)$; it is convex with area $160>4$, but its $x$-coordinate can never be an integer, so it contains no lattice point.

**Chapter 9**

9.1　$S=\{3,5,6\}$: $\mathbf u=(8,3,14,6)$, $v=(12+11+14+8)\bmod17=11$. Decryption gives $11-\langle\mathbf u,\mathbf s\rangle\equiv9$, close to 8, so 1 (total noise $1+0+0=1$).

9.2　At most $|S|=k$. We need $k<q/4=4.25$, so $k\le4$.

9.3　Take any $n$ linearly independent equations and solve for $\mathbf s$ directly with Gaussian elimination mod $q$.

**Chapter 10**

10.1　$x+2x^2+3x^3+4x^4=-4+x+2x^2+3x^3\equiv13+x+2x^2+3x^3$. The coefficients shift right cyclically by one place, and the one that overflows changes sign.

10.2　$2^4=16\equiv-1$, $2^8\equiv1$, and $2^k\not\equiv1$ for $k<8$.

10.3　$3\times3=9$ ring elements; expanded, a $768\times768$ integer matrix.

10.4　Then $\mathbb Z_q$ has 256th roots of unity, $x^{256}+1$ factors into 128 quadratic factors, and the NTT can speed multiplication up to $O(n\log n)$.

**Chapter 11**

11.1　The seed is 32 bytes, far smaller than the matrix. Storing it directly would take $9\times256\times12/8=3456$ bytes.

11.2　$3\times256\times12/8=1152$, plus 32 gives 1184.

11.3　$(\mathbf A\mathbf s)^{\mathsf T}\mathbf r=\mathbf s^{\mathsf T}\mathbf A^{\mathsf T}\mathbf r$ requires swapping the order in each product of ring elements, which holds only because the ring is commutative.

11.4　The attacker crafts "borderline" ciphertexts and observes whether decapsulation fails (for example, whether the server reports an error or the connection drops), learning a little about the private key each time, and recovers it after many queries.

**Chapter 12**

12.1　Public key $2\times256\times32=16384$ bytes, signature $256\times32=8192$ bytes.

12.2　10.

12.3　The hashes of the two messages differ in some bits, so the two signatures together reveal both $x_{i,0}$ and $x_{i,1}$ at those bits, and the attacker can assemble a signature for a third message.

12.4　The value of a signature lies in being verifiable "now"; forging an old signature in the future is usually useless. But things that live very long and cannot be updated (firmware, hardware roots of trust, long-term certificates) must use quantum-resistant signatures now, or they cannot be replaced once quantum computers appear.

# References {.unnumbered}

- NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA), August 2024
- O. Regev, *On lattices, learning with errors, random linear codes, and cryptography* (2005)
- C. Peikert, *A decade of lattice cryptography* (2016)
- V. Lyubashevsky, *Fiat–Shamir with aborts* (2009)
- Anthropic, the four lattice papers and Lean formalization: github.com/anthropics/formal-math/tree/main/lattices (Paper 1, §§9.6, 12.5)
- This series: the *Post-Quantum Cryptography Blackboard* web page; Chapter 4 of *Reading the GRH Proof Chapter by Chapter*
