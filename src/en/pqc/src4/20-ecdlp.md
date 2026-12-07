# Chapter 20　Scalar Multiplication, ECDLP and Three 256-bit Curves

## 20.1　Scalar multiplication: fast forwards

$kG=G+G+\cdots+G$ ($k$ times). Just like fast exponentiation in Volume 1, use **double-and-add**: write $k$ in binary, repeatedly "double", and "add $G$" at each 1. A 256-bit $k$ needs only about 256 doublings and about 128 additions.

## 20.2　ECDLP: hard backwards

**The elliptic curve discrete logarithm problem (ECDLP)**　Given $G$ and $Q=kG$, find $k$.

In the small example of the previous chapter, you can just look it up in the table. But in a group of $2^{256}$ points, $kG$ seems to jump around the curve at random. ECDLP is believed to be much harder than the discrete logarithm in $\mathbb F_p^\times$: the latter has "index calculus" (breaking the problem apart using "small primes"), and 2048 bits give only about 112 bits of security; points on an elliptic curve have no notion of "small", so index calculus has nothing to grab onto, and **a 256-bit curve is considered to have 128-bit security**. That is why elliptic curve keys are only 32 bytes.

## 20.3　ECDH and signatures

**ECDH** (exactly like the DH of Volume 1, Chapter 3): Alice sends $A=aG$, Bob sends $B=bG$, and both compute $abG$.

**Example**　On $E(\mathbb F_{17})$, $a=3$, $b=10$: $A=3G=(10,6)$, $B=10G=(7,11)$. The shared point is $30G=11G=(13,10)$ (because $30\equiv11\pmod{19}$).

**ECDSA** (group of order $n$, private key $d$, public key $Q=dG$, message hash $h$):

1. Pick a random $k$, compute $R=kG$, and let $r=$ the $x$-coordinate of $R$ $\bmod n$;
2. $s=k^{-1}(h+rd)\bmod n$; the signature is $(r,s)$.

Verification: compute $s^{-1}hG+s^{-1}rQ=s^{-1}(h+rd)G=kG$ and check whether its $x$-coordinate equals $r$.

**Warning**: $k$ must be fresh and random every time. If two signatures use the same $k$, solving a linear system from the two values of $s$ gives the private key $d$. This is how Sony's PS3 was broken in 2010.

**Ed25519** (EdDSA) uses another form of curve, and derives $k$ **deterministically** by hashing the private key and the message, avoiding this pitfall by design.

## 20.4　Three 256-bit curves

| Curve | Equation | Prime $p$ | Used in |
|---|----|----|----|
| **P-256** (secp256r1) | $y^2=x^3-3x+b$ ($b$ is a 256-bit constant) | $2^{256}-2^{224}+2^{192}+2^{96}-1$ | TLS certificates, CA keys, government systems, smart cards |
| **Curve25519** (X25519 / Ed25519) | $y^2=x^3+486662x^2+x$ (Montgomery form) | $2^{255}-19$ | TLS key exchange, Signal, SSH, WireGuard |
| **secp256k1** | $y^2=x^3+7$ | $2^{256}-2^{32}-977$ | Bitcoin, Ethereum |

Some differences:

- P-256 was standardized by NIST in 2000; the constant $b$ comes from the SHA-1 hash of a "random seed" whose origin was never explained, which some have long been suspicious of (but with no evidence).
- Curve25519 was designed by Bernstein, and every constant has a "smallest value meeting the requirements" justification; the group order is $8\times$(a 252-bit prime), and the factor 8 is called the **cofactor**.
- secp256k1 has $a=0$ and an extra endomorphism (multiplication by a cube root of unity), which makes computation faster but also speeds up generic attacks by a constant factor of about $\sqrt3$.

All three are groups of size about $2^{256}$, with **nominal security of 128 bits each**. If an attack works on all 256-bit curves, all three are affected; if it relies on special structure of P-256, only P-256 is. The public information so far cannot distinguish these two cases.

## Exercises

20.1　On $E(\mathbb F_{17})$ with $a=5$, $b=7$, find the ECDH shared point.

20.2　In ECDSA, if two messages $h_1,h_2$ use the same $k$, giving $(r,s_1)$ and $(r,s_2)$, write down formulas for $k$ and $d$.

20.3　Why does the fact that points on an elliptic curve "have no size" defeat index calculus? Compare with the integers $1,\dots,p-1$ in $\mathbb F_p^\times$.
