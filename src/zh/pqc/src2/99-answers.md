# 练习答案 {.unnumbered}

**第 7 章**

7.1　$(1,0)=5(5,8)-8(3,5)=(25-24,\,40-40)$；$(0,1)=-3(5,8)+5(3,5)=(0,1)$。

7.2　$G=\begin{pmatrix}4&2\\2&10\end{pmatrix}$，$\det G=36$，$\det L=6$。$(3,3)=(1,3)+(2,0)$，变换矩阵 $\begin{pmatrix}1&1\\0&1\end{pmatrix}$ 行列式为 1，所以是同一个格的基。

7.3　$B=\begin{pmatrix}2&1\\0&3\end{pmatrix}$，$B^{-\mathsf T}=\frac16\begin{pmatrix}3&0\\-1&2\end{pmatrix}$，对偶基 $(\tfrac12,-\tfrac16)$，$(0,\tfrac13)$，行列式 $\tfrac16$。

7.4　两格点之差仍是格点，其长度平方是正整数，故至少为 1。

**第 8 章**

8.1　好基：$\mathbf t$ 的系数 $(2.4,3.6)$ 舍入为 $(2,4)$，距离 $\approx0.57$，正确。坏基：系数 $(1.2,-1.2)$ 舍入为 $(1,-1)$，得到 $(5,8)-(3,5)=(2,3)$，距离 $\approx0.72$，不是最近点。

8.2　$\det L=11$，Minkowski 界 $\sqrt2\cdot\sqrt{11}\approx4.69$。高斯约化：$|(1,3)|^2=10<17$，令 $\mathbf b_1=(1,3)$，$\mu=\operatorname{round}(7/10)=1$，$\mathbf b_2=(4,1)-(1,3)=(3,-2)$，$|\mathbf b_2|^2=13>10$，停止。$\lambda_1=\sqrt{10}\approx3.16$。

8.3　证明里要用 $\tfrac12\mathbf s_2-\tfrac12\mathbf s_1\in S$，这需要 $-\mathbf s_1\in S$（对称）和凸性。反例：$L=\mathbb Z^2$，$S=(0.1,\,0.9)\times(-100,\,100)$，它是凸集，面积 $160>4$，但横坐标不可能是整数，所以不含任何格点。

**第 9 章**

9.1　$S=\{3,5,6\}$：$\mathbf u=(8,3,14,6)$，$v=(12+11+14+8)\bmod17=11$。解密 $11-\langle\mathbf u,\mathbf s\rangle\equiv9$，离 8 近，得 1（噪声和为 $1+0+0=1$）。

9.2　最大 $|S|=k$。需要 $k<q/4=4.25$，所以 $k\le4$。

9.3　任取 $n$ 个线性无关的方程，用模 $q$ 的高斯消元直接解出 $\mathbf s$。

**第 10 章**

10.1　$x+2x^2+3x^3+4x^4=-4+x+2x^2+3x^3\equiv13+x+2x^2+3x^3$。系数循环右移一格，溢出的那个变号。

10.2　$2^4=16\equiv-1$，$2^8\equiv1$，且 $2^k\not\equiv1$（$k<8$）。

10.3　$3\times3=9$ 个环元素；展开后是 $768\times768$ 的整数矩阵。

10.4　这样 $\mathbb Z_q$ 中有 256 次单位根，$x^{256}+1$ 能分解成 128 个二次因式，NTT 才能把乘法加速到 $O(n\log n)$。

**第 11 章**

11.1　种子 32 字节，远小于矩阵。直接存需 $9\times256\times12/8=3456$ 字节。

11.2　$3\times256\times12/8=1152$，加 32 得 1184。

11.3　$(\mathbf A\mathbf s)^{\mathsf T}\mathbf r=\mathbf s^{\mathsf T}\mathbf A^{\mathsf T}\mathbf r$ 需要把每个环元素的乘积交换次序，环可交换才成立。

11.4　攻击者构造"边缘"密文，观察解封是否失败（例如服务器是否报错或连接是否中断），每次得到私钥的一点信息，多次后恢复私钥。

**第 12 章**

12.1　公钥 $2\times256\times32=16384$ 字节，签名 $256\times32=8192$ 字节。

12.2　10 个。

12.3　两条消息的哈希在某些位上不同，两次签名合起来公开了这些位上的 $x_{i,0}$ 和 $x_{i,1}$，攻击者可以拼出第三条消息的签名。

12.4　签名的价值在于"现在"可验证；将来伪造一个旧签名通常无用。但寿命很长、无法更新的东西（固件、硬件信任根、长期证书）必须现在就用抗量子签名，否则量子计算机出现时它们无法被替换。

# 参考资料 {.unnumbered}

- NIST FIPS 203（ML-KEM）、FIPS 204（ML-DSA）、FIPS 205（SLH-DSA），2024 年 8 月
- O. Regev, *On lattices, learning with errors, random linear codes, and cryptography* (2005)
- C. Peikert, *A decade of lattice cryptography* (2016)
- V. Lyubashevsky, *Fiat–Shamir with aborts* (2009)
- Anthropic, 四篇格论文与 Lean 形式化：github.com/anthropics/formal-math/tree/main/lattices（论文 1 第 9.6、12.5 节）
- 本系列：《后量子密码黑板课》网页；《GRH 证明逐章导读》第四章
