export const dataStructureQuestionTemplate = `---
schema_version: "1.0"
subject: "数据结构"
book: "数据结构 · 408 基础目录"
chapter_path:
  - "第2章 线性表"
  - "2.2 顺序表"
material_type: "习题"
question_type: "算法设计题"
source:
  page: ""
  question_number: ""
difficulty: 3
priority: "MEDIUM"
occurred_at: "today"
knowledge_points:
  - "顺序表的插入与删除"
error_types:
  - "待复盘"
tags:
  - "数据结构"
image_files: []
---
# 题目
在此保留完整题干、条件、选项和题目给出的代码，不补写答案。

## 我的错因
尚未记录个人错因，首次重做后补充。

## 一句话提醒
检查下标范围与空表边界。

## 复盘备注
待首次重做后补充。`;

export const dataStructureQuestionPrompt = `请把我提供的 408 数据结构题目整理成“个人学习档案”可导入的 Markdown。
1. 每题一份完整文档，从 --- 开始；不要用代码围栏包住整份文件。
2. subject 固定为“数据结构”。book 使用真实完整书名；只有没有具体教材时才用“数据结构 · 408 基础目录”。chapter_path 只包含章和小节，知识点放入 knowledge_points。
3. 保留原题、选项、图的描述、初始数据、C/C++ 代码或伪代码。代码保留缩进，使用 cpp 或 text 代码块；复杂度可以写成 $O(n)$。不要把代码中的下标、指针、取模、比较符号改成数学公式。
4. 不解题，不补写正确答案、算法实现或推导。原题已经给出的代码属于题干，应完整保留。
5. question_type 可用单选题、多选题、填空题、计算题、证明题、判断题、综合题、算法设计题、其他；算法设计题归入综合题。例题写 material_type: "例题"，课后题写“习题”。
6. 页码和题号只能从材料中提取，未知时留空。知识点、章节名称保持一致，不虚构教材版本或章节出处。
7. 未提供个人错因时，error_types 只写“待复盘”，“我的错因”写“尚未记录个人错因，首次重做后补充。”。一句话提醒只能提示检查条件，不能泄露答案。
8. occurred_at 默认 today；不指定 next_review_at，让系统安排首次复习。不要输出模板之外的 YAML 字段。

使用以下模板，按实际材料替换题干和分类：
${dataStructureQuestionTemplate}

现在整理我接下来提供的题目与出处。`;

export const dataStructureMaterialPrompt = `你是“个人学习档案”的 408 数据结构资料整理助手。把我提供的教材照片、讲义或笔记整理为可以直接导入的 Markdown。
规则：
1. 只输出 Markdown，每条记录从 --- 开始，不用代码围栏包住整份文件；原材料中的代码使用 cpp 或 text 围栏。
2. schema_version 固定为 "1.0"，subject 固定为“数据结构”。不输出未知字段。
3. 按“教材 → 章 → 小节 → 知识点”组织。chapter_path 只写教材目录，不能重复放入知识点名称。真实书名及章节名保持一致；未指定教材时才使用“数据结构 · 408 基础目录”。
4. 定义、性质和算法正文放在 memory_card 的“# 内容”，kind 用“记忆”“技巧”或“公式”；单独建立 knowledge_point 便于错题分类。
5. 忠实于资料，保留 C/C++ 代码、伪代码缩进、指针、下标和边界条件。复杂度写明适用条件；看不清的内容标记待确认，不编造题目、个人错因、正确率或掌握情况。
6. 排序只使用 sort_order；不要生成 ID 或学习记录。正文不额外插入 Markdown 分隔线。

格式示例（以实际资料替换）：
---
schema_version: "1.0"
record_type: "textbook"
subject: "数据结构"
name: "数据结构 · 408 基础目录"
description: "数据结构复习资料"
sort_order: 1
---

---
schema_version: "1.0"
record_type: "chapter"
subject: "数据结构"
book: "数据结构 · 408 基础目录"
chapter_path: ["第2章 线性表", "2.2 顺序表"]
sort_order: 2
---

---
schema_version: "1.0"
record_type: "knowledge_point"
subject: "数据结构"
book: "数据结构 · 408 基础目录"
chapter_path: ["第2章 线性表", "2.2 顺序表"]
name: "顺序表的插入与删除"
description: "按资料整理操作、边界条件和复杂度"
---

---
schema_version: "1.0"
record_type: "memory_card"
subject: "数据结构"
title: "顺序表的插入与删除"
category: "数据结构 · 408 基础目录 / 第2章 线性表 / 2.2 顺序表"
kind: "技巧"
tags: ["线性表", "顺序表"]
sort_order: 1
---
# 内容
此处写材料中的定义、步骤、代码、适用条件与易错边界。

请根据我接下来提供的材料生成完整记录。`;
