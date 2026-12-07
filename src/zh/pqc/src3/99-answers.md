# 练习答案 {.unnumbered}

**第 15 章**

15.1　点 $(0,0)$、$(1,0)$（来自 $\mathbb Z(1,0)$）、$(2,-\ln3)$。上凸包 $(0,0)\to(1,0)\to(2,-\ln3)$，斜率 $0>-\ln3$。滤链 $0\subset\mathbb Z(1,0)\subset X$。

15.2　$\det X=\sqrt{\det G}$，$G$ 是正定整数矩阵，$\det G$ 是正整数，故 $\det X\ge1$，$\deg X=-\ln\det X\le0$。

15.3　模格上乘以 $x$ 是等距，所以若 $\mathbf v$ 短，则 $x\mathbf v,x^2\mathbf v,\dots,x^{n-1}\mathbf v$ 一样短，且它们线性无关（$x^n+1$ 不可约）。它们张成的 $n$ 维子格由 Hadamard 不等式体积很小，斜率很大。

**第 16 章**

16.1　$\pm(1,0)$，$\pm(0,1)$。反射矩阵 $\begin{pmatrix}-1&0\\0&1\end{pmatrix}$ 和 $\begin{pmatrix}1&0\\0&-1\end{pmatrix}$。$h-1$ 分别是 $\begin{pmatrix}-2&0\\0&0\end{pmatrix}$ 等，像落在 $2\mathbb Z^2$ 里。

16.2　$\Lambda^\sharp=\tfrac13\mathbb Z$，$\mathbf z=\tfrac13$，$\vartheta=1-\tfrac19=\tfrac89$。基 $\{3,\mathbf t+\mathbf e_0\}$ 的 Gram 矩阵 $\begin{pmatrix}9&1\\1&1\end{pmatrix}$。

16.3　若不同的基有相同的标签，它们在叠加里会合并成同一个基态，类态就不再"知道"具体的基；自同构作用后也不一定正交，隐子群结构就失效了。Minkowski 引理保证标签（Gram 矩阵 + 模 $2^\kappa$ 的类）唯一决定基。

# 参考资料 {.unnumbered}

- Anthropic, *Galactic quasi-polynomial quantum algorithms for integral and module lattices*，以及论文 2–4 与 Lean 形式化：github.com/anthropics/formal-math/tree/main/lattices（重点：概述、第 1.2 节、第 9.6 节、第 12.5 节、引理 15.9）
- U. Stuhler (1976)；D. Grayson, *Reduction theory using semistability* (1984)
- G. Kuperberg (2005)；O. Regev (2005, 2009)
- Y. André, *On nef and semistable Hermitian lattices* (2011)
- Cryptography Incident Review Group 初步评估（2026-11-30）的报道
- 本系列：《GRH 证明逐章导读》第四、八章；《黎曼零点黑板课》第 4 步
