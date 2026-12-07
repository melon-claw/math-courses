# 第 16 章　类态与隐子群：量子部分

## 16.1　长度为 1 的向量就是反射

设 $J$ 是整格，$J^\sharp$ 是它的对偶（第 7 章：$J\subseteq J^\sharp$）。若 $\mathbf u\in J$ 长度为 1，考虑关于 $\mathbf u$ 的反射
$$h(\mathbf y)=\mathbf y-2\langle\mathbf y,\mathbf u\rangle\mathbf u.$$
它把 $J$ 映到自己（$\langle\mathbf y,\mathbf u\rangle$ 是整数），而且对 $\mathbf y\in J^\sharp$，$h(\mathbf y)-\mathbf y=-2\langle\mathbf y,\mathbf u\rangle\mathbf u\in2J$。即
$$(h-1)J^\sharp\subseteq2J.$$
满足这个条件的等距变换组成一个**初等阿贝尔 2-群**（每个元素平方为 1，彼此可交换）。找到这些反射，就找到了 $J$ 中所有长度为 1 的向量。

## 16.2　Minkowski 引理：Gram 矩阵加上"模 $2^\kappa$ 的类"就能认出一组基

**Minkowski 引理（1887）**　若格 $L$ 的等距变换 $h$ 满足 $(h-1)L\subseteq4L$，则 $h=1$。

（这是"整数不能太小"的又一个化身：有限阶的整数矩阵若模 4 同余于单位矩阵，就只能是单位矩阵。）

推论：两组基若 Gram 矩阵相同，就相差一个等距；若它们模 $2^\kappa J$（$\kappa\ge2$）也同余，这个等距就是 1。所以 **"Gram 矩阵 + 模 $2^\kappa J$ 的类" 唯一决定一组基**。

## 16.3　类态

对 $J^\sharp$ 的所有基 $B$ 做叠加：
$$\Theta=\sum_B f(\mathrm{Gram}(B))\,\big|\,B\bmod2^\kappa J,\ \mathrm{Gram}(B)\big\rangle,$$
其中 $f$ 是一个权重（实际用离散高斯）。这叫**类态**（class state）。

**关键性质**　$J^\sharp/2^\kappa J$ 的一个自同构 $g$ 作用在 $\Theta$ 上：

- 若 $g$ 来自 $J$ 的等距，$\Theta$ 不变（换一组同样 Gram 矩阵的基，叠加不变）；
- 否则 $g\Theta$ 与 $\Theta$ **正交**（由 Minkowski 引理，基被 Gram 矩阵和类唯一决定，$g$ 把每一项映到一个不同的项）。

所以 $\Theta$ "藏着"等距群。这是第 6 章**隐子群问题**的态版本。整个等距群可能非常复杂（例如含对称群 $S_r$，没有已知的高效 HSP 算法），论文只在一个精心选择的 **2-群** 里找：
$$\Gamma=\{1+2X:\ XJ^\sharp\subseteq J\},\qquad\Gamma=\Gamma_0\supset\Gamma_1\supset\cdots\supset\Gamma_{\kappa-1}=\{1\},\quad\Gamma_i/\Gamma_{i+1}\cong\mathbb F_2^{r^2}.$$
隐子群 $H=\Gamma\cap(\text{等距})$，正是 16.1 节那些 $(h-1)J^\sharp\subseteq2J$ 的等距（加上它们诱导的元素）。

## 16.4　一层一层挖：Simon 算法 + Kuperberg 式组合

- 最底层：$\Gamma/\Gamma_1\cong\mathbb F_2^{r^2}$ 是阿贝尔群。藏着子群的态可以用 **Simon 算法**（第一册 6.5 节阿贝尔 HSP 的 $\mathbb F_2$ 版本）读出 $H\Gamma_1/\Gamma_1$。
- 往上一层：用 Imran–Ivanyos 的**子群态转换**，从 $r^2+1$ 个"藏着 $H\Gamma_{i+1}$"的态，通过 $\mathbb F_2$ 上的线性代数，合成一个"藏着 $H\Gamma_i$"的态。论文说这是 **Kuperberg 筛**里"把两个态组合成一个更好的态"的类比。
- 每上一层，所需的拷贝数乘以 $r^2+1$ 左右；共 $\kappa\approx\log(\cdots)$ 层，所以总拷贝数是 $2^{O(\log^2(rR))}$。

