# 第 7 章　格、基与 Gram 矩阵

## 7.1　从平面向量开始

高中学过：平面上两个不共线的向量 $\mathbf b_1,\mathbf b_2$ 可以表示平面上的任何向量 $x_1\mathbf b_1+x_2\mathbf b_2$（$x_1,x_2$ 是实数）。如果只允许**整数**系数呢？

**定义**　设 $\mathbf b_1,\dots,\mathbf b_n$ 是 $\mathbb R^m$ 中线性无关的向量，它们的所有整系数组合
$$L=\{x_1\mathbf b_1+\cdots+x_n\mathbf b_n:\ x_i\in\mathbb Z\}$$
叫做一个**格**（lattice），$\mathbf b_1,\dots,\mathbf b_n$ 叫它的一组**基**，$n$ 叫它的**秩**（维数）。

最简单的例子是 $\mathbb Z^2$：平面上所有整点，基是 $(1,0)$ 和 $(0,1)$。格就是一个无限延伸、处处一样的"点阵"，像晶体里的原子、果园里的树。

把基向量排成矩阵的列 $B=[\mathbf b_1\ \cdots\ \mathbf b_n]$，格就是 $L=B\mathbb Z^n$。

## 7.2　同一个格，许多组基

$\mathbb Z^2$ 的基也可以是 $(1,0)$ 和 $(1,1)$，因为 $(0,1)=(1,1)-(1,0)$。甚至可以是 $(5,8)$ 和 $(3,5)$：

$$\begin{pmatrix}5&3\\8&5\end{pmatrix},\qquad \det=25-24=1.$$

**定理**　$B$ 和 $B'$ 生成同一个格，当且仅当 $B'=BU$，其中 $U$ 是整数矩阵且 $\det U=\pm1$（叫**幺模矩阵**）。

理由：$U$ 的逆 $U^{-1}=\frac{1}{\det U}\operatorname{adj}U$ 也必须是整数矩阵，这要求 $\det U=\pm1$。

**好基与坏基**　$(1,0),(0,1)$ 短而互相垂直，是"好基"；$(5,8),(3,5)$ 长而几乎平行，是"坏基"。在二维里一眼就能看出它们生成同一个格；在 500 维里，**拿到一组坏基，几乎不可能找回好基**。这就是格密码的陷门：私钥是好基（或等价的短向量），公钥是坏基。

::: {.box .try}
**动手做**　网页第 7 节：拖动两个基向量，看它们生成的点阵；点"打乱"把好基换成同一个格的坏基。
:::

## 7.3　体积：基本平行体和行列式

基向量张成的平行四边形（高维叫平行体）$\{\sum t_i\mathbf b_i: 0\le t_i<1\}$ 叫**基本区域**。平移它到每个格点，恰好铺满整个空间，不重叠。

所以基本区域的体积与选哪组基无关，它是格本身的属性，记作 $\det L$，叫格的**行列式**或**余体积**（covolume）。它表示"每个格点占多少空间"：$\det L$ 越小，格越密。

- 当 $B$ 是方阵时，$\det L=|\det B|$。
- 一般地（$B$ 是 $m\times n$，$m>n$），用 **Gram 矩阵** $G=B^{\mathsf T}B$，其中 $G_{ij}=\langle\mathbf b_i,\mathbf b_j\rangle$：
$$\det L=\sqrt{\det G}.$$

**为什么**　二维时 $\det G=|\mathbf b_1|^2|\mathbf b_2|^2-\langle\mathbf b_1,\mathbf b_2\rangle^2=|\mathbf b_1|^2|\mathbf b_2|^2\sin^2\theta$，正是平行四边形面积的平方。

**Gram 矩阵记住了格的全部"形状"**：长度和夹角。旋转整个格不改变 $G$。Anthropic 论文 1 里，格都是"通过一组基的 Gram 矩阵给出的"，不需要坐标。

**Hadamard 不等式**　$\det L\le|\mathbf b_1|\cdot|\mathbf b_2|\cdots|\mathbf b_n|$，等号当且仅当基两两垂直。所以"基向量都短"$\Rightarrow$"体积小"。

::: {.box .grh}
**与 GRH 的交点**　GRH 证明（Lean 文件 `TwistedLattice`）的上界一侧正是这条 Hadamard 不等式：定理 A 给出一组**短**的整形式，于是它们张成的格的 Gram 行列式**小**（`covolumeLe_of_normSqAt_le`）。下界一侧（定理 C）证明同一个行列式又不能太小。两边相夹，得出主不等式。

在这里我们会反过来用：已知行列式，问格里**最短的向量有多短**（第 8 章 Minkowski 定理）。
:::

## 7.4　子格、商与"每单位维数的体积"

格 $L$ 中的一部分向量也可以张成一个秩更小的格 $W$（**子格**）。如果 $W$ 恰好是 $L$ 与某个子空间的交，就叫**本原子格**。

比较不同秩的子格谁"更密"，需要把体积按维数平均：
$$\mathrm{nd}(W)=(\det W)^{1/\operatorname{rank}W}.$$
这叫**归一化行列式**。例如 $\mathbb Z^2$ 里，由 $(1,0)$ 张成的一维子格 $\mathrm{nd}=1$，整个格 $\mathrm{nd}=1$；而由 $(1,1)$ 张成的子格 $\mathrm{nd}=\sqrt2$，更稀疏。

这个量在第三册里是主角：Anthropic 论文 1 的"规范滤链"就是按 $\mathrm{nd}$ 从最密的子格开始，一层层剥开格。它的对数 $-\ln\mathrm{nd}$ 叫**斜率**，这个名字来自代数几何里的向量丛。

## 7.5　对偶格与整格

**对偶格**　$L^*=\{\mathbf y\in\operatorname{span}L:\ \langle\mathbf y,\mathbf x\rangle\in\mathbb Z\ \text{对所有}\ \mathbf x\in L\}$。若 $L=B\mathbb Z^n$（方阵），则 $L^*=B^{-\mathsf T}\mathbb Z^n$，且 $\det L^*=1/\det L$。

例：$L=2\mathbb Z\times\mathbb Z$（横向稀、纵向密），则 $L^*=\tfrac12\mathbb Z\times\mathbb Z$（横向密）。**原格稀疏的方向，对偶格就密集**。LWE 的"对偶攻击"和论文 3 的"对偶攻击的逆命题"都基于这个对应。

**整格**　若 Gram 矩阵全是整数，即所有内积 $\langle\mathbf x,\mathbf y\rangle\in\mathbb Z$，就叫整格。此时 $L\subseteq L^*$，而且每个非零向量 $|\mathbf x|^2$ 是正整数，所以 $|\mathbf x|\ge1$。

> 整格里"不存在比 1 更短的非零向量"，这个看似平凡的事实，在论文 1 里给出"绝对"的解码半径 $\tfrac12$ 和 1；在 GRH 证明里，它的高级版本就是定理 C"整的形式必然长"。

## 练习

7.1　验证 $(5,8),(3,5)$ 生成 $\mathbb Z^2$：把 $(1,0)$ 和 $(0,1)$ 写成它们的整系数组合。

7.2　格 $L$ 的基是 $(2,0)$ 和 $(1,3)$。求 Gram 矩阵和 $\det L$。$(2,0),(3,3)$ 是不是同一个格的基？

7.3　求练习 7.2 中格的对偶格的一组基，并验证 $\det L^*=1/\det L$。

7.4　$E_8$ 和 $\mathbb Z^n$ 都是整格。说明为什么整格中任意两个格点之间的距离至少是 1。
