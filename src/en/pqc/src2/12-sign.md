# Chapter 12　Signatures: ML-DSA and SLH-DSA

Signatures migrate a little later than encryption ("harvest now, decrypt later" does not apply to signatures: forging an expired signature in the future is useless), but they touch more things: website certificates, software updates, firmware and hardware roots of trust all rely on signatures. The NSA stresses that signatures for firmware and hardware roots of trust must be quantum-resistant at the time of procurement, because they are hard to change later.

## 12.1　From identification to signatures: Fiat–Shamir

First look at a three-step conversation "proving I know $\mathbf s$" (with $\mathbf t=\mathbf A\mathbf s$ public):

1. **Commit**: the prover picks a random $\mathbf y$ and sends $\mathbf w=\mathbf A\mathbf y$.
2. **Challenge**: the verifier sends a random small $c$.
3. **Respond**: the prover sends $\mathbf z=\mathbf y+c\mathbf s$. The verifier checks $\mathbf A\mathbf z=\mathbf w+c\mathbf t$.

**The Fiat–Shamir transform**: replace the verifier's random challenge with a hash $c=H(\mathbf w,\text{message})$, and the conversation becomes a signature $(c,\mathbf z)$ that anyone can verify. Schnorr signatures and EdDSA come from this (with $\mathbf A\mathbf y$ replaced by $g^y$).

## 12.2　The trouble on lattices: $\mathbf z$ leaks $\mathbf s$

On lattices, $\mathbf s$ must be a short vector (otherwise $\mathbf t=\mathbf A\mathbf s$ is not a hard problem), and $\mathbf y$ cannot be uniformly random either (otherwise $\mathbf z$ is too long and verification means nothing). So the distribution of $\mathbf z=\mathbf y+c\mathbf s$ is a cloud "centered at $c\mathbf s$": collect enough signatures, average them, and $\mathbf s$ shows through.

**Lyubashevsky's fix: Fiat–Shamir with aborts**　If some coefficient of $\mathbf z$ is too close to the boundary (meaning it "reveals" the direction of $c\mathbf s$), **throw it away and start over**. One can prove that the distribution of the $\mathbf z$ that are kept is independent of $\mathbf s$: it is exactly a uniform box. The cost is a few retries on average.

## 12.3　ML-DSA

ML-DSA (FIPS 204, formerly CRYSTALS-Dilithium) is a careful implementation of this idea on module lattices:

- The ring is still $\mathbb Z_q[x]/(x^{256}+1)$, but with $q=8380417=2^{23}-2^{13}+1$.
- The public key is $\mathbf t=\mathbf A\mathbf s_1+\mathbf s_2$ (Module-LWE form), with $\mathbf A\in R_q^{k\times\ell}$.
- The challenge $c$ is a polynomial with only $\tau$ coefficients equal to $\pm1$ and the rest 0.
- Public keys and signatures are compressed with a "high bits / low bits" decomposition and hint bits.

| Parameter set | $(k,\ell)$ | Public key | Signature | Security level |
|---|---|---|---|---|
| ML-DSA-44 | (4, 4) | 1312 bytes | 2420 bytes | 2 |
| ML-DSA-65 | (6, 5) | 1952 bytes | 3309 bytes | 3 |
| ML-DSA-87 | (8, 7) | 2592 bytes | 4627 bytes | 5 |

**Security**: keeping the private key secret relies on Module-LWE (you cannot see $\mathbf s_1,\mathbf s_2$ from $\mathbf t$); the hardness of forging signatures relies on **Module-SIS** (finding short vectors with $\mathbf A\mathbf z\approx\cdots$).

## 12.4　SLH-DSA: trust only hash functions

What if lattices are broken one day? The security of SLH-DSA (FIPS 205, formerly SPHINCS+) depends only on the one-wayness and collision resistance of **hash functions** (such as SHA-256 and SHAKE). Quantum computers only get Grover's square-root speedup against hash functions, which doubling the output length cancels out.

**Step one: Lamport one-time signatures**　For each bit of the message hash, prepare two random strings $x_{i,0},x_{i,1}$ and publish their hashes $H(x_{i,0}),H(x_{i,1})$. To sign, if bit $i$ is $b$, reveal $x_{i,b}$. The verifier hashes and compares. Drawback: each key can sign only once (signing twice reveals too many $x$).

**Step two: Merkle trees**　Generate $2^h$ one-time keys, use their public keys as leaves, and hash pairs upwards; the root of the tree is the single public key (32 bytes). A signature = one one-time signature + the "authentication path" from leaf to root ($h$ hash values).

**Step three: the SPHINCS+ tricks**　To avoid recording "which keys have been used" (statelessness), it uses a multi-layer "hypertree", plus a "few-time signature" (FORS) that can safely be used a few times, and picks leaves **pseudo-randomly** from the message hash. The price is large signatures:

| | Public key | Signature |
|---|---|---|
| SLH-DSA-128s (small) | 32 bytes | 7856 bytes |
| SLH-DSA-128f (fast) | 32 bytes | 17088 bytes |
| SLH-DSA-256f | 64 bytes | 49856 bytes |

::: {.box .try}
**Try it**　Section 12 of the web page: a Merkle tree with 8 leaves. Pick a leaf to sign with, and see how the authentication path hashes all the way up to the root.
:::

## 12.5　Other candidates

- **FN-DSA** (formerly Falcon): signatures based on NTRU lattices, with smaller signatures (about 666 bytes), being standardized by NIST (FIPS 206).
- **HQC**: chosen by NIST in March 2025 as a backup KEM based on error-correcting codes, as another piece of insurance "not betting on lattices".
- **HAWK**: a signature candidate based on the "lattice isomorphism problem" (LIP). In July 2026, after Straznickas and Weis gave a classical key-recovery attack exploiting its module structure, it withdrew from NIST's additional signature call (Paper 1, §1.1; reports say the attack was found by an Anthropic model). Theorem 1.1 of Paper 1 also gives a quasi-polynomial quantum algorithm for the lattice isomorphism problem of $\mathbb Z^m$.

## Exercises

12.1　For Lamport signatures on a 256-bit hash, how big are the public key and the signature (32 bytes per hash)?

12.2　A Merkle tree has $2^{10}$ leaves. How many hash values are in an authentication path?

12.3　Explain why signing two different messages with the same Lamport key is dangerous.

12.4　Why is the "harvest now, decrypt later" threat less urgent for signatures than for encryption? When must signatures migrate early too?
