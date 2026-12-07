# Chapter 17　Why "Galactic"

## 17.1　The numbers the paper gives itself

In its "Limitations" section, the paper does the accounting very clearly:

- **Copies of the class state**: for an integral lattice of rank $m=1024$ with dual full-rank set norm $12m$, one execution of the Part 1 decoder needs about $2^{840}$ copies of the class state.
- **Dimension explosion**: for a module lattice of rank $k$, the Gaussian sampler acts on lattices of rank over $\mathbb Z$ greater than $n^{52k^2}$ (Remark 23.9).
- **ML-KEM-512**: $n=256$, $d=m=2$; computing the canonical filtration of a module lattice of rank $d+m+1=5$, some sampling instances have rank above $256^{52\cdot25}=2^{10400}$.
- **The theorem in Lean** (module LWE, square case): time $2^{c\,k^8(\log_2n)^2}$, with the constant $c$ not given.

For comparison: the observable universe can perform about $2^{400}$ elementary operations in its lifetime; Shor factoring RSA-2048 needs on the order of $2^{30}$ to $2^{40}$ logical gate operations.

::: {.box .try}
**Try it**　Section 17 of the web page: put these numbers on one logarithmic ruler.
:::

## 17.2　Why the standards stay out of reach

The advantage of quasi-polynomial only shows as $n\to\infty$. ML-KEM and ML-DSA **fix** $n$ at 256 and use the rank $k$ to set the security level. The algorithm's cost in $k$ is $k^8$ (in the exponent), with no advantage at all as $k$ grows; the paper also notes that when $k>n^{1/7}$ its bound exceeds $2^{kn}$, worse than brute force.

§12.5 of the paper defines families of parameters "extending the ML-KEM and ML-DSA parameters to growing $n$", on which the conditions of Theorem C hold for large enough $n$. This is a theoretical warning sign: **trust in module structure needs to be re-examined**; but it is not a practical attack.

## 17.3　The boundary of the impact (summary again)

| Object | Affected? |
|----|------|
| Deployed ML-KEM, ML-DSA | No (impractical at these parameters, and needs a fault-tolerant quantum computer far beyond what Shor needs) |
| Search Module-LWE (fixed rank, $n\to\infty$) | Asymptotically yes (quantum quasi-polynomial) |
| Decision Module-LWE, ML-DSA's Module-SIS parameters | Not addressed by the paper |
| Unstructured LWE/SIS (FrodoKEM, etc.) | No (the paper says explicitly it gives no subexponential bound for $n=1$) |
| $\mathbb Z^m$ lattice isomorphism (ZLIP) | Asymptotically yes (previously exponential time); schemes based on it need re-evaluation |
| Hash signatures SLH-DSA | Unrelated |

## 17.4　The Lean formalization: what to trust

The repository `anthropics/formal-math/lattices` states and proves in Lean 4 the 132 main theorems and 190 intermediate results of the four papers:

- The algorithms are written as programs on a **quantum word RAM** defined in about 1000 lines, and time is its step count;
- Published theorems that are cited are formally proved as well, **assuming no conjecture** (including GRH);
- The only axioms are `propext`, `Classical.choice` and `Quot.sound`; Comparator replays the proofs in the Lean kernel and in the independent kernel nanoda.

**What needs human judgment**: whether the Lean statements and definitions really say what the paper says. The repository's `docs/departures.md` lists the discrepancies (for example, time bounds differing by logarithmic factors; two remarks not formalized).

This is similar to the situation with the GRH proof: the machine has checked every step "from definitions to conclusions"; what humans must check is "whether the definitions and conclusions are the ones we care about".
