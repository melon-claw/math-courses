::: {.titlepage}
# From High-School Math to Post-Quantum Cryptography {.unnumbered .booktitle}

[Volume 4　256-bit Elliptic Curves: the Mathematics Behind the December News]{.subtitle}

[December 2026 · Supplementary volume]{.byline}
:::

# Why This Volume Exists {.unnumbered}

When the first three volumes were finished (the morning of December 6), the public information was only enough to discuss the news together with Anthropic's lattice papers. The news of the following days changed the picture:

| Date | Event | Nature |
|---|----------|----|
| November 30 | Anthropic publishes four lattice papers | Fact. Later confirmed **unrelated to the government warning** |
| December 2 | Statement by NSA, ONCD, CISA; joint statement by nine companies | Fact. No algorithm named |
| December 3 | The *Financial Times*, citing two people familiar with the matter: the findings did **not** break RSA-2048 | Second-hand |
| December 4 | Chrome: from March 15, 2027, root and intermediate CA keys using **P-256** are no longer trusted; P-384 or RSA-3072 recommended instead. A Mozilla engineer says "at least one widely deployed public-key cryptosystem has seen major progress in **classical** cryptanalysis", possibly already within the capability of "well-resourced nation-state actors" | Fact |
| December 5 | Joint statement by Anthropic and OpenAI: while testing unreleased models, the two companies **each independently** found weaknesses in some of the cryptography protecting the internet; the weaknesses are in the "underlying mathematics" and long-standing; the NIST post-quantum standards are not affected; unrelated to Anthropic's lattice papers; methods not published | Fact |

**The community's mainstream guess** (none of it officially confirmed): what has been weakened is **256-bit elliptic curves**, at least P-256; Filippo Valsorda thinks all 256-bit curves (including X25519 and Bitcoin's secp256k1) may be affected; Alfred Menezes speculates that it fits a "cube-root"-style discrete logarithm attack: after one huge precomputation, about $2^{85}$ operations per key. Under this model P-384 still has about 128 bits of security, which would explain why Chrome recommends P-384. There are also skeptics (such as Adam Back) who point out that the NSA already dropped P-256 from its recommended list in 2015.

So this volume starts from high-school math and explains:

- Chapter 19　Elliptic curves and their "addition";
- Chapter 20　Scalar multiplication, ECDLP, and three curves: P-256, X25519, secp256k1;
- Chapter 21　Why generic attacks only reach $\sqrt n$, and where "256-bit curve = 128-bit security" comes from;
- Chapter 22　What a "cube-root" attack would mean if it exists; why P-384 is still safe; how Shor's algorithm breaks all elliptic curves.

Prerequisites: Volume 1, Chapters 1, 2, 3, 6.

::: {.box .grh}
**Where this meets GRH**　This volume contains a genuine Riemann Hypothesis: **the Riemann Hypothesis for elliptic curves over finite fields** (proved by Hasse in 1933), which determines how many points a curve has (§19.5). It was the first member of the "Riemann Hypothesis family" to be proved.
:::
