# 第 5 章　量子比特：最小入门

这一章只讲 Shor 算法需要的那一点量子力学，全部用高中的复数和向量。

先纠正一个流行的误解："量子计算机同时尝试所有答案，所以快。"这不对。如果只是同时尝试，最后测量时你只能随机看到其中一个，和瞎猜没区别。量子计算机真正的武器是**干涉**：让错误答案的"振幅"互相抵消，正确答案的振幅互相加强。

## 5.1　复数复习

复数 $z=a+bi$ 可以看成平面上的点，也可以写成 $z=re^{i\theta}=r(\cos\theta+i\sin\theta)$。$|z|=r$ 是长度，$\theta$ 是角度（相位）。乘法：长度相乘、角度相加。

单位根 $\omega=e^{2\pi i/N}$ 的幂 $1,\omega,\omega^2,\dots,\omega^{N-1}$ 是单位圆上等分的 $N$ 个点。它们的和是 0（对称地抵消）。这个"抵消"就是干涉的数学本质。

## 5.2　一个量子比特

经典比特是 0 或 1。一个**量子比特**的状态是一个二维复向量
$$|\psi\rangle=\alpha|0\rangle+\beta|1\rangle=\begin{pmatrix}\alpha\\\beta\end{pmatrix},\qquad|\alpha|^2+|\beta|^2=1.$$
$\alpha,\beta$ 叫**振幅**。

**测量规则**　测量 $|\psi\rangle$，以概率 $|\alpha|^2$ 得到 0，以概率 $|\beta|^2$ 得到 1。测量之后状态就变成你看到的那个，原来的振幅丢失了。

**量子门**是保持长度的线性变换（酉矩阵）。最重要的是 **Hadamard 门**：
$$H=\frac1{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix},\qquad H|0\rangle=\frac{|0\rangle+|1\rangle}{\sqrt2},\quad H|1\rangle=\frac{|0\rangle-|1\rangle}{\sqrt2}.$$

**干涉的第一个例子**　对 $|0\rangle$ 做两次 $H$：
$$HH|0\rangle=H\frac{|0\rangle+|1\rangle}{\sqrt2}=\frac12\big[(|0\rangle+|1\rangle)+(|0\rangle-|1\rangle)\big]=|0\rangle.$$
中间状态测量的话，0 和 1 各一半；但不测量再做一次 $H$，$|1\rangle$ 的两条路径振幅 $+\tfrac12$ 和 $-\tfrac12$ 抵消了，结果一定是 0。概率不会抵消，振幅会。

::: {.box .try}
**动手做**　网页第 5 节：在一条线上放 $H$ 门和相位门，观察每一步的振幅箭头和测量概率。连放两个 $H$ 看干涉。
:::

## 5.3　多个量子比特

$n$ 个量子比特的状态是 $2^n$ 维复向量：
$$|\psi\rangle=\sum_{x=0}^{2^n-1}\alpha_x|x\rangle,\qquad\sum_x|\alpha_x|^2=1,$$
其中 $|x\rangle$ 用 $x$ 的二进制表示标记。测量得到 $x$ 的概率是 $|\alpha_x|^2$。

对每个比特都做 $H$，就得到**均匀叠加**：
$$H^{\otimes n}|0\cdots0\rangle=\frac1{\sqrt{2^n}}\sum_{x=0}^{2^n-1}|x\rangle.$$

**计算一个函数**　对任意可以用经典电路算的函数 $f$，都可以造一个量子线路 $U_f:|x\rangle|0\rangle\mapsto|x\rangle|f(x)\rangle$。作用在均匀叠加上：
$$\frac1{\sqrt Q}\sum_x|x\rangle|0\rangle\ \longmapsto\ \frac1{\sqrt Q}\sum_x|x\rangle|f(x)\rangle.$$
一次运算"算了所有 $f(x)$"。但前面说过，直接测量只能随机看到一对 $(x,f(x))$。要得到有用信息，必须利用这些值之间的**全局结构**，例如周期。

## 5.4　量子傅里叶变换

第 2 章 2.5 节的离散傅里叶变换，作用在量子振幅上，就是**量子傅里叶变换**（QFT）。取 $Q=2^n$，$\omega=e^{2\pi i/Q}$：
$$\mathrm{QFT}:\ |x\rangle\longmapsto\frac1{\sqrt Q}\sum_{k=0}^{Q-1}\omega^{kx}|k\rangle.$$
它把以"位置"为基的振幅，换成以"频率"为基的振幅。第 2 章的正交性保证它是酉的（保持长度）。

**惊人之处**　经典的快速傅里叶变换（FFT）对 $Q$ 个数需要约 $Q\log Q=n2^n$ 步。QFT 只要约 $n^2$ 个量子门，因为它作用在 $2^n$ 个振幅上，但只需对 $n$ 个比特操作。代价是：你不能读出所有 $2^n$ 个结果，只能测量一次，按 $|\text{振幅}|^2$ 抽样一个频率 $k$。

**周期状态的 QFT**　设振幅只在 $x_0, x_0+r, x_0+2r,\dots$ 上非零（周期 $r$，且为简单起见 $r\mid Q$）：
$$|\phi\rangle=\sqrt{\tfrac rQ}\sum_{j=0}^{Q/r-1}|x_0+jr\rangle.$$
做 QFT 后，频率 $k$ 的振幅是
$$\frac{\sqrt r}{Q}\,\omega^{kx_0}\sum_{j}\omega^{kjr}.$$
这个等比数列的和，在 $kr/Q$ 是整数时等于 $Q/r$（所有项方向相同，叠加），否则等于 0（单位根绕一圈抵消）。所以测量**只会**得到 $k=0,\ Q/r,\ 2Q/r,\dots$，而且起点 $x_0$ 只影响相位、不影响概率。

**周期的信息从"位置"搬到了"频率"，而且不再依赖你不知道的起点**。这就是下一章 Shor 算法的引擎。

::: {.box .grh}
**与 GRH 的交点**　QFT 的基向量 $\sum_k\omega^{kx}|k\rangle$ 就是加法群 $\mathbb Z/Q\mathbb Z$ 的特征。在 GRH 的世界里，你用乘法群的特征 $\chi$ 拼成 $L(s,\chi)$；在量子世界里，你用加法群的特征做干涉。两边依靠的是同一条**特征正交性**。

（顺带一提：$L(s,\chi)$ 的函数方程里出现的 **Gauss 和** $\tau(\chi)=\sum_a\chi(a)e^{2\pi i a/q}$，恰好把乘法特征和加法特征连在一起，它就是乘法特征的"傅里叶系数"。）
:::

## 练习

5.1　计算 $H|1\rangle$ 再做一次 $H$ 的结果。

5.2　两个量子比特都做 $H$ 后，测得 $|11\rangle$ 的概率是多少？

5.3　$Q=8$，$r=2$，$x_0=1$。写出周期状态 $|\phi\rangle$，计算 QFT 之后每个 $k$ 的测量概率。

5.4　解释：为什么"把所有 $f(x)$ 都算出来然后测量"不能比经典计算机更快地找到使 $f(x)=0$ 的 $x$？
