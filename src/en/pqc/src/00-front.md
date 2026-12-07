---
title: From High-School Math to Post-Quantum Cryptography
subtitle: Volume 1 · Modular Arithmetic, RSA and Shor's Algorithm
---

::: {.titlepage}
# From High-School Math to Post-Quantum Cryptography {.unnumbered .booktitle}

[Volume 1　Modular Arithmetic, RSA and Shor's Algorithm]{.subtitle}

[December 2026]{.byline}
:::

# Preface {.unnumbered}

On December 2, 2026, nine companies (Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI and Oracle) issued a very short joint statement: they support the US government's guidance to move encryption on the internet to NIST's "post-quantum cryptography" (PQC) standards as soon as possible.

The statement is only a few sentences long, but there are three layers of mathematics behind it:

1. **Why today's cryptography is secure**: RSA and Diffie–Hellman rest on "some things are hard to do in modular arithmetic" (Chapters 1–4).
2. **Why quantum computers can break them**: Shor's algorithm turns "factor a large number" into "find a period", and finding periods is exactly what the quantum Fourier transform is good at (Chapters 5–6).
3. **Why the replacements use "lattices"**: ML-KEM and ML-DSA rest on "linear equations with noise" (LWE), whose hardness comes from finding short vectors in high-dimensional lattices (Volume 2). The four papers Anthropic released at the same time are precisely a new quantum algorithm for this kind of lattice problem (Volume 3).

This volume covers the first and second layers. It only assumes you are comfortable with high-school math: integers, exponents, logarithms, complex numbers, and the basics of vectors and matrices. Each chapter ends with exercises, with answers at the back of the book.

**Points where this meets the Riemann Hypothesis** are marked with a box like this:

::: {.box .grh}
**Where this meets GRH**　Boxes like this connect to *The Riemann Zeros Blackboard* and *Reading the GRH Proof Chapter by Chapter* in this series.
:::

**Try it** boxes point to the companion interactive web page, where you can drag parameters and see the phenomena in the book with your own eyes.

::: {.box .try}
**Try it**　Each section of the web page corresponds to a chapter of the book.
:::

# Chapter 0　What the News Is Saying

## 0.1　The statement itself

The original text on Anthropic's website is very short: nine companies "strongly support the guidance issued by the US government", which urges agencies to migrate to the NIST post-quantum cryptography standards and to "accelerate the migration as soon as possible". It names no algorithm and gives no timeline.

The real information was in the US government's documents from the same day. A joint statement by the National Security Agency (NSA), the Office of the National Cyber Director (ONCD) and the Cybersecurity and Infrastructure Security Agency (CISA) said that US frontier AI developers had disclosed **findings that affect the security of some cryptography currently in use**; these developments "do not constitute an imminent, widespread threat", but everyone should "upgrade quickly". The NSA issued a separate advisory requiring national security systems to "immediately accelerate" the move to post-quantum cryptography. The statement did not say which company, which algorithm, or what was found.

## 0.2　Mathematics published in the same period (later confirmed unrelated to the warning)

On November 30, Anthropic published four lattice papers on GitHub, together with Lean 4 formal proofs, stating that the results were "discovered by a Claude model used for internal research":

| No. | Title (paraphrased) | In one sentence |
|--|--------|--------|
| 1 | A "galactic" quasi-polynomial quantum algorithm for integral and module lattices | Solves SVP, CVP and search Module-LWE on module lattices, with time dropping from exponential to quasi-polynomial |
| 2 | Reducing approximate search SVP to SIS and SIVP, and quantumly to LWE and GapSVP | Strengthens the "worst-case hard ⇒ average-case hard" proofs |
| 3 | The converse of dual attacks, and quantum equivalence of SIVP and LWE at small noise | As above, in the opposite direction |
| 4 | Classical public-key encryption from GapSVP with $\tilde O(n)$ | A tighter security proof for LWE encryption |

Only Paper 1 is an "attack", and what it touches is Module-LWE, the mathematical foundation of ML-KEM and ML-DSA. But it is **galactic**: for ML-KEM-512, some sampling steps have to be carried out in lattices of dimension above $2^{10400}$. The review group CIRG, Cloudflare and the UK NCSC all concluded that it has no practical impact on deployed systems. Volumes 2 and 3 cover these papers in detail.

**The joint statement by Anthropic and OpenAI on December 5 said explicitly: the weakness referred to by the government warning is unrelated to these lattice papers and does not affect the NIST post-quantum standards.**

## 0.3　News from December 3–5

- **December 3**　The *Financial Times*, citing two people familiar with the matter: the findings did not break RSA-2048.
- **December 4**　Chrome announced that from March 15, 2027 it will no longer trust root and intermediate CA keys using the **P-256** elliptic curve, recommending P-384 or RSA-3072 instead. A Mozilla engineer wrote that "at least one widely deployed public-key cryptosystem has seen major progress in **classical** cryptanalysis", possibly already within the capability of well-resourced nation-state actors, an "immediate but narrow threat".
- **December 5**　Joint statement by Anthropic and OpenAI: while testing unreleased models, the two companies **each independently** found weaknesses in some of the cryptography protecting the internet. The weaknesses are in the "underlying mathematics", are long-standing, and pose no direct threat to the public. Both have reported to the US government and will not publish their methods. Both plan to migrate their own systems to post-quantum cryptography before the first half of 2027.

The current mainstream guess in the community (**not officially confirmed**): what has been weakened is 256-bit elliptic curves, at least P-256, possibly including X25519 and Bitcoin's secp256k1; possibly a "cube-root"-style classical attack with huge precomputation, about $2^{85}$ operations per key, while P-384 still has about 128 bits of security. **Volume 4** is devoted to the mathematics of 256-bit elliptic curves and what this guess would mean.

## 0.4　Why "as soon as possible" anyway

Two reasons:

- **Harvest now, decrypt later**: encrypted traffic an adversary intercepts today can be stored and decrypted once quantum computers exist. So **key exchange** (encryption) must be replaced first; signatures can come a little later. The US federal target is to replace key establishment by the end of 2030 and signatures by the end of 2031; NIST plans to retire quantum-vulnerable algorithms completely by 2035.
- **Quantum computers keep getting cheaper**: in 2025, Google's Gidney estimated that factoring RSA-2048 needs fewer than a million noisy physical qubits and less than a week; in October 2026, Alice & Bob brought the estimate down to about 22,600 physical qubits and about 3 days with a "cat qubit" architecture (these are all theoretical estimates, not actual attacks).

## 0.5　Map of the series

```
 High-school math
   │
   ├─ Ch1 Congruences ── Ch2 Groups ── Ch3 RSA & DH ── Ch4 Primality tests
   │                                        │
   ├─ Complex numbers, vectors ── Ch5 Qubits ── Ch6 Shor's algorithm (the end of RSA/DH)
   │
   └─ Vectors, matrices ── Volume 2: lattices → LWE → rings & NTT → ML-KEM / ML-DSA / hash signatures
                              │
                              └─ Volume 3: Anthropic Paper 1: canonical filtration + hidden subgroup + "galactic"

 Ch1–3, 6 ── Volume 4: 256-bit elliptic curves, generic attacks, the "cube-root" guess, P-384 (December news)
```

::: {.box .grh}
**Where this meets GRH (overview)**

- **Lattices and the Gram determinant**: the GRH proof presses one Gram determinant down from above with Theorems A and B and props it up from below with Theorem C; the core quantity in Anthropic's Paper 1, $\mathrm{nd}(X)=(\det X)^{1/r}$, is a normalized Gram determinant. Volumes 2 and 3 compare them in detail.
- **Characters and Fourier**: Dirichlet characters are the raw material of $L(s,\chi)$; the quantum Fourier transform is the transform built from the characters of a finite group (Chapters 2 and 5).
- **Cyclotomic fields**: ML-KEM's ring $\mathbb Z[x]/(x^{256}+1)$ is the ring of integers of the 512th cyclotomic field.
- **Theorems that assume GRH**: for example, deterministic Miller–Rabin (Chapter 4).
- **Logically independent**: proving GRH neither weakens RSA nor weakens lattice cryptography; the lattice papers do not assume GRH either.
:::
