# Answers to Exercises {.unnumbered}

**Chapter 19**

19.1　$\lambda=\frac{3\cdot4}{2\cdot3}=2$, $x_3=4+4=8$, $y_3=2(-2-8)-3=-23$. $2P=(8,-23)$; check $529=512+17$.

19.2　$1\equiv125+10+2=137\equiv1$; $9\equiv216+12+2=230\equiv9$. $\lambda=\frac{3-1}{6-5}=2$, $x_3=4-11\equiv10$, $y_3=2(5-10)-1=-11\equiv6$. This gives $(10,6)=3G$.

19.3　$(19-k)G=-kG$, and $-P$ is the reflection of $P$ in the $x$-axis.

19.4　$18\pm2\sqrt{17}$, i.e. 10 to 26 points.

**Chapter 20**

20.1　$35\equiv16\pmod{19}$; the shared point is $16G=(10,11)$.

20.2　$s_1-s_2=k^{-1}(h_1-h_2)$, so $k=(h_1-h_2)(s_1-s_2)^{-1}$ and $d=(s_1k-h_1)r^{-1}\pmod n$.

20.3　Index calculus factors group elements into products of "small" elements (small primes) and then solves a linear system; points on an elliptic curve have no natural notion of "small" or "factoring", so there is no such factor base.

**Chapter 21**

21.1　$Q=(7,6)$ is not in the baby-step table; $Q-5G=4G=(3,1)$ is, with $j=4$, so $k=5+4=9$.

21.2　About $2^{128}$ points, about $2^{134}\approx2\times10^{40}$ bytes. Far fewer than the number of atoms, but far beyond all of humanity's storage (on the order of $10^{24}$ bytes).

21.3　Elements of $\mathbb F_p^\times$ are integers, for which "small" and prime factorization make sense; index calculus exploits this structure, which goes beyond the "generic group" model.

**Chapter 22**

22.1　$521/3\approx174$ bits.

22.2　$2^{171}+1000\cdot2^{85}\approx2^{171}$; ρ needs $1000\cdot2^{128}\approx2^{138}$. The cube-root method only pays off if the precomputation can somehow be made feasible, or the number of keys to break is enormous.

22.3　The shared key is determined by both parts together, so an attacker must break both. But signatures prove identity; if a certificate uses a weakened curve, an attacker can forge signatures and impersonate a website, which hybrid key exchange cannot stop, so certificates and signatures must be migrated separately.

# References {.unnumbered}

- Joint statement by Anthropic and OpenAI (2026-12-05): anthropic.com/news/joint-statement-cryptography
- The Register, 2026-12-04: report on Google and Mozilla dropping P-256 over an undisclosed algorithmic weakness
- postquantum.com, *Is P-256 broken?* (a summary separating facts from speculation)
- D. Bernstein, T. Lange, *Computing small discrete logarithms faster* (2012) and *Non-uniform cracks in the concrete* (2012)
- J. Silverman, *The Arithmetic of Elliptic Curves*; N. Koblitz, *A Course in Number Theory and Cryptography*
- V. Shoup, *Lower bounds for discrete logarithms and related problems* (1997)
