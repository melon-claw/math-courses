::: {.titlepage}
# From High-School Math to Post-Quantum Cryptography {.unnumbered .booktitle}

[Volume 2　Lattices, LWE and the NIST Post-Quantum Standards]{.subtitle}

[December 2026]{.byline}
:::

# About This Volume {.unnumbered}

At the end of Volume 1 we learned that RSA, DH and elliptic curves will all be broken by Shor's algorithm, because their hard problems are all **hidden periods in abelian groups**. In August 2024 NIST published three post-quantum standards, two of which are built on **lattices**:

| Standard | Former name | Use | Hard problem |
|---|---|---|---|
| FIPS 203 ML-KEM | Kyber | Key encapsulation (replaces ECDH/RSA key exchange) | Module-LWE |
| FIPS 204 ML-DSA | Dilithium | Digital signatures | Module-LWE + Module-SIS |
| FIPS 205 SLH-DSA | SPHINCS+ | Digital signatures (insurance) | Hash functions only |

This volume starts from high-school plane vectors and goes all the way to the full workings of these three standards:

- Chapter 7　Lattices, bases and Gram matrices: what a lattice is, why one lattice has good bases and bad bases, and how the volume (covolume) is computed from the Gram determinant.
- Chapter 8　Hard problems on lattices: shortest and closest vectors, Minkowski's theorem, Gauss reduction in two dimensions and LLL in high dimensions.
- Chapter 9　LWE: linear equations with noise, Regev encryption, and "worst-case hard ⇒ average-case hard".
- Chapter 10　Polynomial rings and the NTT: $\mathbb Z_q[x]/(x^{256}+1)$, why add structure, and how the number theoretic transform makes multiplication fast.
- Chapter 11　ML-KEM from start to finish.
- Chapter 12　Signatures: ML-DSA's "Fiat–Shamir with aborts", and SLH-DSA's hash trees.
- Chapter 13　Summary: which part Anthropic's Paper 1 touches.

::: {.box .grh}
**Where this meets GRH**　Most of Chapters 7 and 8 (lattices, bases, Gram matrices, determinants and volume, Hadamard's inequality) also appears in Chapter 4, "Gram determinant, covolume and index", of *Reading the GRH Proof Chapter by Chapter*. There the Gram determinant is used to **squeeze** a number-theoretic quantity; here it is used to **find short vectors** in a lattice. Same tools, different goals.
:::
