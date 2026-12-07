# Chapter 13　Summary: Which Part Anthropic's Paper 1 Touches

Putting this volume next to the conclusions of Paper 1 (its §9.6 "Limitations" and §12.5):

| Problem | Used in | Paper 1's conclusion |
|----|---|-------|
| LWE and SIS on general lattices (no module structure) | FrodoKEM, etc. | **Unaffected**: the paper says explicitly that for lattices without module structure ($n=1$), its bound exceeds $2^k$ and gives no subexponential algorithm |
| Search Module-LWE, fixed rank $k$, $n\to\infty$ | Mathematical foundation of ML-KEM, ML-DSA | **Quasi-polynomial-time quantum algorithm**, about $2^{c\,k^8(\log_2n)^2}$ |
| Decision Module-LWE | Security proof of ML-KEM | Not given directly |
| ML-DSA's Module-SIS parameters | Unforgeability of ML-DSA | The paper states "not addressed" |
| Actual parameters of ML-KEM, ML-DSA ($n=256$) | Deployed systems | **Impractical**: for ML-KEM-512, some sampling instances have dimension above $256^{1300}=2^{10400}$ |

Three key points:

1. **Asymptotic vs concrete**. "Quasi-polynomial" means that as $n\to\infty$, the time grows more slowly than any $2^{n^\epsilon}$. But the constants and the $k^8$ in the exponent are astonishingly large. The standards fix $n$ at 256 and raise security by increasing $k$, which avoids exactly the regime where the algorithm has the advantage.
2. **It needs a large fault-tolerant quantum computer**, far larger than what breaking RSA needs.
3. **Structure is a double-edged sword**. The ring structure added for efficiency in Chapter 10 is exactly what Paper 1 exploits: the "canonical filtration" of a module lattice is protected by the symmetries of the ring and can be found by a quantum algorithm. LWE without structure (such as FrodoKEM) is unaffected.

So the conclusions of the review group (CIRG), Cloudflare and the UK NCSC agree: for deployed ML-KEM and ML-DSA there is currently no practical impact; but it is the first result giving a subexponential quantum algorithm for module lattice problems, of great theoretical significance, and it will push people to re-examine "whether ring structure is really safe".

## Preview of Volume 3

Volume 3 is devoted to the ideas of Paper 1, in the language of the first two volumes:

- **The canonical filtration** (Stuhler–Grayson): "layering" a lattice by $\mathrm{nd}$ and slopes, by analogy with the Harder–Narasimhan filtration in algebraic geometry; how LWE's short error vector becomes an "unusually dense" layer.
- **Class states and hidden subgroups**: sort all bases of a lattice by Gram matrix into a quantum superposition, whose symmetry group hides a subgroup (using a lemma of Minkowski: an integer orthogonal transformation congruent to the identity mod 4 must be the identity).
- **Kuperberg-style sieving** and Regev-style quantum reductions: how to get discrete Gaussian samples from the subgroup, and then short vectors.
- **Why "galactic"**: where the $2^{10400}$ dimensions come from.
- **A point-by-point comparison with the GRH proof**: both use integral lattices, Gram determinants, duality and heights, but one is looking for zeros and the other for sublattices.
