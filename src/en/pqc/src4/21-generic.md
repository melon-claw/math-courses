# Chapter 21　Generic Attacks: Why $\sqrt n$

Let the group have prime order $n\approx2^{256}$. The attacks below **use only "this is a group"** and work on any group.

## 21.1　Brute force: $n$ steps

Compute $G,2G,3G,\dots$ in turn until one equals $Q$. $2^{256}$ steps: impossible.

## 21.2　Baby-step giant-step (BSGS): $\sqrt n$ time + $\sqrt n$ memory

Let $m=\lceil\sqrt n\rceil$ and write the unknown $k$ as $k=im+j$, $0\le i,j<m$.

1. **Baby steps**: compute $jG$ ($j=0,\dots,m-1$) and store them in a table.
2. **Giant steps**: compute $Q-imG$ ($i=0,1,\dots$) in turn; as soon as it appears in the table, equal to $jG$, we have $k=im+j$.

**Example**　$E(\mathbb F_{17})$, $n=19$, $m=5$, $Q=(13,10)$. Baby-step table: $\mathcal O,(5,1),(6,3),(10,6),(3,1)$. $5G=(9,16)$.
Giant steps: $Q=(13,10)$ is not in the table; $Q-5G=6G=(16,13)$ is not; $Q-10G=G=(5,1)$ is, with $j=1$. So $k=2\cdot5+1=11$.

Cost: about $2\sqrt n$ group operations, but $\sqrt n$ points must be stored.

## 21.3　Pollard ρ: $\sqrt n$ time, almost no memory

**The birthday paradox**　Drawing at random from $n$ things, a repeat shows up after about $\sqrt{\pi n/2}\approx1.25\sqrt n$ draws. (Among 23 people, the probability that two share a birthday is over one half.)

Pollard ρ takes a "pseudo-random walk": every point along the way has the form $uG+vQ$ (with $u,v$ known). Sooner or later the walk returns to a point it has visited, tracing the shape of the Greek letter ρ. At the collision $uG+vQ=u'G+v'Q$, so
$$k=\frac{u-u'}{v'-v}\bmod n.$$
With Floyd's "tortoise and hare" cycle detection, only two points need to be stored. Real attacks use "distinguished points" to split the walk across thousands of machines in parallel.

For $n\approx2^{256}$, ρ needs about $2^{128}$ operations. **This is where "256-bit curve = 128-bit security" comes from**: in the public literature, the best attack on P-256 and similar curves is ρ.

::: {.box .try}
**Try it**　Section 21 of the web page: run Pollard ρ on a small curve, see how the walk forms a ρ shape and how $k$ is solved after the collision; change the size of the group and see the average number of steps grow like $\sqrt n$.
:::

## 21.4　Pohlig–Hellman: why the group order should be prime

If the group order $n=n_1n_2$ factors, the discrete logarithm can be found separately in subgroups of size $n_1$ and $n_2$ and stitched together with the Chinese Remainder Theorem (Volume 1, Chapter 1). The cost depends only on the **largest prime factor**. So standard curves all choose (or nearly choose) prime order. Curve25519's cofactor 8 leaks only 3 bits, which protocols take care of.

## 21.5　Is there anything better than $\sqrt n$?

- For **generic groups** (where you can only do group operations and compare for equality), Shoup (1997) proved that $\sqrt n$ is a lower bound. So any faster attack **must exploit the structure of elliptic curves themselves**.
- A few special curves have faster attacks (for example, "anomalous" curves with $a_p=1$ can be solved in polynomial time; curves with small embedding degree can be reduced to finite fields by MOV). Standard curves deliberately avoid them.
- For general prime-order curves, in over forty years there has been no public classical algorithm essentially faster than $\sqrt n$.

This is exactly what gives the December news its weight: if the "major progress in classical cryptanalysis" Mozilla spoke of really targets 256-bit elliptic curves, it must use some structure of elliptic curves not exploited before, or large-scale precomputation (next chapter).

## Exercises

21.1　Use BSGS on $E(\mathbb F_{17})$ to find $k$ with $kG=(7,6)$.

21.2　For $n\approx2^{256}$, how many points must BSGS store? At 64 bytes per point, how many bytes is that? Compare with the number of atoms in the observable universe (about $10^{80}\approx2^{266}$).

21.3　Why does Shoup's lower bound not apply to discrete logarithms in $\mathbb F_p^\times$? (Hint: what property of the integers does index calculus use?)
