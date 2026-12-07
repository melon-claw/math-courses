# 第 11 章　ML-KEM：完整走一遍

ML-KEM（FIPS 203，原名 CRYSTALS-Kyber）是一个**密钥封装机制**（KEM）：Bob 用 Alice 的公钥"封装"一个随机的 32 字节共享密钥，Alice 用私钥"解封"。之后双方用这个密钥做对称加密。

## 11.1　参数

| 参数集 | $k$ | $\eta_1$ | $\eta_2$ | $(d_u,d_v)$ | 公钥 | 密文 | 安全等级 |
|---|---|---|---|---|---|---|---|
| ML-KEM-512 | 2 | 3 | 2 | (10, 4) | 800 字节 | 768 字节 | 1（≈AES-128） |
| ML-KEM-768 | 3 | 2 | 2 | (10, 4) | 1184 字节 | 1088 字节 | 3（≈AES-192） |
| ML-KEM-1024 | 4 | 2 | 2 | (11, 5) | 1568 字节 | 1568 字节 | 5（≈AES-256） |

所有参数集都用 $n=256$，$q=3329$。$\eta$ 是噪声的范围：系数从"中心二项分布"取，落在 $[-\eta,\eta]$ 里。对比：X25519 的公钥只有 32 字节。后量子的代价主要是**尺寸**，速度反而很快。

## 11.2　核心：K-PKE（一个 Module-LWE 版的 Regev 加密）

**生成密钥**

1. 由一个 32 字节的随机种子 $\rho$ 用哈希函数扩展出矩阵 $\mathbf A\in R_q^{k\times k}$（所以公钥里只放种子，不放整个矩阵）。
2. 取小的 $\mathbf s,\mathbf e\in R_q^k$（系数在 $[-\eta_1,\eta_1]$）。
3. 公钥 $\mathbf t=\mathbf A\mathbf s+\mathbf e$（连同 $\rho$）；私钥 $\mathbf s$。

**加密 32 字节消息 $m$**（256 个比特，正好是一个多项式的 256 个系数）

1. 取小的 $\mathbf r$，$\mathbf e_1$，$e_2$。
2. $\mathbf u=\mathbf A^{\mathsf T}\mathbf r+\mathbf e_1$。
3. $v=\mathbf t^{\mathsf T}\mathbf r+e_2+\lfloor q/2\rceil\cdot m$（每个比特 1 变成系数 $1665$）。
4. 压缩：$\mathbf u$ 的每个系数只保留 $d_u$ 位，$v$ 只保留 $d_v$ 位。

**解密**　$v-\mathbf s^{\mathsf T}\mathbf u$。展开：
$$v-\mathbf s^{\mathsf T}\mathbf u=\underbrace{\mathbf e^{\mathsf T}\mathbf r-\mathbf s^{\mathsf T}\mathbf e_1+e_2}_{\text{小}}+\lfloor q/2\rceil m.$$
（$\mathbf s^{\mathsf T}\mathbf A^{\mathsf T}\mathbf r$ 和 $\mathbf r^{\mathsf T}\mathbf A\mathbf s$ 相互抵消。）每个系数靠近 0 就是比特 0，靠近 $q/2$ 就是比特 1。

这正是第 9 章 Regev 加密的升级版：随机子集换成了小多项式向量 $\mathbf r$，一次加密 256 个比特。

**解密失败**　噪声项偶尔会越过 $q/4$。参数选得让失败概率小于 $2^{-138}$（ML-KEM-512）到 $2^{-174}$（ML-KEM-1024），实际上永远不会发生。

## 11.3　从"被动安全"到"主动安全"：FO 变换

K-PKE 只能抵抗偷听，不能抵抗主动篡改密文的攻击者（他可以故意制造边缘的密文，看解密是否失败，一点点套出私钥）。ML-KEM 用 **Fujisaki–Okamoto 变换**补上：

- **封装**：Bob 选随机 $m$，用哈希 $(K,r)=G(m\,\|\,H(\text{公钥}))$ 得到共享密钥 $K$ 和**确定性的**加密随机数 $r$，用 K-PKE 加密 $m$。
- **解封**：Alice 解密得到 $m'$，**重新加密一遍**，检查是否得到同一个密文。对得上，输出 $K$；对不上，输出一个由私钥里的秘密值和密文哈希得到的"假"密钥（隐式拒绝），不给攻击者任何反馈。

## 11.4　在互联网上

ML-KEM 已经大规模部署，通常和 X25519 **混合**使用（`X25519MLKEM768`）：共享密钥由两者共同决定，只要有一个没被攻破就安全。Chrome、Firefox、Cloudflare、Apple 的 iMessage 等都已启用。这就是联合声明里说的"迁移"：把 TLS 1.3 的密钥交换换成这种混合模式，再把证书和签名换成后量子算法。

::: {.box .try}
**动手做**　网页第 11 节：一个缩小版的 ML-KEM（$n=8$，$q=97$，$k=2$），一步步看 $\mathbf A$、$\mathbf s$、$\mathbf t$、$\mathbf u$、$v$，以及解密时噪声怎样被"四舍五入"掉。
:::

## 练习

11.1　为什么公钥里只放种子 $\rho$ 而不放整个矩阵 $\mathbf A$？ML-KEM-768 的 $\mathbf A$ 如果直接存，要多少字节？（每个系数 12 位。）

11.2　验证 ML-KEM-768 公钥 1184 字节：$\mathbf t$ 有 $3\times256$ 个系数，每个 12 位，加上 32 字节种子。

11.3　解释为什么 $\mathbf s^{\mathsf T}(\mathbf A^{\mathsf T}\mathbf r)=(\mathbf A\mathbf s)^{\mathsf T}\mathbf r$。环 $R_q$ 是交换的，这一点为什么重要？

11.4　如果解封时不做"重新加密并比较"，攻击者可以怎样利用解密失败？
