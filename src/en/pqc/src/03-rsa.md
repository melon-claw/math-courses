# Chapter 3　RSA and Diffie–Hellman

## 3.1　The problem public-key cryptography solves

Between you and a website you have never met, there is only a line that anyone can listen in on. How do you agree on a key that only the two of you know?

In 1976 Diffie and Hellman gave the first answer; in 1977 Rivest, Shamir and Adleman gave RSA. Both rely on a **one-way trapdoor**: easy to compute forwards, hard to compute backwards, unless you know a secret.

On the modern internet (HTTPS / TLS), these algorithms do two jobs:

- **Key establishment**: the two sides agree on a symmetric key (after which data is sent with symmetric encryption such as AES).
- **Digital signatures**: proving "this website really is who it claims to be" and "this software update really came from the vendor".

The post-quantum migration means replacing both jobs with algorithms that quantum computers cannot break either. In Volume 2, **ML-KEM** handles key establishment, and **ML-DSA** and **SLH-DSA** handle signatures.

## 3.2　Diffie–Hellman key exchange

Public parameters: a large prime $p$ and a primitive root $g$.

1. Alice picks a random secret $a$ and sends $A=g^a\bmod p$.
2. Bob picks a random secret $b$ and sends $B=g^b\bmod p$.
3. Alice computes $B^a=g^{ab}$; Bob computes $A^b=g^{ab}$. They get the same number.

**Small example**　$p=23$, $g=5$, $a=6$, $b=15$:
$A=5^6\bmod 23=8$, $B=5^{15}\bmod 23=19$, shared key $19^6\bmod 23=8^{15}\bmod 23=2$.

The eavesdropper Eve sees $p,g,A,B$. The most direct way to get $g^{ab}$ is to recover $a$ from $A$, which is the discrete logarithm problem.

> **Analogy: mixing paint**　The public color is yellow. Alice adds a secret red, Bob adds a secret blue; they exchange the mixtures, each adds their own secret color again, and both end up with the same brown. Mixing is easy; "separating" the colors again is hard.

## 3.3　RSA

**Key generation**

1. Pick two large primes $p,q$ (about 1024 bits each) and compute $n=pq$ and $\varphi(n)=(p-1)(q-1)$.
2. Pick a public exponent $e$ (commonly $65537$) with $\gcd(e,\varphi(n))=1$.
3. Use extended Euclid to compute $d=e^{-1}\bmod\varphi(n)$.

The public key is $(n,e)$ and the private key is $d$.

**Encryption**　$c=m^e\bmod n$.　**Decryption**　$m=c^d\bmod n$.

**Why decryption works**　$ed=1+k\varphi(n)$, so $c^d=m^{ed}=m\cdot (m^{\varphi(n)})^k\equiv m\pmod n$ (by Euler's theorem when $\gcd(m,n)=1$; when they are not coprime, check mod $p$ and mod $q$ separately with the Chinese Remainder Theorem).

**Small example**　$p=61$, $q=53$: $n=3233$, $\varphi=3120$, $e=17$. Chapter 1 computed $d=17^{-1}\bmod 3120=2753$.
Encrypt $m=65$: $c=65^{17}\bmod 3233=2790$. Decrypt: $2790^{2753}\bmod 3233=65$.

**Signatures**　Use it the other way round: the signer computes $s=h^d\bmod n$ ($h$ is the hash of the message), and anyone can check $s^e\equiv h$.

## 3.4　What the security rests on

- If you can factor $n=pq$, you can compute $\varphi(n)$ and $d$, and RSA is completely broken.
- Conversely, knowing $d$ also lets you factor $n$ efficiently (the idea of Chapter 6: $ed-1$ is a multiple of $\varphi(n)$; use it to find a nontrivial square root of 1).

The best classical factoring algorithm (the general number field sieve) needs about $2^{112}$ operations for a 2048-bit $n$, which is considered infeasible. But note: **nobody has proved that factoring is hard**. The security of RSA is an empirical belief, not a theorem.

## 3.5　Elliptic curves: the same idea, smaller keys

The solutions of $y^2=x^3+ax+b$ over $\mathbb F_p$ (plus a "point at infinity") form an abelian group: the line through two points meets the curve in a third point, and reflecting that in the $x$-axis gives "the sum of the two points". Doing Diffie–Hellman (**ECDH**) and signatures (**ECDSA**, Ed25519) in this group, the hard problem is the **elliptic curve discrete logarithm**: given $P$ and $Q=xP$, find $x$.

In the public literature, no classical attack is better than the "generic" $\sqrt{p}$ methods, so 256-bit elliptic curves have long been considered equivalent to 3072-bit RSA. Most of today's HTTPS uses elliptic curves.

**December 2026 update**: Chrome announced it will stop trusting P-256 CA keys, and Mozilla said a widely deployed public-key system has seen major progress in classical cryptanalysis; the community guesses that 256-bit elliptic curves have been weakened. For the mathematics of elliptic curves and what this means, see **Volume 4**.

## 3.6　Three hard problems, one weakness

| Hard problem | Used in | Best classical algorithm | Quantum (Chapter 6) |
|---|---|---|---|
| Factoring $n=pq$ | RSA | subexponential | polynomial (Shor) |
| Discrete log in $\mathbb F_p^\times$ | DH, DSA | subexponential | polynomial (Shor) |
| Elliptic curve discrete log | ECDH, ECDSA | exponential ($\sqrt p$) | polynomial (Shor) |

All three have something in common: each can be reduced to **finding a hidden period in a finite abelian group**. Chapter 6 will show that this is exactly what quantum computers are best at.

::: {.box .try}
**Try it**　Section 3 of the web page: pick two small primes to generate an RSA key, then encrypt, decrypt and sign; and see a numerical version of Diffie–Hellman "paint mixing".
:::

## Exercises

3.1　Build RSA with $p=11,q=3,e=3$. Find $d$, and encrypt and decrypt $m=4$.

3.2　In DH with $p=23,g=5$, if Alice's $A=10$, find her secret $a$ by brute force.

3.3　If you know $n=pq$ and $\varphi(n)$, how do you solve for $p,q$? (Hint: $p+q=n-\varphi(n)+1$; then solve a quadratic equation.)

3.4　Why must RSA's $e$ be coprime to $\varphi(n)$?
