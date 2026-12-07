# Chapter 5　Qubits: the Bare Minimum

This chapter covers only the little quantum mechanics that Shor's algorithm needs, all with high-school complex numbers and vectors.

First, let us correct a popular misconception: "a quantum computer tries all answers at once, so it is fast." That is wrong. If it merely tried them all at once, when you measure at the end you would see only one of them at random, no better than guessing. The real weapon of a quantum computer is **interference**: making the "amplitudes" of wrong answers cancel each other, and the amplitudes of the right answer reinforce each other.

## 5.1　Complex numbers, a review

A complex number $z=a+bi$ can be viewed as a point in the plane, or written as $z=re^{i\theta}=r(\cos\theta+i\sin\theta)$. $|z|=r$ is the length and $\theta$ the angle (phase). Multiplication: lengths multiply, angles add.

The powers of the root of unity $\omega=e^{2\pi i/N}$, namely $1,\omega,\omega^2,\dots,\omega^{N-1}$, are $N$ equally spaced points on the unit circle. Their sum is 0 (they cancel symmetrically). This "cancellation" is the mathematical essence of interference.

## 5.2　One qubit

A classical bit is 0 or 1. The state of a **qubit** is a two-dimensional complex vector
$$|\psi\rangle=\alpha|0\rangle+\beta|1\rangle=\begin{pmatrix}\alpha\\\beta\end{pmatrix},\qquad|\alpha|^2+|\beta|^2=1.$$
$\alpha,\beta$ are called **amplitudes**.

**Measurement rule**　Measuring $|\psi\rangle$ gives 0 with probability $|\alpha|^2$ and 1 with probability $|\beta|^2$. After measurement the state becomes whatever you saw, and the original amplitudes are lost.

**Quantum gates** are length-preserving linear maps (unitary matrices). The most important is the **Hadamard gate**:
$$H=\frac1{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix},\qquad H|0\rangle=\frac{|0\rangle+|1\rangle}{\sqrt2},\quad H|1\rangle=\frac{|0\rangle-|1\rangle}{\sqrt2}.$$

**A first example of interference**　Apply $H$ twice to $|0\rangle$:
$$HH|0\rangle=H\frac{|0\rangle+|1\rangle}{\sqrt2}=\frac12\big[(|0\rangle+|1\rangle)+(|0\rangle-|1\rangle)\big]=|0\rangle.$$
If you measured the intermediate state, you would get 0 and 1 half the time each; but without measuring, after another $H$ the two paths to $|1\rangle$ with amplitudes $+\tfrac12$ and $-\tfrac12$ cancel, and the result is always 0. Probabilities do not cancel; amplitudes do.

::: {.box .try}
**Try it**　Section 5 of the web page: place $H$ gates and phase gates on a wire and watch the amplitude arrows and measurement probabilities at each step. Place two $H$ gates in a row to see interference.
:::

## 5.3　Several qubits

The state of $n$ qubits is a $2^n$-dimensional complex vector:
$$|\psi\rangle=\sum_{x=0}^{2^n-1}\alpha_x|x\rangle,\qquad\sum_x|\alpha_x|^2=1,$$
where $|x\rangle$ is labeled by the binary representation of $x$. The probability of measuring $x$ is $|\alpha_x|^2$.

Applying $H$ to every bit gives the **uniform superposition**:
$$H^{\otimes n}|0\cdots0\rangle=\frac1{\sqrt{2^n}}\sum_{x=0}^{2^n-1}|x\rangle.$$

**Computing a function**　For any function $f$ computable by a classical circuit, one can build a quantum circuit $U_f:|x\rangle|0\rangle\mapsto|x\rangle|f(x)\rangle$. Acting on the uniform superposition:
$$\frac1{\sqrt Q}\sum_x|x\rangle|0\rangle\ \longmapsto\ \frac1{\sqrt Q}\sum_x|x\rangle|f(x)\rangle.$$
One operation "computes all the $f(x)$". But as said above, measuring directly only shows one random pair $(x,f(x))$. To get useful information, you must exploit **global structure** among these values, such as a period.

## 5.4　The quantum Fourier transform

The discrete Fourier transform of §2.5, acting on quantum amplitudes, is the **quantum Fourier transform** (QFT). Take $Q=2^n$ and $\omega=e^{2\pi i/Q}$:
$$\mathrm{QFT}:\ |x\rangle\longmapsto\frac1{\sqrt Q}\sum_{k=0}^{Q-1}\omega^{kx}|k\rangle.$$
It changes amplitudes in the "position" basis into amplitudes in the "frequency" basis. The orthogonality of Chapter 2 guarantees it is unitary (length-preserving).

**The astonishing part**　The classical fast Fourier transform (FFT) on $Q$ numbers needs about $Q\log Q=n2^n$ steps. The QFT needs only about $n^2$ quantum gates, because it acts on $2^n$ amplitudes but only operates on $n$ bits. The price: you cannot read out all $2^n$ results; you can measure only once, sampling one frequency $k$ according to $|\text{amplitude}|^2$.

**The QFT of a periodic state**　Suppose the amplitudes are nonzero only at $x_0, x_0+r, x_0+2r,\dots$ (period $r$, and for simplicity $r\mid Q$):
$$|\phi\rangle=\sqrt{\tfrac rQ}\sum_{j=0}^{Q/r-1}|x_0+jr\rangle.$$
After the QFT, the amplitude of frequency $k$ is
$$\frac{\sqrt r}{Q}\,\omega^{kx_0}\sum_{j}\omega^{kjr}.$$
This geometric sum equals $Q/r$ when $kr/Q$ is an integer (all terms point the same way and add up), and 0 otherwise (the roots of unity go round the circle and cancel). So the measurement **only** gives $k=0,\ Q/r,\ 2Q/r,\dots$, and the starting point $x_0$ only affects the phase, not the probabilities.

**The information about the period has moved from "position" to "frequency", and no longer depends on the unknown starting point.** This is the engine of Shor's algorithm in the next chapter.

::: {.box .grh}
**Where this meets GRH**　The basis vectors of the QFT, $\sum_k\omega^{kx}|k\rangle$, are the characters of the additive group $\mathbb Z/Q\mathbb Z$. In the world of GRH, you assemble $L(s,\chi)$ from characters $\chi$ of the multiplicative group; in the quantum world, you interfere with characters of the additive group. Both rely on the same **orthogonality of characters**.

(Incidentally: the **Gauss sum** $\tau(\chi)=\sum_a\chi(a)e^{2\pi i a/q}$ that appears in the functional equation of $L(s,\chi)$ ties multiplicative and additive characters together; it is the "Fourier coefficient" of a multiplicative character.)
:::

## Exercises

5.1　Compute $H|1\rangle$, then apply $H$ once more.

5.2　After applying $H$ to both of two qubits, what is the probability of measuring $|11\rangle$?

5.3　$Q=8$, $r=2$, $x_0=1$. Write down the periodic state $|\phi\rangle$ and compute the measurement probability of each $k$ after the QFT.

5.4　Explain: why can't "compute all the $f(x)$ and then measure" find an $x$ with $f(x)=0$ faster than a classical computer?
