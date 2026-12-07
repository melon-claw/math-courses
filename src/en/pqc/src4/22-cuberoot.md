# Chapter 22　The "Cube-Root" Attack, P-384 and Quantum

**§§22.1–22.3 of this chapter describe the community's speculative model, not an officially published attack.** To this day no algorithm has been officially named, and the attack method has not been published. We use the model here to explain "if it is like this, what the numbers mean".

## 22.1　Trading precomputation for speed

Bernstein and Lange (2012) pointed out: if one huge precomputation is allowed for **one fixed curve**, then afterwards the discrete logarithm of each key can be much faster. The idea is to precompute a large number of Pollard ρ "distinguished points":

1. **Precomputation** (once, for the whole curve): walk from many random starting points, and each time you reach a "distinguished point" (for example, one whose $x$-coordinate ends in many zeros), record it with its discrete logarithm. Walk about $2^{2b/3}$ steps, keeping a table of about $2^{b/3}$ distinguished points ($b$ is the bit length of the group order).
2. **Each new key**: walk from $Q$; within about $2^{b/3}$ steps you hit some distinguished point in the table, which solves for $k$.

For $b=256$: precomputation about $2^{171}$, table about $2^{85}$ entries, **about $2^{85}$ operations per key**. This is the meaning of "cube root": the cube root of $2^{256}$ is $2^{85.3}$.

The published method itself is **impractical** (a $2^{171}$ precomputation is far beyond humanity's computing power). Menezes's guess is that the new finding may be some method consistent with this but with a feasible precomputation; its structure is unknown.

## 22.2　How expensive is $2^{85}$

| Quantity | Operations | Notes |
|---|---|---|
| Pollard ρ against P-256 | $2^{128}$ | best attack in the public literature, the nominal security |
| Guessed cost per key | $2^{85}$ | about $9\times10^{12}$ times less than $2^{128}$ |
| Hashes by the Bitcoin network in a year | about $2^{94}$ | rough reference (SHA-256 operations, not the same as group operations) |

Community estimates (converted from the price of Bitcoin mining) are tens of millions of dollars per key, or a 100-megawatt GPU data center running for thousands of years, with errors possibly of a factor of 10. The conclusion: **ordinary people's keys will not be casually broken, but extremely valuable long-term keys (CA root keys, large cryptocurrency wallets, nation-level targets) may come within range of nation-state adversaries**. This fits Mozilla's "immediate but narrow threat".

## 22.3　Why P-384 is still safe

The same cube-root model applied to a 384-bit curve:
$$\text{ρ attack}:\ 2^{192},\qquad\text{cube-root attack}:\ 2^{384/3}=2^{128}.$$
Still 128-bit security. This would explain why Chrome recommends P-384 (and why the NSA's CNSA suite has long used only P-384). RSA-3072 is a different problem (factoring); the FT report says RSA-2048 has not been broken, and Chrome continues to trust RSA-2048 CA keys.

**The general rule**: if the attack costs $2^{b/c}$, keeping 128-bit security needs $b\ge128c$. With $c=2$ (ρ), 256 bits suffice; with $c=3$, you need 384 bits.

## 22.4　Shor's algorithm: polynomial time for every curve

Whatever the classical attack is, the conclusion of Volume 1, Chapter 6 stands: **the elliptic curve discrete logarithm is a hidden subgroup problem in an abelian group**, and Shor's algorithm solves it in polynomial time on a quantum computer, P-384 included. The October 2026 estimate by Alice & Bob: breaking 256-bit elliptic curves needs about 29,600 physical qubits and about 1 hour (a theoretical estimate).

So P-384 is only a **transition**; the real way out is still the post-quantum algorithms of Volume 2. That is also why Chrome and Mozilla both recommend the hybrid key exchange X25519MLKEM768: even if X25519 is weakened, ML-KEM still protects confidentiality.

## 22.5　How to understand this event

| Confirmed | Speculated | Not affected |
|---|---|---|
| Two AI companies independently found weaknesses in the "underlying mathematics" | It is 256-bit elliptic curves | NIST post-quantum standards (ML-KEM, ML-DSA, SLH-DSA) |
| It is progress in classical (not quantum) cryptanalysis (Mozilla) | It is a cube-root-style attack with precomputation | Anthropic's lattice papers (unrelated, confirmed) |
| Chrome stops trusting P-256 CA keys | X25519 and secp256k1 are affected too | RSA-2048 (per the FT's second-hand report) |

::: {.box .grh}
**Where this meets GRH**　The security of elliptic curve cryptography is related to Hasse's theorem (the Riemann Hypothesis over finite fields), but only in terms of "how big the group is"; it has no logical connection to the GRH proved by Alpöge–Claude. Proving GRH makes elliptic curves neither weaker nor stronger. This weakness (if it is as guessed) comes from some previously unexploited structure of the elliptic curve group itself, not from the zeros of $L$-functions.
:::

## Exercises

22.1　If some attack costs $2^{b/3}$ on a $b$-bit curve, how many bits of security does P-521 have?

22.2　For P-256, after a precomputation of $2^{171}$ operations, how many operations in total does breaking 1000 keys take? How does this compare with breaking 1000 keys directly with ρ?

22.3　Explain why hybrid key exchange (X25519 + ML-KEM) still protects confidentiality after X25519 is weakened, but does not help **signatures** (authentication).
