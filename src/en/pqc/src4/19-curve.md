# Chapter 19　Elliptic Curves: a Strange Kind of Addition

## 19.1　What the curve looks like

An **elliptic curve** is a curve of the form
$$y^2=x^3+ax+b,$$
with $4a^3+27b^2\ne0$ (so the curve has no cusps or self-intersections). It has nothing to do with ellipses; the name comes from the integrals for the arc length of an ellipse.

In the real plane it is symmetric about the $x$-axis (replacing $y$ by $-y$ leaves the equation unchanged), and its shape is either one connected curve, or a curve plus an "egg".

## 19.2　The chord-and-tangent method: adding two points gives a third

**Observation**　The line through two points $P,Q$ on the curve meets the curve (a cubic equation) in **exactly one more point** $R'$.

Reason: substituting the line $y=\lambda x+\nu$ gives a cubic equation in $x$, $x^3-\lambda^2x^2+\cdots=0$. A cubic has three roots; two are known (the $x$-coordinates of $P,Q$), and the third follows directly from the relation between roots and coefficients (Vieta's formulas!):
$$x_1+x_2+x_3=\lambda^2.$$

**Definition**　$P+Q$ = the reflection of $R'$ in the $x$-axis.

- If $P=Q$, use the **tangent line** ("two intersection points coincide").
- A vertical line meets the curve in only two points; by convention it also meets the "point at infinity" $\mathcal O$. $\mathcal O$ is the zero of the addition: $P+\mathcal O=P$; $P$ plus its reflection $-P$ is $\mathcal O$.

**Formulas**　Let $P=(x_1,y_1)$, $Q=(x_2,y_2)$,
$$\lambda=\begin{cases}\dfrac{y_2-y_1}{x_2-x_1},&P\ne Q\ (\text{slope of the secant})\\[2mm]\dfrac{3x_1^2+a}{2y_1},&P=Q\ (\text{slope of the tangent, by implicit differentiation})\end{cases}$$
$$x_3=\lambda^2-x_1-x_2,\qquad y_3=\lambda(x_1-x_3)-y_1.$$

All of it is high-school slopes, Vieta's formulas and derivatives.

**Example**　On $y^2=x^3+17$, $P=(-2,3)$, $Q=(-1,4)$. $\lambda=\frac{4-3}{-1+2}=1$, $x_3=1+2+1=4$, $y_3=1\cdot(-2-4)-3=-9$. So $P+Q=(4,-9)$. Check: $(-9)^2=81=4^3+17$.

**Theorem**　This addition is commutative and associative, has the zero $\mathcal O$, and every point has an inverse: the points of the curve form an **abelian group** (Volume 1, Chapter 2). The proof of associativity is not obvious (it takes some algebraic geometry or patient calculation), but it is true.

::: {.box .try}
**Try it**　Section 19 of the web page: drag $P$ and $Q$ on a real curve and see the secant, the third intersection point and the reflection.
:::

## 19.3　Moving to the finite field $\mathbb F_p$

Cryptography does not use the real numbers (they have rounding errors and cannot keep secrets); instead it puts the same formulas into the world mod a prime $p$ (Volume 1, Chapter 1). Division becomes multiplication by a modular inverse.

**Example**　$p=17$, curve $E:\ y^2=x^3+2x+2$. Checking each $x$ to see whether $x^3+2x+2$ is a square mod 17 gives 18 points, plus $\mathcal O$, for **19 points** in total.

Take $G=(5,1)$. Compute $2G$:
$$\lambda=\frac{3\cdot5^2+2}{2\cdot1}=\frac{77}{2}\equiv9\cdot9=81\equiv13\pmod{17},$$
($77\equiv9$, $2^{-1}\equiv9$), $x_3=13^2-10=159\equiv6$, $y_3=13\cdot(5-6)-1=-14\equiv3$. So $2G=(6,3)$.

Keep adding:

| $k$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| $kG$ | (5,1) | (6,3) | (10,6) | (3,1) | (9,16) | (16,13) | (0,6) | (13,7) | (7,6) |

| $k$ | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 |
|---|---|---|---|---|---|---|---|---|---|---|
| $kG$ | (7,11) | (13,10) | (0,11) | (16,4) | (9,1) | (3,16) | (10,11) | (6,14) | (5,16) | $\mathcal O$ |

$G$ has order 19 and runs through all 19 points: the group is **cyclic** and $G$ is a generator (just like the primitive roots of Volume 1, Chapter 2). Note that $kG$ and $(19-k)G$ have the same $x$-coordinate and opposite $y$-coordinates.

## 19.4　Counting points: Hasse's theorem

How many points does the curve $y^2=f(x)$ have mod $p$? A rough thought: for each $x$, $f(x)$ is a square with probability about one half, and if so it gives two values of $y$. So there are about $p$ points, or about $p+1$ with $\mathcal O$.

**Hasse's theorem (1933)**　$\#E(\mathbb F_p)=p+1-a_p$, where $|a_p|\le2\sqrt p$.

In the example above $p+1=18$ and there are 19 points, so $a_p=-1$, and indeed $|{-1}|\le2\sqrt{17}\approx8.2$.

## 19.5　This is a Riemann Hypothesis

::: {.box .grh}
**Where this meets GRH**　By analogy with $\zeta(s)=\prod_p(1-p^{-s})^{-1}$, one can define a zeta function for a curve $E$ over $\mathbb F_p$ (by counting its points over $\mathbb F_p,\mathbb F_{p^2},\dots$). It turns out to be a very simple rational function:
$$Z_E(T)=\frac{1-a_pT+pT^2}{(1-T)(1-pT)},\qquad T=p^{-s}.$$
The two roots $\alpha,\beta$ of the numerator satisfy $\alpha\beta=p$ and $\alpha+\beta=a_p$. **Hasse's theorem $|a_p|\le2\sqrt p$ is equivalent to $|\alpha|=|\beta|=\sqrt p$, i.e. the zeros of $Z_E$ all lie on $\operatorname{Re}s=\tfrac12$.**

This is "the Riemann Hypothesis for curves over finite fields". Weil (1948) extended it to all curves and Deligne (1974) to all algebraic varieties. This line and the GRH proved by Alpöge–Claude (for $L$-functions over number fields) are different members of the same family: the finite-field versions were finished decades ago, and the number-field version is the real hard problem.

Putting together the $a_p$ for all primes gives the $L$-function of the elliptic curve, $L(E,s)=\prod_p(1-a_pp^{-s}+p^{1-2s})^{-1}$ (at good primes), which has its own "GRH" and the BSD conjecture (one of the Millennium Problems).
:::

For cryptography, Hasse's theorem guarantees that a 256-bit $p$ gives about $2^{256}$ points, so the group is large enough.

## Exercises

19.1　On $y^2=x^3+17$, compute $2P$ for $P=(-2,3)$.

19.2　On $E:y^2=x^3+2x+2\pmod{17}$, check that $(5,1)$ and $(6,3)$ are both on the curve, compute $(5,1)+(6,3)$ with the secant formula, and compare with $3G$ in the table.

19.3　Why are $kG$ and $(19-k)G$ mirror images in the $x$-axis?

19.4　For $p=17$, what range of point counts does Hasse's theorem allow?
