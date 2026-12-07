# Chapter 11　ML-KEM from Start to Finish

ML-KEM (FIPS 203, formerly CRYSTALS-Kyber) is a **key encapsulation mechanism** (KEM): Bob uses Alice's public key to "encapsulate" a random 32-byte shared key, and Alice "decapsulates" it with her private key. After that, both sides use this key for symmetric encryption.

## 11.1　Parameters

| Parameter set | $k$ | $\eta_1$ | $\eta_2$ | $(d_u,d_v)$ | Public key | Ciphertext | Security level |
|---|---|---|---|---|---|---|---|
| ML-KEM-512 | 2 | 3 | 2 | (10, 4) | 800 bytes | 768 bytes | 1 (≈AES-128) |
| ML-KEM-768 | 3 | 2 | 2 | (10, 4) | 1184 bytes | 1088 bytes | 3 (≈AES-192) |
| ML-KEM-1024 | 4 | 2 | 2 | (11, 5) | 1568 bytes | 1568 bytes | 5 (≈AES-256) |

All parameter sets use $n=256$, $q=3329$. $\eta$ is the range of the noise: coefficients are drawn from a "centered binomial distribution" and land in $[-\eta,\eta]$. For comparison, an X25519 public key is only 32 bytes. The price of post-quantum is mainly **size**; speed is actually fast.

## 11.2　The core: K-PKE (a Module-LWE version of Regev encryption)

**Key generation**

1. Expand a 32-byte random seed $\rho$ with a hash function into the matrix $\mathbf A\in R_q^{k\times k}$ (so the public key contains only the seed, not the whole matrix).
2. Take small $\mathbf s,\mathbf e\in R_q^k$ (coefficients in $[-\eta_1,\eta_1]$).
3. The public key is $\mathbf t=\mathbf A\mathbf s+\mathbf e$ (together with $\rho$); the private key is $\mathbf s$.

**Encrypting a 32-byte message $m$** (256 bits, exactly the 256 coefficients of one polynomial)

1. Take small $\mathbf r$, $\mathbf e_1$, $e_2$.
2. $\mathbf u=\mathbf A^{\mathsf T}\mathbf r+\mathbf e_1$.
3. $v=\mathbf t^{\mathsf T}\mathbf r+e_2+\lfloor q/2\rceil\cdot m$ (each bit 1 becomes the coefficient $1665$).
4. Compress: keep only $d_u$ bits of each coefficient of $\mathbf u$ and $d_v$ bits of $v$.

**Decryption**　$v-\mathbf s^{\mathsf T}\mathbf u$. Expanding:
$$v-\mathbf s^{\mathsf T}\mathbf u=\underbrace{\mathbf e^{\mathsf T}\mathbf r-\mathbf s^{\mathsf T}\mathbf e_1+e_2}_{\text{small}}+\lfloor q/2\rceil m.$$
($\mathbf s^{\mathsf T}\mathbf A^{\mathsf T}\mathbf r$ and $\mathbf r^{\mathsf T}\mathbf A\mathbf s$ cancel.) A coefficient near 0 is bit 0; near $q/2$ is bit 1.

This is exactly an upgraded version of the Regev encryption of Chapter 9: the random subset is replaced by a vector of small polynomials $\mathbf r$, and 256 bits are encrypted at once.

**Decryption failure**　The noise term occasionally crosses $q/4$. The parameters are chosen so that the failure probability is below $2^{-138}$ (ML-KEM-512) to $2^{-174}$ (ML-KEM-1024); in practice it never happens.

## 11.3　From "passive security" to "active security": the FO transform

K-PKE only resists eavesdroppers, not attackers who actively tamper with ciphertexts (such an attacker can deliberately craft borderline ciphertexts, watch whether decryption fails, and extract the private key bit by bit). ML-KEM closes this gap with the **Fujisaki–Okamoto transform**:

- **Encapsulation**: Bob chooses a random $m$, uses the hash $(K,r)=G(m\,\|\,H(\text{public key}))$ to get the shared key $K$ and a **deterministic** encryption randomness $r$, and encrypts $m$ with K-PKE.
- **Decapsulation**: Alice decrypts to get $m'$, **re-encrypts it**, and checks that she gets the same ciphertext. If it matches, she outputs $K$; if not, she outputs a "fake" key derived from a secret value in the private key and the hash of the ciphertext (implicit rejection), giving the attacker no feedback.

## 11.4　On the internet

ML-KEM is already deployed at scale, usually in **hybrid** with X25519 (`X25519MLKEM768`): the shared key is determined by both, and it is secure as long as either one is unbroken. Chrome, Firefox, Cloudflare, Apple's iMessage and others have all enabled it. This is the "migration" the joint statement refers to: switch TLS 1.3 key exchange to this hybrid mode, then switch certificates and signatures to post-quantum algorithms.

::: {.box .try}
**Try it**　Section 11 of the web page: a miniature ML-KEM ($n=8$, $q=97$, $k=2$). Step through $\mathbf A$, $\mathbf s$, $\mathbf t$, $\mathbf u$, $v$, and see how the noise is "rounded away" during decryption.
:::

## Exercises

11.1　Why does the public key contain only the seed $\rho$ and not the whole matrix $\mathbf A$? How many bytes would ML-KEM-768's $\mathbf A$ take if stored directly? (12 bits per coefficient.)

11.2　Check that an ML-KEM-768 public key is 1184 bytes: $\mathbf t$ has $3\times256$ coefficients of 12 bits each, plus a 32-byte seed.

11.3　Explain why $\mathbf s^{\mathsf T}(\mathbf A^{\mathsf T}\mathbf r)=(\mathbf A\mathbf s)^{\mathsf T}\mathbf r$. Why does it matter that the ring $R_q$ is commutative?

11.4　If decapsulation did not "re-encrypt and compare", how could an attacker exploit decryption failures?
