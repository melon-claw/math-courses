# 练习答案 {.unnumbered}

**第 1 章**

1.1　$2^{10}=1024\equiv1\pmod{11}$，所以 $2^{100}\equiv1$。

1.2　$40=5\cdot7+5$，$7=1\cdot5+2$，$5=2\cdot2+1$。倒推：$1=5-2\cdot2=5-2(7-5)=3\cdot5-2\cdot7=3(40-5\cdot7)-2\cdot7=3\cdot40-17\cdot7$。所以 $7^{-1}\equiv-17\equiv23\pmod{40}$。验证：$7\cdot23=161=4\cdot40+1$。

1.3　$x\equiv2\pmod9$ 的候选 $2,11,20,29$ 中，$29\equiv1\pmod4$。答案 $x\equiv29\pmod{36}$。

1.4　若 $p\nmid a$，则 $\gcd(a,p)=1$，存在 $x,y$ 使 $ax+py=1$。两边乘 $b$：$abx+pby=b$。左边两项都被 $p$ 整除，所以 $p\mid b$。

1.5　没有，因为 $\gcd(6,15)=3\ne1$。$6x$ 模 15 只能取 $0,3,6,9,12$，永远不是 1。

**第 2 章**

2.1　$\varphi(15)=2\cdot4=8$：$\{1,2,4,7,8,11,13,14\}$。

2.2　$2$ 的幂模 13：$2,4,8,3,6,12,11,9,5,10,7,1$，阶为 12，是原根。

2.3　$\varphi(15)=8$，$222=27\cdot8+6$，$7^{222}\equiv7^6=(7^2)^3\equiv4^3=64\equiv4$。

2.4　周期 2。$f$ 只在 $x=0,2,4,6$ 取 1，所以 $\hat f(k)=\frac1{\sqrt8}\sum_{j=0}^{3}\omega^{-2kj}$，其中 $\omega^{-2k}=(-i)^k$ 是 4 次单位根。四项求和在 $4\mid k$ 时为 4，否则为 0。所以 $\hat f(0)=\hat f(4)=4/\sqrt8=\sqrt2$，其余为 0。

2.5　写 $m=qr+s$，$0\le s<r$。$g^m=(g^r)^qg^s=g^s$。$g^s=e$ 且 $s<r$ 迫使 $s=0$（$r$ 最小）。

**第 3 章**

3.1　$n=33$，$\varphi=20$，$d=3^{-1}\bmod20=7$。$c=4^3=64\equiv31$，$31^7\equiv4\pmod{33}$。

3.2　$5^1=5,5^2=2,5^3=10$，所以 $a=3$。

3.3　$p+q=n-\varphi(n)+1$，$pq=n$，所以 $p,q$ 是 $t^2-(n-\varphi+1)t+n=0$ 的两根。

3.4　否则 $e$ 模 $\varphi(n)$ 没有逆元，求不出 $d$；而且 $m\mapsto m^e$ 不再是一一映射，解密不唯一。

**第 4 章**

4.1　$\ln2^{2048}\approx1420$，奇数中约每 710 个有一个素数。

4.2　$90=2\cdot45$。$2^{45}\equiv57$，$57^2\equiv64\pmod{91}$。序列 $57,64$ 不以 1 开头、没有 $-1$、最后也不是 1，所以 2 是证人，91 是合数。

4.3　$2046=2\cdot1023$。$2^{1023}\equiv1\pmod{2047}$（因为 $2^{11}=2048\equiv1$，而 $11\mid1023$），所以对 $a=2$ 判"可能素数"。$3^{1023}\equiv1565$，$1565^2\not\equiv\pm1$，最后 $3^{2046}\not\equiv1$，3 是证人。

4.4　$n\mid(x-1)(x+1)$ 但 $n\nmid x-1$，$n\nmid x+1$。所以 $n$ 的素因子分散在两个因式里，$\gcd(x-1,n)$ 既不是 1 也不是 $n$。

**第 5 章**

5.1　$H|1\rangle=\frac{|0\rangle-|1\rangle}{\sqrt2}$，再做 $H$：$\frac12[(|0\rangle+|1\rangle)-(|0\rangle-|1\rangle)]=|1\rangle$。

5.2　均匀叠加 $\frac12(|00\rangle+|01\rangle+|10\rangle+|11\rangle)$，概率 $\frac14$。

5.3　$|\phi\rangle=\frac12(|1\rangle+|3\rangle+|5\rangle+|7\rangle)$。QFT 后只有 $k=0$ 和 $k=4$ 有振幅（$Q/r=4$），各概率 $\frac12$。$k=4$ 的振幅带相位 $\omega^{4\cdot1}=-1$，但不影响概率。

5.4　测量只按振幅平方随机抽一个 $x$，各 $x$ 振幅相同，所以就是随机猜。要加速必须用干涉改变振幅分布（例如 Grover 算法只能做到平方根加速）。

**第 6 章**

6.1　$2,4,8,1$，$r=4$，$x=4$，$\gcd(3,15)=3$，$\gcd(5,15)=5$。

6.2　$14\equiv-1$，$14^2\equiv1$，$r=2$，$x=14\equiv-1$，落入失败情形：$\gcd(13,15)=1$，$\gcd(15,15)=15$，都是平凡因子。

6.3　$171/512=[0;2,1,170]$，渐近分数 $\tfrac12,\tfrac13$。候选 $r=3$，但 $2^3=8\not\equiv1\pmod{21}$。这说明测到的是 $j/r=2/6$，约分成了 $1/3$，得到的只是 $r$ 的因数。再跑一次（比如得到 $5/6$）取最小公倍数，得 $r=6$。

6.4　连分数要能唯一确定分母 $\le N$ 的分数 $j/r$。两个分母都不超过 $N$ 的不同分数相差至少 $1/N^2$，所以 $k/Q$ 的精度要达到 $1/(2N^2)$ 左右，需要 $Q\gtrsim N^2$。

# 参考资料 {.unnumbered}

- Anthropic 等九家公司联合声明（2026-12-02）：anthropic.com/news/joint-statement-post-quantum-cryptography
- 四篇格论文与 Lean 形式化：github.com/anthropics/formal-math/tree/main/lattices
- NSA/ONCD/CISA 联合声明的报道：The Hacker News，2026-12；National Law Review，2026-12
- C. Gidney, *How to factor 2048 bit RSA integers with less than a million noisy qubits*, arXiv:2505.15917 (2025)
- Alice & Bob 资源估计报道：The Quantum Insider，2026-10-29
- P. Shor, *Polynomial-time algorithms for prime factorization and discrete logarithms on a quantum computer* (1994/1997)
- G. Miller, *Riemann's hypothesis and tests for primality* (1976)；E. Bach, *Explicit bounds for primality testing and related problems* (1990)
- O. Regev, *Quantum computation and lattice problems* (2004)；G. Kuperberg, *A subexponential-time quantum algorithm for the dihedral hidden subgroup problem* (2005)
- 配套网页：《黎曼零点黑板课》《GRH 证明逐章导读》（本系列，https://melon-claw.github.io/math-courses/zh/）
