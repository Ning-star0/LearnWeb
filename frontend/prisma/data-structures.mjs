// A general study outline, not the table of contents of a particular book/edition.
export const dataStructuresCurriculum = [
  { name: '第1章 绪论', sections: [
    { name: '1.1 数据结构的基本概念', points: ['数据、数据元素与数据项', '逻辑结构与存储结构', '数据类型与抽象数据类型'] },
    { name: '1.2 算法与算法评价', points: ['算法的特性与设计要求', '时间复杂度与基本操作计数', '空间复杂度与递归栈', '最好、最坏与平均情况'] },
  ] },
  { name: '第2章 线性表', sections: [
    { name: '2.1 线性表的定义与基本操作', points: ['线性表的逻辑特性', '基本操作与接口约定'] },
    { name: '2.2 顺序表', points: ['静态分配与动态分配', '按位查找与按值查找', '顺序表的插入与删除', '顺序表操作的复杂度'] },
    { name: '2.3 单链表', points: ['头指针、头结点与首元结点', '头插法与尾插法', '单链表的查找、插入与删除', '空表与尾结点的边界处理'] },
    { name: '2.4 双链表、循环链表与静态链表', points: ['双链表的指针修改顺序', '循环链表与判空条件', '静态链表与游标', '顺序存储与链式存储的比较'] },
    { name: '2.5 线性表的综合应用', points: ['有序表合并与去重', '链表逆置与拆分', '快慢指针与双指针', '线性表算法设计与复杂度分析'] },
  ] },
  { name: '第3章 栈、队列和数组', sections: [
    { name: '3.1 栈', points: ['栈的后进先出特性', '顺序栈与共享栈', '链栈与基本操作', '出栈序列的合法性'] },
    { name: '3.2 队列', points: ['队列的先进先出特性', '循环队列的判空、判满与长度', '链式队列与基本操作', '双端队列与受限双端队列'] },
    { name: '3.3 栈和队列的应用', points: ['括号匹配', '表达式转换与求值', '递归调用与递归栈', '层次遍历与缓冲队列'] },
    { name: '3.4 数组和特殊矩阵', points: ['多维数组的行优先与列优先存储', '对称矩阵与三角矩阵的压缩存储', '三对角矩阵的地址计算', '稀疏矩阵的三元组与十字链表'] },
  ] },
  { name: '第4章 串', sections: [
    { name: '4.1 串的定义与存储', points: ['串、子串、主串与位置', '串的定长、堆分配与链式存储', '串的基本操作'] },
    { name: '4.2 朴素模式匹配', points: ['朴素匹配的指针回退', '匹配过程与时间复杂度'] },
    { name: '4.3 KMP 模式匹配', points: ['最长相等前后缀', 'next 数组的含义与构造', 'KMP 匹配过程与下标约定', 'nextval 数组与优化'] },
  ] },
  { name: '第5章 树与二叉树', sections: [
    { name: '5.1 树的基本概念', points: ['结点的度、深度、高度与层次', '树的性质与结点数关系'] },
    { name: '5.2 二叉树的概念与存储', points: ['满二叉树与完全二叉树', '二叉树性质与叶子结点计数', '顺序存储与二叉链表'] },
    { name: '5.3 二叉树遍历与线索二叉树', points: ['先序、中序、后序与层次遍历', '递归与非递归遍历', '由遍历序列构造二叉树', '线索化与前驱后继'] },
    { name: '5.4 树、森林与二叉树的转换', points: ['双亲表示法、孩子表示法与孩子兄弟表示法', '树和森林转换为二叉树', '树和森林的遍历'] },
    { name: '5.5 哈夫曼树与哈夫曼编码', points: ['带权路径长度 WPL', '哈夫曼树的构造', '前缀编码与哈夫曼编码'] },
    { name: '5.6 并查集', points: ['集合表示与初始化', '查找与合并操作', '路径压缩与按秩合并'] },
  ] },
  { name: '第6章 图', sections: [
    { name: '6.1 图的基本概念', points: ['有向图、无向图与顶点的度', '路径、回路与连通性', '连通分量、强连通分量与生成树'] },
    { name: '6.2 图的存储', points: ['邻接矩阵', '邻接表', '十字链表与邻接多重表', '图存储的空间与操作代价'] },
    { name: '6.3 图的遍历', points: ['广度优先搜索 BFS', '深度优先搜索 DFS', '遍历序列与生成森林', '遍历复杂度与连通性判断'] },
    { name: '6.4 最小生成树', points: ['Prim 算法', 'Kruskal 算法', '最小生成树的性质与算法比较'] },
    { name: '6.5 最短路径', points: ['BFS 求无权图最短路径', 'Dijkstra 算法与适用条件', 'Floyd 算法', '路径还原与距离矩阵更新'] },
    { name: '6.6 有向无环图与关键路径', points: ['DAG 与表达式表示', '拓扑排序与 AOV 网', 'AOE 网与事件的最早、最迟发生时间', '关键活动、关键路径与工期'] },
  ] },
  { name: '第7章 查找', sections: [
    { name: '7.1 查找的基本概念', points: ['静态查找与动态查找', '成功与失败的平均查找长度 ASL'] },
    { name: '7.2 顺序查找、折半查找与分块查找', points: ['顺序查找与哨兵', '折半查找的边界更新', '折半查找判定树', '分块查找与索引表'] },
    { name: '7.3 二叉排序树', points: ['二叉排序树的查找与插入', '二叉排序树的删除', '树形与平均查找长度'] },
    { name: '7.4 平衡二叉树与红黑树', points: ['AVL 树与平衡因子', 'LL、RR、LR、RL 调整', '红黑树的性质', '红黑树的插入与删除调整'] },
    { name: '7.5 B 树与 B+ 树', points: ['B 树的阶与结点关键字范围', 'B 树的查找、插入与删除', 'B+ 树的结构与范围查找', 'B 树与 B+ 树的比较'] },
    { name: '7.6 散列表', points: ['散列函数的构造', '开放定址法与探测序列', '拉链法', '装填因子与查找长度', '散列表删除与查找终止条件'] },
  ] },
  { name: '第8章 排序', sections: [
    { name: '8.1 排序的基本概念', points: ['内部排序与外部排序', '排序稳定性', '比较次数、移动次数与空间开销'] },
    { name: '8.2 插入排序', points: ['直接插入排序', '折半插入排序', '希尔排序'] },
    { name: '8.3 交换排序', points: ['冒泡排序与提前终止', '快速排序的划分过程', '快速排序的递归与最坏情况'] },
    { name: '8.4 选择排序', points: ['简单选择排序', '大根堆与小根堆', '建堆、调整堆与堆排序'] },
    { name: '8.5 归并排序与基数排序', points: ['二路归并与归并排序', '基数排序的分配与收集', '多关键字排序'] },
    { name: '8.6 内部排序算法比较', points: ['时间复杂度、空间复杂度与稳定性比较', '排序中间状态辨认', '基于数据特征选择排序算法'] },
    { name: '8.7 外部排序', points: ['归并段与多路平衡归并', '败者树', '置换选择排序', '最佳归并树与磁盘读写次数'] },
  ] },
];

