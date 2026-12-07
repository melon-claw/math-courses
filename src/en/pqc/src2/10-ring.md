# Chapter 10　Polynomial Rings and the NTT

## 10.1　Why add structure

The public key of plain LWE is an $m\times n$ random matrix; at $n=768$ that is hundreds of thousands of numbers, which is too big. The solution: give the matrix a pattern, so that storing one row generates the whole thing.

## 10.2　The ring $R_q=\mathbb Z_q[x]/(x^n+1)$

Consider polynomials of degree less than $n$ with coefficients in $\mathbb Z_q$. Addition is term by term; multiplication expands as usual, then uses $x^n=-1$ to "fold back" the high-degree terms (**negacyclic convolution**).

**Example**　$q=17$, $n=4$, $f=1+2x+3x^3$, $g=2+x^2+x^3$. Expanding gives $x^4,x^5,x^6$ terms; folding back with $x^4=-1$, $x^5=-x$, $x^6=-x^2$:
$$fg=x+15x^2+9x^3\quad(\text{in } R_{17}).$$

**Why $x^n+1$**　When $n$ is a power of 2, $x^n+1$ is the $2n$-th **cyclotomic polynomial** $\Phi_{2n}(x)$, whose roots are the primitive $2n$-th roots of unity $e^{2\pi ik/2n}$ ($k$ odd). So $\mathbb Z[x]/(x^n+1)$ is the ring of integers $\mathbb Z[\zeta_{2n}]$ of the cyclotomic field $\mathbb Q(\zeta_{2n})$. ML-KEM and ML-DSA both take $n=256$, i.e. the 512th cyclotomic field.

**Multiplying by a polynomial = multiplying by a special matrix**　Multiplication by $a(x)$ is a linear map on $R_q$, and in its matrix each column is the previous column "shifted down one place cyclically, with the overflowing term negated". An $n\times n$ matrix is determined by only $n$ numbers, saving a factor of $n$ in storage.

## 10.3　Ring-LWE and Module-LWE

**Ring-LWE**　Secret $s\in R_q$ (with small coefficients), samples $(a,\ b=a\cdot s+e)$, with $a$ uniformly random and $e$ with small coefficients. One sample is equivalent to $n$ ordinary LWE equations.

**Module-LWE**　The compromise: the secret is a vector of $k$ ring elements $\mathbf s\in R_q^k$, and the matrix is $\mathbf A\in R_q^{k\times k}$:
$$\mathbf b=\mathbf A\mathbf s+\mathbf e.$$
Expanded into integers this is a $kn$-dimensional LWE instance, but the matrix is determined by $k^2$ ring elements. ML-KEM takes $n=256$, $k=2,3,4$ (for ML-KEM-512/768/1024). **To raise the security level, only the rank $k$ grows; the degree of the ring stays $n=256$.**

The corresponding lattice is called a **module lattice**: it is a lattice in $\mathbb Z^{kn}$ that is also a module over the ring $\mathbb Z[x]/(x^n+1)$, and "multiplication by $x$" is one of its symmetries (rotation plus sign change, preserving length).

> **Remember this; it is key in Volume 3.**　The algorithm of Anthropic's Paper 1 is quasi-polynomial time for **fixed rank $k$ and growing $n$**, whereas the standards **fix $n=256$ and use $k$ to tune security**. The paper itself says its algorithm is not practical for the ML-KEM and ML-DSA parameters; the asymptotic speedup only appears as $n$ grows.

## 10.4　The NTT: making multiplication fast

Multiplying two degree-256 polynomials directly takes $256^2=65536$ multiplications. The **number theoretic transform (NTT)** is the mod-$q$ version of the fast Fourier transform and brings this down to about $n\log n$.

**Idea: evaluate at the roots**　If $x^n+1$ factors into linear factors $\prod(x-\omega_j)$ over $\mathbb Z_q$, then by the Chinese Remainder Theorem (Chapter 1!)
$$R_q\cong\mathbb Z_q\times\cdots\times\mathbb Z_q,\qquad f\mapsto\big(f(\omega_1),\dots,f(\omega_n)\big).$$
On the right, polynomial multiplication becomes **pointwise multiplication**.

**Example**　For $q=17$, the roots of $x^4+1$ are $2,8,9,15$ (all primitive 8th roots of unity mod 17). For $f,g$ above:
$$f\mapsto(12,6,13,7),\quad g\mapsto(14,0,13,15),\quad f\cdot g\mapsto(15,0,16,3).$$
And the values of $x+15x^2+9x^3$ at these four points are exactly $(15,0,16,3)$.

**Fast**　Evaluation and interpolation use a divide-and-conquer "butterfly" structure (just like the FFT), with $n/2$ multiplications per layer and $\log_2n$ layers.

**ML-KEM's choice**　$q=3329$ and $q-1=3328=2^8\cdot13$, so $\mathbb Z_{3329}$ has primitive 256th roots of unity (ML-KEM uses $\zeta=17$, with $17^{128}\equiv-1$) but no 512th ones. So $x^{256}+1$ only factors into 128 **quadratic** factors; the NTT does 7 layers instead of 8, and finally multiplies on 128 quadratic polynomials one by one.

::: {.box .grh}
**Where this meets GRH**　"How does $x^n+1$ factor mod $q$" is the algebraic number theory question "how does the prime $q$ split in the cyclotomic field $\mathbb Q(\zeta_{2n})$": it splits completely when $q\equiv1\pmod{2n}$. Dirichlet's theorem guarantees infinitely many such primes, and GRH controls how large the smallest one is and how evenly they are distributed among residue classes. The Dedekind zeta function of a cyclotomic field, $\zeta_{\mathbb Q(\zeta_m)}(s)=\prod_\chi L(s,\chi)$, is exactly the product of all Dirichlet $L$-functions mod $m$, so GRH holds for its zeros too.

Earlier ideal-lattice attacks (2016–2017, on the short generator problem for cyclotomic ideal lattices) used some number-theoretic assumptions (including GRH and heuristic assumptions); Paper 2 also notes that earlier random self-reductions on ideal and module lattices (de Boer et al.) all assumed GRH. Anthropic's Paper 1 and its formalization do **not** assume GRH.
:::

## Exercises

10.1　In $R_{17}=\mathbb Z_{17}[x]/(x^4+1)$ compute $x\cdot(1+2x+3x^2+4x^3)$. See what "multiplying by $x$" does to the coefficients.

10.2　Check that $2$ is a primitive 8th root of unity mod 17: $2^8\equiv1$, $2^4\equiv-1$.

10.3　In ML-KEM-768, how many ring elements does the public matrix $\mathbf A$ have? Expanded into integer LWE, how big is the matrix?

10.4　Why is it important that ML-KEM's choice $q=3329$ satisfies $256\mid q-1$?
