# 练习答案 {.unnumbered}

**第 19 章**

19.1　$\lambda=\frac{3\cdot4}{2\cdot3}=2$，$x_3=4+4=8$，$y_3=2(-2-8)-3=-23$。$2P=(8,-23)$，验证 $529=512+17$。

19.2　$1\equiv125+10+2=137\equiv1$；$9\equiv216+12+2=230\equiv9$。$\lambda=\frac{3-1}{6-5}=2$，$x_3=4-11\equiv10$，$y_3=2(5-10)-1=-11\equiv6$。得 $(10,6)=3G$。

19.3　$(19-k)G=-kG$，而 $-P$ 是 $P$ 关于 $x$ 轴的翻折。

19.4　$18\pm2\sqrt{17}$，即 10 到 26 个点。

**第 20 章**

20.1　$35\equiv16\pmod{19}$，共享点 $16G=(10,11)$。

20.2　$s_1-s_2=k^{-1}(h_1-h_2)$，所以 $k=(h_1-h_2)(s_1-s_2)^{-1}$，$d=(s_1k-h_1)r^{-1}\pmod n$。

20.3　指标演算把群元素分解成"小"元素（小素数）的乘积再解线性方程组；椭圆曲线的点没有"小"和"分解"的自然概念，没有这样的因子基。

**第 21 章**

21.1　$Q=(7,6)$ 不在小步表；$Q-5G=4G=(3,1)$ 在表中，$j=4$，$k=5+4=9$。

21.2　约 $2^{128}$ 个点，约 $2^{134}\approx2\times10^{40}$ 字节。远少于原子数，但远超人类所有存储（约 $10^{24}$ 字节量级）。

21.3　$\mathbb F_p^\times$ 的元素是整数，可以谈"小"和素因子分解，指标演算利用了这一结构，超出了"一般群"的模型。

**第 22 章**

22.1　$521/3\approx174$ 位。

22.2　$2^{171}+1000\cdot2^{85}\approx2^{171}$；ρ 需要 $1000\cdot2^{128}\approx2^{138}$。只有当预计算能以某种方式变得可行，或要攻破的密钥极多时，立方根方法才划算。

22.3　共享密钥由两部分共同决定，攻击者必须同时攻破两者。但签名证明的是身份；若证书用的是被削弱的曲线，攻击者可以伪造签名冒充网站，混合密钥交换挡不住这一点，所以证书和签名要单独迁移。

# 参考资料 {.unnumbered}

- Anthropic 与 OpenAI 联合声明（2026-12-05）：anthropic.com/news/joint-statement-cryptography
- The Register，2026-12-04：Google、Mozilla 因神秘算法弱点踢出 P-256
- postquantum.com，*Is P-256 broken?*（汇总，区分事实与推测）
- D. Bernstein, T. Lange, *Computing small discrete logarithms faster* (2012) 与 *Non-uniform cracks in the concrete* (2012)
- J. Silverman, *The Arithmetic of Elliptic Curves*；N. Koblitz, *A Course in Number Theory and Cryptography*
- V. Shoup, *Lower bounds for discrete logarithms and related problems* (1997)