export const dataStructuresErrorTypes = ['概念理解不清', '存储结构混淆', '算法思路遗漏', '指针或下标错误', '边界条件遗漏', '复杂度分析错误', '手工模拟错误', '代码实现错误', '审题错误'];

export async function seedDataStructures(prisma) {
  await prisma.$transaction(async (tx) => {
    const subject = await tx.subject.upsert({
      where: { slug: 'cs-408-data-structures' }, update: {},
      create: { slug: 'cs-408-data-structures', name: '数据结构', shortName: '数据结构', description: '408 子学科：教材、章节、知识点、错题、知识手册与复习', icon: 'Network', color: '#7c3aed', enabled: true, sortOrder: 21 },
    });
    for (const [index, [slug, name]] of [['computer-organization', '计算机组成原理'], ['operating-systems', '操作系统'], ['computer-networks', '计算机网络']].entries()) {
      await tx.subject.upsert({ where: { slug: `cs-408-${slug}` }, update: {}, create: {
        slug: `cs-408-${slug}`, name, shortName: name, description: '408 子学科，框架预留', icon: 'Cpu', color: '#7c3aed', enabled: false, sortOrder: 22 + index,
      } });
    }
    const book = await tx.textbook.upsert({
      where: { id: 'cs408-ds-foundation' }, update: {},
      create: { id: 'cs408-ds-foundation', subjectId: subject.id, name: '数据结构 · 408 基础目录', description: '通用复习目录，按章、小节、知识点组织；可按实际教材改名或另建教材。', sortOrder: 1 },
    });
    for (const [chapterIndex, chapter] of dataStructuresCurriculum.entries()) {
      const rootId = `cs408-ds-ch-${chapterIndex + 1}`;
      await tx.chapter.upsert({ where: { id: rootId }, update: {}, create: { id: rootId, textbookId: book.id, name: chapter.name, sortOrder: chapterIndex + 1 } });
      for (const [sectionIndex, section] of chapter.sections.entries()) {
        const sectionId = `${rootId}-s-${sectionIndex + 1}`;
        await tx.chapter.upsert({ where: { id: sectionId }, update: {}, create: { id: sectionId, textbookId: book.id, parentId: rootId, name: section.name, sortOrder: sectionIndex + 1 } });
        for (const [pointIndex, name] of section.points.entries()) {
          await tx.knowledgePoint.upsert({ where: { id: `${sectionId}-kp-${pointIndex + 1}` }, update: {}, create: { id: `${sectionId}-kp-${pointIndex + 1}`, chapterId: sectionId, name } });
        }
      }
    }
    for (const [index, name] of dataStructuresErrorTypes.entries()) {
      await tx.errorType.upsert({ where: { subjectId_name: { subjectId: subject.id, name } }, update: {}, create: { subjectId: subject.id, name, color: index < 3 ? 'amber' : 'slate' } });
    }
  }, { timeout: 60_000 });
}
