# Chapter 4　Where Primes Come From

RSA needs two random 1024-bit primes. Where do we find them? How do we make sure they really are prime? This chapter is the book's first direct contact with the Riemann Hypothesis.

## 4.1　How many primes: the prime number theorem

**Prime number theorem** (1896, Hadamard and de la Vallée Poussin)　The number of primes up to $x$ satisfies
$$\pi(x)\sim\frac{x}{\ln x}.$$
In other words, an integer picked at random near $x$ is prime with probability about $1/\ln x$.

For 1024-bit numbers, $\ln(2^{1024})\approx 710$. Looking only at odd numbers, about one in 355 is prime. So "pick a random odd number, test it, and if it fails move on to the next" finds a prime quickly. **The key is that the test must be fast.**

::: {.box .grh}
**Where this meets GRH**　The error term in the prime number theorem is controlled entirely by the zeros of $\zeta(s)$:
$$\pi(x)=\operatorname{Li}(x)+O\!\big(\sqrt x\ln x\big)\iff\text{the Riemann Hypothesis}.$$
This is what §5 "the explicit formula" of *The Riemann Zeros Blackboard* means when each zero contributes a "sound". For cryptography, the prime number theorem itself is enough: we only need to know that primes are "not too sparse".
:::

## 4.2　The Fermat test and its loophole

Fermat's little theorem says: if $n$ is prime, then $a^{n-1}\equiv1\pmod n$. Conversely, if $a^{n-1}\not\equiv 1$ for some $a$, then $n$ must be composite, and $a$ is called a **witness** for $n$.

But there is a class of composite numbers satisfying $a^{n-1}\equiv1$ for every $a$ coprime to them, called **Carmichael numbers**. The smallest is $561=3\cdot11\cdot17$. One can check that $2^{560}\equiv1\pmod{561}$. In 1994 Alford, Granville and Pomerance proved there are infinitely many Carmichael numbers. So the Fermat test is unreliable.

## 4.3　The Miller–Rabin test

The key observation behind the fix: **mod a prime $p$, the only square roots of 1 are $\pm1$**. Because $x^2\equiv1$ means $p\mid(x-1)(x+1)$, and by Exercise 1.4, $p$ divides one of them.

Mod a composite $n$, 1 can have other square roots. For example mod $15$, $4^2=16\equiv1$, but $4\ne\pm1$. (And once you find one, $\gcd(4-1,15)=3$ factors 15! The last step of Shor's algorithm in Chapter 6 is exactly this trick.)

**Algorithm**　Write $n-1$ as $2^s\cdot d$ ($d$ odd). Pick a random $a$ and compute the sequence
$$a^d,\ a^{2d},\ a^{4d},\ \dots,\ a^{2^sd}=a^{n-1}\pmod n.$$
Each term is the square of the previous one. If $n$ is prime, the sequence either starts with 1, or hits $-1$ before becoming 1. Otherwise $a$ is a witness and $n$ is composite.

**Example**　$n=561$, $n-1=560=2^4\cdot35$, $a=2$:
$$2^{35}\equiv263,\quad 263^2\equiv166,\quad 166^2\equiv67,\quad 67^2\equiv1.$$
It jumps from 67 to 1 without passing through $-1\equiv560$. So 67 is a "fake square root" of 1, and 561 is composite. (And $\gcd(67-1,561)=33$ gives a factor.)

**Theorem** (Rabin 1980)　If $n$ is an odd composite, then at least $3/4$ of $1\le a<n$ are witnesses.

So trying $k$ random values of $a$, the probability of declaring a composite prime is at most $4^{-k}$. In practice about 40 trials make the error probability lower than the chance of a hardware fault.

::: {.box .try}
**Try it**　Section 4 of the web page: enter an odd number $n$ and see the squaring sequence for each $a$; red ones are witnesses, gray ones are "liars". Try $561$, $2047$, $91$.
:::

## 4.4　GRH makes it deterministic

A randomized algorithm is a little unsettling: what if you are unlucky? Can we test only **small** values of $a$?

**Theorem** (Miller 1976; constant by Bach 1990)　**Assuming GRH**, if $n$ is an odd composite, then there is a witness $a\le 2(\ln n)^2$.

Why would this be related to GRH? Roughly: the "liars" form a **proper subgroup** $H$ of $(\mathbb Z/n\mathbb Z)^\times$ (after handling the possible cases one by one, it can be reduced to this). There is a Dirichlet character $\chi$ that is identically 1 on $H$ but not identically 1. If all $a\le B$ are liars, then $\chi(a)=1$ for all $a\le B$, i.e. the character sum $\sum_{a\le B}\chi(a)$ is "abnormally large". GRH gives the location of the zeros of $L(s,\chi)$, hence an upper bound for such character sums, forcing $B$ to be at most $O((\ln n)^2)$.

This is the same principle as the classical result on the **least quadratic non-residue** (Ankeny 1952, also assuming GRH).

::: {.box .grh}
**Where this meets GRH**　This is the textbook example of "assuming GRH" in cryptography. If the Alpöge–Claude proof is eventually accepted, Miller's deterministic test becomes an unconditional theorem; for a 2048-bit $n$ it only needs to check about $4\times10^6$ bases.

Two honest remarks: (1) In 2002 Agrawal–Kayal–Saxena (AKS) already gave an **unconditional** deterministic polynomial-time primality test, so "is primality testing in P" was settled long ago; (2) real systems use randomized Miller–Rabin, and whether GRH holds affects no deployed cryptography.
:::

## 4.5　Factoring is much harder than testing

Note that Miller–Rabin only answers "is it prime", and does not give factors (in the 561 example it happened to, but usually it does not). "Testing primality" is in P, while "factoring" has no known classical polynomial algorithm. RSA lives exactly in this gap.

## Exercises

4.1　Estimate how many odd 2048-bit numbers there are per prime.

4.2　Run Miller–Rabin on $n=91=7\cdot13$ with $a=2$. Is $a=2$ a witness?

4.3　Check that $2047=23\cdot89$ is a "strong pseudoprime" to base $a=2$ (Miller–Rabin says it may be prime), but $a=3$ is a witness.

4.4　Why, if Miller–Rabin finds $x^2\equiv1$ with $x\not\equiv\pm1$ in the sequence, does $\gcd(x-1,n)$ give a nontrivial factor of $n$?