**拟多项式就是从这里来的**：$(\text{多项式})^{\log}=2^{O(\log^2)}$。

## 16.5　解码 = 找长度为 1 的向量

这是论文最漂亮的一步。设 $\Lambda$ 是整格，目标 $\mathbf t\in\Lambda^\sharp$，假设陪集 $\mathbf t+\Lambda$ 里有一个短向量 $\mathbf z$，$\|\mathbf z\|<1$（也就是说 $\mathbf t$ 离某个格点很近）。

1. $\langle\mathbf z,\mathbf z\rangle\equiv\langle\mathbf t,\mathbf t\rangle\pmod1$，所以 $\vartheta=1-\langle\mathbf z,\mathbf z\rangle\in(0,1]$ 由 $\mathbf t$ 决定，不需要知道 $\mathbf z$。
2. 添一个与 $\Lambda$ 正交的新方向 $\mathbf e_0$，令 $\langle\mathbf e_0,\mathbf e_0\rangle=\vartheta$。
3. 新格 $J=\Lambda\oplus\mathbb Z(\mathbf t+\mathbf e_0)$ 是**整格**，而 $\mathbf z+\mathbf e_0\in J$ 的长度恰好是 1！

于是"找离 $\mathbf t$ 最近的格点"变成"在整格 $J$ 里找长度为 1 的向量"，再由 16.1–16.4 节变成隐子群问题。

**一维小例子**　$\Lambda=2\mathbb Z$（Gram 矩阵 $(4)$），$\Lambda^\sharp=\tfrac12\mathbb Z$。取 $\mathbf t=\tfrac12$，陪集里 $\mathbf z=\tfrac12$ 满足 $|\mathbf z|<1$。$\vartheta=1-\tfrac14=\tfrac34$。新格 $J$ 的基 $\{2,\ \mathbf t+\mathbf e_0\}$ 的 Gram 矩阵是
$$\begin{pmatrix}4&1\\1&\tfrac14+\tfrac34\end{pmatrix}=\begin{pmatrix}4&1\\1&1\end{pmatrix},$$
全是整数，而第二个基向量长度为 1。

## 16.6　从解码到离散高斯：Regev 的量子步

有了解码器，论文套用 Regev 2005 年的**量子步**（第二册 9.4 节那个归约的核心）：

- 在格 $\Lambda$ 上放一个宽度为 $s$ 的高斯叠加，加上随机偏移；用解码器"擦掉"格点，只留下偏移；做量子傅里叶变换；测量得到**对偶格 $\Lambda^\sharp$ 上宽度约 $1/s$ 的离散高斯样本**。
- 这些样本给出更短的对偶向量，于是可以对更小的尺度解码；反复迭代，每次长度缩小 $\sqrt2$。

**这里藏着黎曼的 theta 函数。**　离散高斯的总质量 $\rho_s(L)=\sum_{\mathbf y\in L}e^{-\pi\|\mathbf y\|^2/s^2}$ 是一个 theta 级数。Poisson 求和公式给出
$$\rho_s(L)=\frac{s^n}{\det L}\,\rho_{1/s}(L^*),$$
"原格上的宽高斯 = 对偶格上的窄高斯"。$L=\mathbb Z$ 时，这正是 $\theta(1/t)=\sqrt t\,\theta(t)$，黎曼 1859 年用它证明 $\zeta(s)$ 的函数方程（《黎曼零点黑板课》第 4 步"函数方程"）。量子步中的傅里叶变换之所以把格变成对偶格，就是这条公式。

## 练习

16.1　在 $J=\mathbb Z^2$ 中，长度为 1 的向量有哪些？对应的反射是什么矩阵？验证 $(h-1)\mathbb Z^2\subseteq2\mathbb Z^2$。

16.2　用 16.5 节的方法，对 $\Lambda=3\mathbb Z$、$\mathbf t=\tfrac13$ 构造整格 $J$，写出 Gram 矩阵。

16.3　为什么类态的构造需要 Minkowski 引理？如果两组不同的基可能有相同的 Gram 矩阵和相同的模 $2^\kappa$ 类，会出什么问题？
