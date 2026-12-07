# Chapter 9　LWE: Linear Equations with Noise

## 9.1　Starting from solving equations

A linear system $A\mathbf s=\mathbf b$ mod $q$ is solved in a few steps of Gaussian elimination. In 2005 Oded Regev proposed: **just add a little noise to each equation, and the problem becomes extremely hard**.

**The LWE problem (Learning With Errors)**　A secret vector $\mathbf s\in\mathbb Z_q^n$. You are given many pairs $(\mathbf a_i,b_i)$, where $\mathbf a_i$ is uniformly random and
$$b_i=\langle\mathbf a_i,\mathbf s\rangle+e_i\pmod q,$$
with $e_i$ a small integer (for example drawn from $\{-2,\dots,2\}$ according to some distribution).

- **Search LWE**: find $\mathbf s$.
- **Decision LWE**: tell whether the $(\mathbf a_i,b_i)$ are LWE samples or completely random.

**Small example**　$q=17$, $n=4$, secret $\mathbf s=(2,-1,0,1)$, noise $e_i\in\{-1,0,1\}$:

| $\mathbf a_i$ | $b_i$ | (hidden $e_i$) |
|---|---|---|
| $(10,4,12,1)$ | 16 | $-1$ |
| $(2,3,11,1)$ | 1 | $-1$ |
| $(16,6,1,2)$ | 12 | $+1$ |
| $(13,13,2,7)$ | 2 | $-1$ |
| $(2,13,1,3)$ | 11 | 0 |
| $(7,1,12,1)$ | 14 | 0 |

Check the first row: $10\cdot2+4\cdot(-1)+12\cdot0+1\cdot1=17\equiv0$; adding noise $-1$ gives $16$.

Without noise, eliminating with any 4 equations gives $\mathbf s$. With noise, elimination multiplies the noise, and after a few steps the result is garbage. In 4 dimensions you can still brute-force the $17^4$ possibilities; at $n=768$, $q=3329$, the enumeration has size $3329^{768}$.

## 9.2　Why LWE is a lattice problem

Arrange all samples into a matrix: $\mathbf b=A\mathbf s+\mathbf e\pmod q$. The set
$$L_q(A)=\{\mathbf y\in\mathbb Z^m:\ \mathbf y\equiv A\mathbf x\pmod q\ \text{for some}\ \mathbf x\}$$
is a lattice, and $\mathbf b$ is a point only $|\mathbf e|$ away from the lattice point $A\mathbf s$. So **search LWE is the BDD (bounded distance decoding) problem on this lattice**, a kind of CVP.

The attacker's most common methods:

- **Primal attack**: append $\mathbf b$ to the basis (Kannan embedding), making the short vector $(\mathbf e,1)$ an "unusually short" vector in the lattice, and find it with BKZ.
- **Dual attack**: find a short vector $\mathbf v$ in the dual lattice ($\mathbf v^{\mathsf T}A\equiv0$); then $\langle\mathbf v,\mathbf b\rangle=\langle\mathbf v,\mathbf e\rangle$ is small, while a random $\mathbf b$ gives a uniformly distributed number. This solves decision LWE.

Anthropic's Paper 1 uses exactly the Kannan embedding idea, but instead of using BKZ to find short vectors, it finds the "canonical filtration" (Volume 3). Paper 3 proves the converse of the dual attack: anyone who can distinguish LWE can find short vectors in the dual lattice.

## 9.3　Regev encryption

**Keys**　The private key is $\mathbf s$; the public key is $m$ LWE samples $(A,\mathbf b=A\mathbf s+\mathbf e)$.

**Encrypting one bit $\mu\in\{0,1\}$**　Choose a random subset $S$ and let
$$\mathbf u=\sum_{i\in S}\mathbf a_i,\qquad v=\sum_{i\in S}b_i+\mu\cdot\lfloor q/2\rfloor.$$

**Decryption**　Compute $v-\langle\mathbf u,\mathbf s\rangle=\sum_{i\in S}e_i+\mu\lfloor q/2\rfloor$. The sum of the noise is small, so a result near 0 means $\mu=0$, and a result near $q/2$ means $\mu=1$.

**Example**　With the public key above, $S=\{1,2,4\}$ (rows 1, 2, 4), $\lfloor17/2\rfloor=8$:
$\mathbf u=(8,3,8,9)$, $\sum b_i=19\equiv2$.

- $\mu=0$: $v=2$; decryption gives $2-\langle\mathbf u,\mathbf s\rangle\equiv14\equiv-3$. Close to 0, so 0.
- $\mu=1$: $v=10$; decryption gives $5$. Close to 8, so 1.

Here the total noise is $-3$, within the safe range ($<q/4\approx4.25$). If the accumulated noise exceeds $q/4$, **decryption fails**. So parameter design is always a tightrope walk: a bit more noise is more secure, but too much and you cannot decrypt.

::: {.box .try}
**Try it**　Section 9 of the web page: adjust the noise size and see how far the decrypted values spread on the "clock face"; errors start once the noise passes $q/4$.
:::

**Why it is secure**　If decision LWE is hard, the public key $(A,\mathbf b)$ looks random, so the ciphertext $(\mathbf u,v)$ also looks random (this step uses a probabilistic tool called the "leftover hash lemma"), and $\mu$ is completely hidden.

## 9.4　From worst case to average case

The security of RSA is a belief: "a randomly chosen $n=pq$ is hard to factor". LWE has a stronger guarantee:

**Regev's theorem (2005)**　If there is an algorithm that solves **random** LWE instances (parameters $n,q$, noise rate $\alpha$), then there is a **quantum** algorithm that approximates GapSVP and SIVP to within $\tilde O(n/\alpha)$ on **any** $n$-dimensional lattice.

In other words: to break random LWE, you would have to be able to solve approximate shortest vector problems on **all** lattices (including the hardest ones). In 2009 Peikert gave a classical version (requiring $q$ to be large). Anthropic's Papers 2, 3 and 4 all strengthen reductions of this kind: Paper 4 gives a classical security proof for public-key encryption with factor $\tilde O(n)$, tighter than what had been published.

Note that these reductions are **theoretical guarantees**; the security of concrete parameters is still set by attack estimates (BKZ block sizes).

## 9.5　SIS: LWE's twin problem

**SIS (Short Integer Solution)**　Given a random matrix $A\in\mathbb Z_q^{n\times m}$, find a nonzero short vector $\mathbf z$ with $A\mathbf z\equiv\mathbf0\pmod q$.

It is SVP on a dual lattice. Ajtai (1996) proved that SIS also has a worst-case to average-case reduction, and a classical one. The unforgeability of the signature scheme (ML-DSA) relies on the module version of SIS.

## Exercises

9.1　With the public key of §9.1, take $S=\{3,5,6\}$, encrypt $\mu=1$, and decrypt with the private key.

9.2　In Regev encryption, if each $e_i\in\{-1,0,1\}$ and $|S|=k$, what is the largest possible total noise? For $q=17$, how large can $k$ be while guaranteeing decryption never fails?

9.3　If there were no noise ($\mathbf e=\mathbf0$), explain how an attacker would recover $\mathbf s$ from the public key.
