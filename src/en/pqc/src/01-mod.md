# Chapter 1　Divisibility and Congruences

Almost every operation in cryptography happens in "the world mod $n$": we only care about the remainder of an integer after dividing by $n$. This chapter lays out the basic rules of that world.

## 1.1　Division with remainder

**Theorem (division with remainder)**　For any integer $a$ and positive integer $n$, there is a unique pair of integers $q, r$ such that
$$a = qn + r,\qquad 0\le r<n.$$
$q$ is the quotient and $r$ the remainder, written $r = a \bmod n$.

For example $17 \bmod 5 = 2$ and $-7 \bmod 5 = 3$ (because $-7 = (-2)\cdot 5 + 3$). Note that the remainder is always taken to be non-negative.

## 1.2　Congruence: arithmetic on a clock

**Definition**　If $n$ divides $a-b$, we say $a$ and $b$ are **congruent** mod $n$, written
$$a\equiv b \pmod n.$$
Equivalently, $a$ and $b$ leave the same remainder when divided by $n$.

A clock is the world mod 12: it is 9 o'clock now, and 5 hours later it is 2 o'clock, because $9+5=14\equiv 2\pmod{12}$.

The most important property of congruence is that it is **compatible** with addition and multiplication: if $a\equiv a'$ and $b\equiv b' \pmod n$, then
$$a+b\equiv a'+b',\qquad ab\equiv a'b' \pmod n.$$
The proof is one line: $ab-a'b' = a(b-b') + b'(a-a')$, and both terms are multiples of $n$.

This property means: **you can take remainders at any point in the middle of a calculation** without changing the result. It is the basis of all fast computation. The remainders $\{0,1,\dots,n-1\}$ together with addition and multiplication mod $n$ form an algebraic structure, written $\mathbb Z/n\mathbb Z$ or $\mathbb Z_n$.

**Example**　What is $3^{100} \bmod 7$? $3^1=3, 3^2=9\equiv2, 3^3\equiv6, 3^4\equiv 4, 3^5\equiv 5, 3^6\equiv 1$. So $3^{100} = 3^{96}\cdot 3^4 = (3^6)^{16}\cdot 3^4 \equiv 4$.

## 1.3　Fast exponentiation

Cryptography needs $a^e \bmod n$ where $e$ has hundreds of digits. Multiplying $e$ times is impossible. The trick is **repeated squaring**: write $e$ in binary.

For example $e = 13 = 1101_2$, so $a^{13} = a^8\cdot a^4\cdot a^1$. First compute $a, a^2, a^4, a^8$ (each the square of the previous one, reducing mod $n$ at every step), then multiply together those whose binary digit is 1. This takes only about $2\log_2 e$ multiplications in total: a 2048-bit exponent needs only about 4000 multiplications.

> **Key point**　Modular exponentiation is easy "forwards" ($\log e$ steps). Chapter 2 will show that "backwards" (given $a^x$, find $x$) can be extremely hard. This asymmetry is the foundation of public-key cryptography.

## 1.4　Greatest common divisors and Euclid's algorithm

$\gcd(a,b)$ is the greatest common divisor of $a$ and $b$. Euclid's algorithm rests on a simple fact:
$$\gcd(a,b)=\gcd(b,\ a\bmod b).$$
This is because the common divisors of $a$ and $b$ are exactly the common divisors of $b$ and $a-qb$. Repeat until the remainder is 0:

$$\begin{aligned}
3120 &= 183\cdot 17 + 9\\
17 &= 1\cdot 9 + 8\\
9 &= 1\cdot 8 + 1\\
8 &= 8\cdot 1 + 0
\end{aligned}$$

The last nonzero remainder is 1, so $\gcd(3120,17)=1$.

Euclid's algorithm is very fast: every two steps the remainder at least halves, so the number of steps is at most $2\log_2 b$. For numbers with hundreds of digits, it finishes in a few hundred steps.

## 1.5　Extended Euclid and modular inverses

**Bézout's theorem**　There are integers $x,y$ with $ax+by=\gcd(a,b)$.

Substituting the equations above "backwards from the bottom up" finds $x,y$:

$$\begin{aligned}
1 &= 9 - 1\cdot 8\\
  &= 9 - (17 - 9) = 2\cdot 9 - 17\\
  &= 2\cdot(3120 - 183\cdot 17) - 17 = 2\cdot 3120 - 367\cdot 17.
\end{aligned}$$

Reducing both sides mod 3120: $-367\cdot 17\equiv 1$, i.e. $17\cdot 2753\equiv 1 \pmod{3120}$.

**Definition**　If $ax\equiv1\pmod n$, then $x$ is called the **inverse** of $a$ mod $n$, written $a^{-1}$.

**Theorem**　$a$ has an inverse mod $n$ if and only if $\gcd(a,n)=1$.

So "division mod $n$" only makes sense for numbers coprime to $n$. In particular, if $p$ is prime, then $1,2,\dots,p-1$ all have inverses: in $\mathbb Z/p\mathbb Z$ you can add, subtract, multiply and divide freely. It is a **field**, written $\mathbb F_p$. ML-KEM in Volume 2 works in $\mathbb F_{3329}$.

::: {.box .try}
**Try it**　Section 1 of the web page: enter two numbers and watch, step by step, how the extended Euclidean table produces the inverse.
:::

## 1.6　The Chinese Remainder Theorem

From the ancient Chinese *Sunzi Suanjing*: "There is an unknown number of objects. Counted by threes, two are left over; by fives, three are left over; by sevens, two are left over. How many objects are there?" That is,
$$x\equiv 2 \pmod 3,\quad x\equiv 3\pmod 5,\quad x\equiv 2\pmod 7.$$
The answer is $x\equiv 23\pmod{105}$.

**Chinese Remainder Theorem (CRT)**　If $n_1,\dots,n_k$ are pairwise coprime and $N=n_1\cdots n_k$, then for any combination of remainders $(r_1,\dots,r_k)$ there is exactly one $x$ mod $N$ with $x\equiv r_i\pmod{n_i}$. In other words
$$\mathbb Z/N\mathbb Z \;\cong\; \mathbb Z/n_1\mathbb Z\times\cdots\times\mathbb Z/n_k\mathbb Z,$$
and this correspondence preserves addition and multiplication.

Construction: let $N_i = N/n_i$, use extended Euclid to find $M_i\equiv N_i^{-1}\pmod{n_i}$; then $x=\sum r_iN_iM_i$.

CRT has two uses: RSA decryption can be done separately mod $p$ and mod $q$, which is 4 times faster; more importantly, it appears in the analysis of Shor's algorithm in Chapter 6: "the world mod $N=pq$" is really "the world mod $p$" and "the world mod $q$" placed side by side.

::: {.box .grh}
**Where this meets GRH**　Congruence is the language of Dirichlet's theorem "there are infinitely many primes in arithmetic progressions": primes congruent to $a$ mod $q$ (with $\gcd(a,q)=1$) make up $1/\varphi(q)$ of all primes. GRH gives the best possible error term for this proportion.
:::

## Exercises

1.1　Compute $2^{100}\bmod 11$.

1.2　Use the extended Euclidean algorithm to find $7^{-1}\bmod 40$.

1.3　Solve the system $x\equiv1\pmod 4$, $x\equiv 2\pmod 9$.

1.4　Prove: if $p$ is prime and $p\mid ab$, then $p\mid a$ or $p\mid b$. (Hint: if $p\nmid a$, use Bézout's theorem.)

1.5　Does $6$ have an inverse mod $15$? Why?
