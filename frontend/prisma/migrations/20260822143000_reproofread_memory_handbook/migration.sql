-- Present every entry as a titled document section, so remove repeated or source-specific lead-ins.
UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\int x^k\,dx
=
\dfrac{1}{k+1}x^{k+1}+C,
\qquad k\ne -1
$$

常见特殊形式：

$$
\begin{aligned}
\int \dfrac{1}{x^2}\,dx
&=-\dfrac{1}{x}+C,\\
\int \dfrac{1}{\sqrt{x}}\,dx
&=2\sqrt{x}+C.
\end{aligned}
$$
$memory$
WHERE "code" = 'FM-000001';

UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\int \dfrac{1}{x}\,dx
=
\ln|x|+C,
\qquad x\ne0
$$

对应导数关系：

$$
(\ln|x|)'=\dfrac{1}{x},
\qquad x\ne0
$$
$memory$
WHERE "code" = 'FM-000002';

UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\begin{aligned}
\csc x&=\dfrac{1}{\sin x},\\
\sec x&=\dfrac{1}{\cos x},\\
\cot x&=\dfrac{1}{\tan x}.
\end{aligned}
$$
$memory$
WHERE "code" = 'FM-000004';

-- Complete domains on the inverse-trigonometric and radical formulas.
UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\begin{aligned}
\int \dfrac{1}{\sqrt{1-x^2}}\,dx
&=\arcsin x+C,
&& |x|<1,\\
\int \dfrac{1}{\sqrt{a^2-x^2}}\,dx
&=\arcsin\dfrac{x}{a}+C,
&& a>0,\ |x|<a.
\end{aligned}
$$
$memory$
WHERE "code" = 'FM-000010';

UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\begin{aligned}
\int \dfrac{1}{\sqrt{x^2+a^2}}\,dx
&=\ln\left(x+\sqrt{x^2+a^2}\right)+C,
&& a>0,\\
\int \dfrac{1}{\sqrt{x^2-a^2}}\,dx
&=\ln\left|x+\sqrt{x^2-a^2}\right|+C,
&& a>0,\ |x|>a.
\end{aligned}
$$

常用特例：$a=1$。
$memory$
WHERE "code" = 'FM-000011';

UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\begin{aligned}
\int \dfrac{1}{x^2-a^2}\,dx
&=\dfrac{1}{2a}\ln\left|\dfrac{x-a}{x+a}\right|+C,\\
\int \dfrac{1}{a^2-x^2}\,dx
&=\dfrac{1}{2a}\ln\left|\dfrac{x+a}{x-a}\right|+C.
\end{aligned}
$$

其中 $a>0$，且 $x\ne\pm a$。
$memory$
WHERE "code" = 'FM-000012';

UPDATE "MemoryCard"
SET "contentMarkdown" = replace("contentMarkdown", '教材标注条件：', '适用条件：')
WHERE "code" = 'FM-000013';

-- Normalize substitution notation and state the domains used by radical substitutions.
UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\begin{aligned}
\int f\bigl(g(x)\bigr)g'(x)\,dx
&=\int f\bigl(g(x)\bigr)\,d\bigl(g(x)\bigr)\\
&=\int f(u)\,du,
\qquad u=g(x).
\end{aligned}
$$

从被积函数中找出 $g'(x)\,dx$，将其与 $g(x)$ 合并为整体微分 $du$；能够化为 $\int f(u)\,du$ 时，凑微分完成。
$memory$
WHERE "code" = 'FM-000016';

UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\begin{aligned}
x\,dx
&=\dfrac{1}{2}\,d(x^2),\\
\sqrt{x}\,dx
&=\dfrac{2}{3}\,d\left(x^{\frac{3}{2}}\right),\\
\dfrac{dx}{\sqrt{x}}
&=2\,d(\sqrt{x}),\\
\dfrac{dx}{x^2}
&=d\left(-\dfrac{1}{x}\right).
\end{aligned}
$$

对应的凑微分形式：

$$
\begin{aligned}
\int x f(x^2)\,dx
&=\dfrac{1}{2}\int f(u)\,du,\\
\int \sqrt{x}\,f\left(x^{\frac{3}{2}}\right)\,dx
&=\dfrac{2}{3}\int f(u)\,du,\\
\int \dfrac{f(\sqrt{x})}{\sqrt{x}}\,dx
&=2\int f(u)\,du,\\
\int \dfrac{f\left(-\dfrac{1}{x}\right)}{x^2}\,dx
&=\int f(u)\,du.
\end{aligned}
$$

含有 $\sqrt{x}$ 或 $1/\sqrt{x}$ 的等式取 $x>0$。
$memory$
WHERE "code" = 'FM-000017';

UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\begin{aligned}
\dfrac{1}{1+x^2}\,dx
&=d(\arctan x),\\
\dfrac{1}{\sqrt{1-x^2}}\,dx
&=d(\arcsin x),
\qquad |x|<1.
\end{aligned}
$$

对应的凑微分形式：

$$
\begin{aligned}
\int \dfrac{f(\arctan x)}{1+x^2}\,dx
&=\int f(u)\,du,\\
\int \dfrac{f(\arcsin x)}{\sqrt{1-x^2}}\,dx
&=\int f(u)\,du.
\end{aligned}
$$
$memory$
WHERE "code" = 'FM-000020';

-- Use double-factorial notation so every positive integer case, including n = 1, is unambiguous.
UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\int_0^{\frac{\pi}{2}}\sin^n x\,dx
=
\int_0^{\frac{\pi}{2}}\cos^n x\,dx
=
\begin{cases}
\dfrac{(n-1)!!}{n!!},
& n\text{ 为正奇数},\\[8pt]
\dfrac{(n-1)!!}{n!!}\cdot\dfrac{\pi}{2},
& n\text{ 为正偶数}.
\end{cases}
$$

其中 $n\in\mathbb N_+$，并约定 $0!!=1$。
$memory$
WHERE "code" = 'FM-000022';

UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\int_0^\pi \sin^n x\,dx
=
\begin{cases}
2\dfrac{(n-1)!!}{n!!},
& n\text{ 为正奇数},\\[8pt]
\pi\dfrac{(n-1)!!}{n!!},
& n\text{ 为正偶数}.
\end{cases}
$$

其中 $n\in\mathbb N_+$，并约定 $0!!=1$。
$memory$
WHERE "code" = 'FM-000023';

UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\int_0^\pi \cos^n x\,dx
=
\begin{cases}
0,
& n\text{ 为正奇数},\\[8pt]
\pi\dfrac{(n-1)!!}{n!!},
& n\text{ 为正偶数}.
\end{cases}
$$

其中 $n\in\mathbb N_+$。
$memory$
WHERE "code" = 'FM-000024';

UPDATE "MemoryCard"
SET "contentMarkdown" = $memory$
$$
\int_0^{2\pi}\cos^n x\,dx
=
\int_0^{2\pi}\sin^n x\,dx
=
\begin{cases}
0,
& n\text{ 为正奇数},\\[8pt]
2\pi\dfrac{(n-1)!!}{n!!},
& n\text{ 为正偶数}.
\end{cases}
$$

其中 $n\in\mathbb N_+$。
$memory$
WHERE "code" = 'FM-000025';
