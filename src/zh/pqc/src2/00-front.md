::: {.titlepage}
# 从高中数学到后量子密码 {.unnumbered .booktitle}

[第二册　格、LWE 与 NIST 后量子标准]{.subtitle}

[2026 年 12 月]{.byline}
:::

# 本册导读 {.unnumbered}

第一册结束时我们知道：RSA、DH 和椭圆曲线都会被 Shor 算法打破，因为它们的难题都是**阿贝尔群里的隐藏周期**。NIST 在 2024 年 8 月发布了三个后量子标准，其中两个建立在**格**上：

| 标准 | 原名 | 用途 | 难题 |
|---|---|---|---|
| FIPS 203 ML-KEM | Kyber | 密钥封装（取代 ECDH/RSA 密钥交换） | Module-LWE |
| FIPS 204 ML-DSA | Dilithium | 数字签名 | Module-LWE + Module-SIS |
| FIPS 205 SLH-DSA | SPHINCS+ | 数字签名（保险） | 只依赖哈希函数 |

本册从高中的平面向量出发，一路走到这三个标准的完整流程：

- 第 7 章　格、基与 Gram 矩阵：格是什么，为什么同一个格有好基和坏基，体积（余体积）怎样用 Gram 行列式算。
- 第 8 章　格上的难题：最短向量、最近向量，Minkowski 定理，二维的高斯约化和高维的 LLL。
- 第 9 章　LWE：带噪声的线性方程，Regev 加密，以及"最坏情况难 ⇒ 平均情况难"。
- 第 10 章　多项式环与 NTT：$\mathbb Z_q[x]/(x^{256}+1)$，为什么要加结构，数论变换怎样让乘法变快。
- 第 11 章　ML-KEM 全流程。
- 第 12 章　签名：ML-DSA 的"带中止的 Fiat–Shamir"，以及 SLH-DSA 的哈希树。
- 第 13 章　小结：Anthropic 论文 1 碰到了哪一块。

::: {.box .grh}
**与 GRH 的交点**　第 7 章和第 8 章的大部分内容（格、基、Gram 矩阵、行列式与体积、Hadamard 不等式），在《GRH 证明逐章导读》第四章"Gram 行列式、余体积与指标"里也出现过。那里是用 Gram 行列式**夹逼**一个数论量；这里是在格里**找短向量**。工具相同，目的不同。
:::
