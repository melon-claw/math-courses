# 第 9 章　LWE：带噪声的线性方程

## 9.1　从解方程说起

模 $q$ 的线性方程组 $A\mathbf s=\mathbf b$，用高斯消元几步就解完了。2005 年 Oded Regev 提出：**只要给每个方程加一点小噪声，问题就变得极难**。

**LWE 问题（Learning With Errors）**　秘密向量 $\mathbf s\in\mathbb Z_q^n$。给你许多对 $(\mathbf a_i,b_i)$，其中 $\mathbf a_i$ 均匀随机，
$$b_i=\langle\mathbf a_i,\mathbf s\rangle+e_i\pmod q,$$
$e_i$ 是一个小整数（例如从 $\{-2,\dots,2\}$ 里按某种分布取）。

- **搜索 LWE**：求 $\mathbf s$。
- **判定 LWE**：分辨 $(\mathbf a_i,b_i)$ 是 LWE 样本还是完全随机的。

**小例子**　$q=17$，$n=4$，秘密 $\mathbf s=(2,-1,0,1)$，噪声 $e_i\in\{-1,0,1\}$：

| $\mathbf a_i$ | $b_i$ | （隐藏的 $e_i$） |
|---|---|---|
| $(10,4,12,1)$ | 16 | $-1$ |
| $(2,3,11,1)$ | 1 | $-1$ |
| $(16,6,1,2)$ | 12 | $+1$ |
| $(13,13,2,7)$ | 2 | $-1$ |
| $(2,13,1,3)$ | 11 | 0 |
| $(7,1,12,1)$ | 14 | 0 |

验证第一行：$10\cdot2+4\cdot(-1)+12\cdot0+1\cdot1=17\equiv0$，加噪声 $-1$ 得 $16$。

如果没有噪声，任取 4 个方程消元就得到 $\mathbf s$。有了噪声，消元会把噪声成倍放大，几步之后结果就是一堆垃圾。在 4 维里还能暴力枚举 $17^4$ 种可能；在 $n=768$、$q=3329$ 时，枚举的规模是 $3329^{768}$。

## 9.2　为什么 LWE 是格问题

把所有样本排成矩阵：$\mathbf b=A\mathbf s+\mathbf e\pmod q$。集合
$$L_q(A)=\{\mathbf y\in\mathbb Z^m:\ \mathbf y\equiv A\mathbf x\pmod q\ \text{对某个}\ \mathbf x\}$$
是一个格，而 $\mathbf b$ 是一个离格点 $A\mathbf s$ 只有 $|\mathbf e|$ 远的点。所以**搜索 LWE 就是这个格上的 BDD（有界距离解码）问题**，这是 CVP 的一种。

攻击者最常用的方法：

- **原始攻击**：把 $\mathbf b$ 拼进基（Kannan 嵌入），让短向量 $(\mathbf e,1)$ 成为格里的"异常短"向量，再用 BKZ 找它。
- **对偶攻击**：找对偶格里的短向量 $\mathbf v$（$\mathbf v^{\mathsf T}A\equiv0$），则 $\langle\mathbf v,\mathbf b\rangle=\langle\mathbf v,\mathbf e\rangle$ 是小数，而随机 $\mathbf b$ 给出的是均匀分布的数。这就分辨了判定 LWE。

Anthropic 论文 1 用的正是 Kannan 嵌入的思路，但不是用 BKZ 去找短向量，而是找"规范滤链"（第三册）。论文 3 证明了对偶攻击的逆命题：能分辨 LWE 的人，就能在对偶格里找到短向量。

## 9.3　Regev 加密

**密钥**　私钥 $\mathbf s$；公钥是 $m$ 个 LWE 样本 $(A,\mathbf b=A\mathbf s+\mathbf e)$。

**加密一个比特 $\mu\in\{0,1\}$**　随机选一个子集 $S$，令
$$\mathbf u=\sum_{i\in S}\mathbf a_i,\qquad v=\sum_{i\in S}b_i+\mu\cdot\lfloor q/2\rfloor.$$

**解密**　算 $v-\langle\mathbf u,\mathbf s\rangle=\sum_{i\in S}e_i+\mu\lfloor q/2\rfloor$。噪声之和很小，所以结果靠近 0 就是 $\mu=0$，靠近 $q/2$ 就是 $\mu=1$。

**例**　用上面的公钥，$S=\{1,2,4\}$（第 1、2、4 行），$\lfloor17/2\rfloor=8$：
$\mathbf u=(8,3,8,9)$，$\sum b_i=19\equiv2$。

- $\mu=0$：$v=2$，解密 $2-\langle\mathbf u,\mathbf s\rangle\equiv14\equiv-3$。离 0 近，得 0。
- $\mu=1$：$v=10$，解密得 $5$。离 8 近，得 1。

这里噪声之和是 $-3$，在安全范围（$<q/4\approx4.25$）内。若噪声累加超过 $q/4$，就会**解密失败**。所以参数设计永远在走钢丝：噪声大一点更安全，但太大就解不开。

::: {.box .try}
**动手做**　网页第 9 节：调噪声大小，看解密值在"钟面"上散开的范围；噪声越过 $q/4$ 时开始出错。
:::

**为什么安全**　若判定 LWE 难，公钥 $(A,\mathbf b)$ 看起来和随机一样，于是密文 $(\mathbf u,v)$ 也看起来随机（这一步用到一个叫"剩余哈希引理"的概率工具），$\mu$ 被完全隐藏。

## 9.4　最坏情况到平均情况

RSA 的安全性是一个信念："随机挑的 $n=pq$ 不好分解"。LWE 有更强的保证：

**Regev 定理（2005）**　若存在一个算法，能对**随机**的 LWE 实例（参数 $n,q$，噪声率 $\alpha$）求解，则存在**量子**算法，能对**任意** $n$ 维格把 GapSVP 和 SIVP 近似到 $\tilde O(n/\alpha)$ 倍。

换句话说：要破解随机的 LWE，你就得能解**所有**格（包括最难的那些）上的近似最短向量问题。2009 年 Peikert 给出了经典版本（要求 $q$ 很大）。Anthropic 的论文 2、3、4 都是在加强这类归约：论文 4 给出了一个经典的、因子为 $\tilde O(n)$ 的公钥加密安全性证明，比已发表的更紧。

注意这些归约是**理论保障**，具体参数的安全性仍然靠攻击估计（BKZ 块大小）来定。

## 9.5　SIS：LWE 的孪生问题

**SIS（短整数解）**　给随机矩阵 $A\in\mathbb Z_q^{n\times m}$，找非零短向量 $\mathbf z$ 使 $A\mathbf z\equiv\mathbf0\pmod q$。

它是对偶格上的 SVP。Ajtai（1996）证明了 SIS 也有最坏情况到平均情况的归约，而且是经典的。签名方案（ML-DSA）的不可伪造性依赖 SIS 的模版本。

## 练习

9.1　用 9.1 节的公钥，取 $S=\{3,5,6\}$，加密 $\mu=1$，再用私钥解密。

9.2　Regev 加密中，若每个 $e_i\in\{-1,0,1\}$，$|S|=k$，噪声之和最大是多少？$q=17$ 时 $k$ 最多能取多少，才能保证永不解密失败？

9.3　如果没有噪声（$\mathbf e=\mathbf0$），说明攻击者怎样从公钥恢复 $\mathbf s$。
