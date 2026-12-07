# Answers to Exercises {.unnumbered}

**Chapter 1**

1.1　$2^{10}=1024\equiv1\pmod{11}$, so $2^{100}\equiv1$.

1.2　$40=5\cdot7+5$, $7=1\cdot5+2$, $5=2\cdot2+1$. Back-substituting: $1=5-2\cdot2=5-2(7-5)=3\cdot5-2\cdot7=3(40-5\cdot7)-2\cdot7=3\cdot40-17\cdot7$. So $7^{-1}\equiv-17\equiv23\pmod{40}$. Check: $7\cdot23=161=4\cdot40+1$.

1.3　Among the candidates $2,11,20,29$ for $x\equiv2\pmod9$, $29\equiv1\pmod4$. Answer $x\equiv29\pmod{36}$.

1.4　If $p\nmid a$, then $\gcd(a,p)=1$, and there are $x,y$ with $ax+py=1$. Multiply both sides by $b$: $abx+pby=b$. Both terms on the left are divisible by $p$, so $p\mid b$.

1.5　No, because $\gcd(6,15)=3\ne1$. $6x$ mod 15 can only be $0,3,6,9,12$, never 1.

**Chapter 2**

2.1　$\varphi(15)=2\cdot4=8$: $\{1,2,4,7,8,11,13,14\}$.

2.2　Powers of $2$ mod 13: $2,4,8,3,6,12,11,9,5,10,7,1$. The order is 12, so it is a primitive root.

2.3　$\varphi(15)=8$, $222=27\cdot8+6$, $7^{222}\equiv7^6=(7^2)^3\equiv4^3=64\equiv4$.

2.4　Period 2. $f$ is 1 only at $x=0,2,4,6$, so $\hat f(k)=\frac1{\sqrt8}\sum_{j=0}^{3}\omega^{-2kj}$, where $\omega^{-2k}=(-i)^k$ is a 4th root of unity. The sum of the four terms is 4 when $4\mid k$ and 0 otherwise. So $\hat f(0)=\hat f(4)=4/\sqrt8=\sqrt2$, and the rest are 0.

2.5　Write $m=qr+s$, $0\le s<r$. $g^m=(g^r)^qg^s=g^s$. $g^s=e$ with $s<r$ forces $s=0$ ($r$ is minimal).

**Chapter 3**

3.1　$n=33$, $\varphi=20$, $d=3^{-1}\bmod20=7$. $c=4^3=64\equiv31$, $31^7\equiv4\pmod{33}$.

3.2　$5^1=5,5^2=2,5^3=10$, so $a=3$.

3.3　$p+q=n-\varphi(n)+1$ and $pq=n$, so $p,q$ are the two roots of $t^2-(n-\varphi+1)t+n=0$.

3.4　Otherwise $e$ has no inverse mod $\varphi(n)$ and $d$ cannot be found; moreover $m\mapsto m^e$ is no longer one-to-one, so decryption is not unique.

**Chapter 4**

4.1　$\ln2^{2048}\approx1420$; among odd numbers, about one in 710 is prime.

4.2　$90=2\cdot45$. $2^{45}\equiv57$, $57^2\equiv64\pmod{91}$. The sequence $57,64$ does not start with 1, contains no $-1$, and does not end in 1, so 2 is a witness and 91 is composite.

4.3　$2046=2\cdot1023$. $2^{1023}\equiv1\pmod{2047}$ (because $2^{11}=2048\equiv1$ and $11\mid1023$), so base $a=2$ says "probably prime". $3^{1023}\equiv1565$, $1565^2\not\equiv\pm1$, and finally $3^{2046}\not\equiv1$, so 3 is a witness.

4.4　$n\mid(x-1)(x+1)$ but $n\nmid x-1$ and $n\nmid x+1$. So the prime factors of $n$ are split between the two factors, and $\gcd(x-1,n)$ is neither 1 nor $n$.

**Chapter 5**

5.1　$H|1\rangle=\frac{|0\rangle-|1\rangle}{\sqrt2}$; applying $H$ again: $\frac12[(|0\rangle+|1\rangle)-(|0\rangle-|1\rangle)]=|1\rangle$.

5.2　The uniform superposition $\frac12(|00\rangle+|01\rangle+|10\rangle+|11\rangle)$; probability $\frac14$.

5.3　$|\phi\rangle=\frac12(|1\rangle+|3\rangle+|5\rangle+|7\rangle)$. After the QFT only $k=0$ and $k=4$ have amplitude ($Q/r=4$), each with probability $\frac12$. The amplitude at $k=4$ carries the phase $\omega^{4\cdot1}=-1$, which does not affect the probability.

5.4　Measurement samples one $x$ at random according to the squared amplitudes, and all $x$ have the same amplitude, so it is just a random guess. Any speedup must use interference to change the amplitude distribution (Grover's algorithm, for example, gives only a square-root speedup).

**Chapter 6**

6.1　$2,4,8,1$, $r=4$, $x=4$, $\gcd(3,15)=3$, $\gcd(5,15)=5$.

6.2　$14\equiv-1$, $14^2\equiv1$, $r=2$, $x=14\equiv-1$: this is the failure case. $\gcd(13,15)=1$ and $\gcd(15,15)=15$ are both trivial factors.

6.3　$171/512=[0;2,1,170]$, with convergents $\tfrac12,\tfrac13$. Candidate $r=3$, but $2^3=8\not\equiv1\pmod{21}$. This means we measured $j/r=2/6$, which reduced to $1/3$, giving only a divisor of $r$. Run again (say, getting $5/6$) and take the least common multiple: $r=6$.

6.4　The continued fraction must determine the fraction $j/r$ with denominator $\le N$ uniquely. Two different fractions with denominators at most $N$ differ by at least $1/N^2$, so $k/Q$ needs precision of about $1/(2N^2)$, which requires $Q\gtrsim N^2$.

# References {.unnumbered}

- Joint statement by Anthropic and eight other companies (2026-12-02): anthropic.com/news/joint-statement-post-quantum-cryptography
- The four lattice papers and Lean formalization: github.com/anthropics/formal-math/tree/main/lattices
- Reports on the NSA/ONCD/CISA joint statement: The Hacker News, 2026-12; National Law Review, 2026-12
- C. Gidney, *How to factor 2048 bit RSA integers with less than a million noisy qubits*, arXiv:2505.15917 (2025)
- Report on the Alice & Bob resource estimate: The Quantum Insider, 2026-10-29
- P. Shor, *Polynomial-time algorithms for prime factorization and discrete logarithms on a quantum computer* (1994/1997)
- G. Miller, *Riemann's hypothesis and tests for primality* (1976); E. Bach, *Explicit bounds for primality testing and related problems* (1990)
- O. Regev, *Quantum computation and lattice problems* (2004); G. Kuperberg, *A subexponential-time quantum algorithm for the dihedral hidden subgroup problem* (2005)
- Companion pages: *The Riemann Zeros Blackboard* and *Reading the GRH Proof Chapter by Chapter* (this series, https://melon-claw.github.io/math-courses/en/)
