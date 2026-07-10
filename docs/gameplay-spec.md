# gameplay-spec.md

## 0. 文档定位

本文档是一份面向 Codex / coding agent / 游戏原型工程师的《玩法规格书》。目标是实现一个原创的横向长条食材消除原型。

本项目只参考抽象玩法结构，不复制名称、角色、美术、音效、音乐、UI 文案、商标、活动包装、商店界面、榜单名称、关卡布局或其他可识别表达。

重要边界：这不是普通消消乐，不是三消，不是交换相邻图标，也不是由一整屏独立单格蔬菜 icon 组成的 tile board。玩家拖动的是同一行内的横向长条食材 `piece`。

### 0.1 UI/UX 视觉真值

本项目 UI 必须严格参考 `/docs/reference` 下的 5 张原创设计样图：

- `ui-01-gameplay.png`
- `ui-02-home.png`
- `ui-03-reward.png`
- `ui-04-pause.png`
- `ui-05-result.png`

这些样图是当前项目的 UI/UX source of truth。实现时必须尽量 1:1 还原：

- 竖屏 9:16 构图
- 暖色烧烤主题
- 木质背景
- 奶油色卡片
- 金橙色标题
- 圆角厚描边按钮
- 顶部标题 / 货币 / 功能按钮布局
- 狗狗厨师吉祥物区域
- 目标分数气泡
- 右侧关卡 / 段位 / 倍率 / 得分卡
- 任务条
- 能量条
- 双工具按钮
- 8×10 主棋盘
- 下一个阴影预览栏
- 底部返回 / 商店 / 导航按钮
- 奖励弹窗、暂停弹窗、结算页的整体样式

禁止：

- 不允许继续使用 generic UI
- 不允许使用科技仓库主题
- 不允许用纯色矩形代替样图里的木质 / 奶油面板
- 不允许默认浏览器字体感
- 不允许把主棋盘渲染成普通三消 icon board
- 不允许把下一个渲染成 icon 队列

这些样图是本项目自己的设计真值，可以按构图、信息层级、面板质感、按钮风格和整体视觉语言实现。仍然不得从外部参考游戏或视频中切图、描图、导入素材、复制音效或复刻可识别表达。

### 0.2 玩法物理真值

正确玩法不是普通消消乐。食材是横向长条 `piece`，所有普通食材默认受重力影响。棋盘每次发生 mutation 后都必须 settle 到稳定状态，而不是只在满行消除后才下落。

稳定状态定义：没有任何 `piece` 可以继续向下落一格。

---

## 1. 游戏一句话概括

玩家在一个 **8×10 的竖屏网格**中横向拖动已有长条食材 piece，通过填满整行触发消除、重力下落、资源收集和得分，同时每次有效移动都会消耗体力并从底部插入已预览的新行，玩家需要在不断上升的压力中尽可能存活和冲分。

---

## 2. 游戏类型与核心体验

### 2.1 游戏类型

- 竖屏休闲益智游戏
- 横向滑块消除
- 上推压力型无尽挑战
- 分数冲刺 / Endless Score Attack

### 2.2 玩家每一轮主要在做什么

玩家观察当前棋盘上的长条食材 piece、空格、资源块和下一行预览，选择一个可以横向移动的 piece，把它拖到能补齐整行或为后续消除创造空间的位置。

### 2.3 核心循环

1. 观察 8×10 棋盘、当前可移动 piece、危险高度和下一行预览。
2. 横向拖动一个 piece 到同一行的合法位置。
3. 松手后吸附到格子，消耗体力并增加步数。
4. 横向移动本身造成棋盘 mutation，系统立即执行 `settleGravityUntilStable()`。
5. 检查满行，满行消除后继续重力 settle。
6. 如重力下落后又形成满行，持续执行 `clear + settle` 直到没有满行。
7. 结算分数、倍率、任务资源和反馈动画。
8. 棋盘整体上移，并从底部插入当前 `nextRowPieces` 所代表的已预览新行。
9. 插入后再次执行 `settleGravityUntilStable()`。
10. 再次检查是否溢出、是否形成新的满行，并处理所有连锁。
11. 生成新的 `nextRowPieces` 和 next-row 阴影预览。
12. 继续下一回合，直到溢出失败或体力不足暂停。

---

## 3. 原创边界与禁止事项

### 3.1 禁止复制

不得使用或复刻：

- 原游戏名称
- 原活动名称
- 原角色或艺人包装
- 参考游戏的具体烧烤 / 食物 / 烤串美术表达
- 原 UI 文案
- 原按钮布局和弹窗样式
- 原商店 / 礼包 / 榜单表现
- 原图标、音效、音乐
- 原截图、视频帧、素材切片
- 原关卡布局或可识别局面

可以使用原创烧烤主题，但所有食材造型、图标、音效、文案、角色、弹窗、按钮和整体视觉表达必须重新设计。

本项目 `/docs/reference` 下的 5 张原创设计样图是 UI/UX source of truth，必须尽量 1:1 还原其构图、信息层级、木质 / 奶油面板质感、暖色烧烤主题、按钮风格、弹窗风格和 9:16 竖屏布局。禁止继续使用 generic UI、科技仓库主题、纯色矩形面板、默认浏览器字体感、普通三消 icon board 或 icon 队列式“下一个”。

外部参考游戏、截图和视频仍然只可用于理解抽象玩法，不可切图、描图、复刻或作为素材导入。

### 3.2 可以保留的抽象玩法

允许保留：

- 8×10 棋盘尺寸
- 横向拖动长条食材 piece
- 横向长条食材 piece，长度只允许 1 / 2 / 3 / 4
- 满行消除
- 全局 piece 重力下落，直到棋盘稳定
- 每次有效移动后上推棋盘并插入已预览的新行
- 插入后生成新的 `nextRowPieces` 供下一回合预览
- 溢出失败
- 体力消耗
- 步数越高倍率越高
- 资源块被消除后收集
- 道具救场，例如切分和按类型清除
- 下一行预览

不允许把核心玩法实现成普通 match-3、三消、相邻交换、单格 icon 队列或单格蔬菜棋盘。

---

## 4. 棋盘与基础对象

### 4.1 棋盘规格

```ts
const GRID_COLS = 8;
const GRID_ROWS = 10;
```

坐标规则：

- `row = 0` 是最上方。
- `row = 9` 是最下方。
- `col = 0` 是最左侧。
- `col = 7` 是最右侧。

### 4.2 格子状态

每个格子可能是：

- 空格
- 普通横向长条食材 piece 的一部分
- 资源 token
- 硬 piece

所有对象都占格。满行判定只看 8 个格子是否都被占用。

### 4.3 块 Piece

所有普通食材 piece 都是横向长条，只占据同一行上的连续格子。一个长度为 4 的食材是一个完整 piece，不是 4 个独立 icon。

```ts
export type PieceLength = 1 | 2 | 3 | 4;

export type IngredientKind =
  | "skewer"
  | "sausage"
  | "corn"
  | "pepper"
  | "mushroom"
  | "meat"
  | "tofu"
  | "token"
  | "hard";

export type Piece = {
  id: string;
  row: number;
  col: number;
  length: PieceLength;
  kind: IngredientKind;
  draggable: boolean;
  collectable?: boolean;
  hard?: boolean;
};
```

占用规则：

- `row 0` 是顶部，`row 9` 是底部。
- `col 0` 是左侧，`col 7` 是右侧。
- Piece 占用 `col` 到 `col + length - 1`。
- 每个 piece 只能占一行。
- 普通 piece 可以横向移动。
- Collectable token 可占 1 格，默认不可拖动。
- Hard piece 可占 1 / 2 / 3 / 4 格，默认不可被工具影响。
- Hard piece 仍然可以被满行消除。

### 4.4 块长度

MVP 支持：

- 长度 1：单格食材 / 资源 token / 单格硬块
- 长度 2：短横向食材 piece
- 长度 3：中横向食材 piece
- 长度 4：长横向食材 piece

暂不支持：

- 纵向块
- L 形块
- 旋转
- 长度 5 以上块
- 把一个长度 2 / 3 / 4 的 piece 拆成独立可交换 icon 来操作

硬性规则：

- 所有食材 `piece.length` 只能是 `1 | 2 | 3 | 4`。
- 不允许 length 5 或更长。
- 即使 UI 样图中视觉上看起来很长，实际逻辑长度仍必须限制为 1 / 2 / 3 / 4。

### 4.5 新开局生成规则

```ts
const INITIAL_GENERATED_ROWS = 2;
```

新开局时：

1. `board.reset()` 清空棋盘。
2. 只生成 2 行初始食材。
3. 初始食材只允许出现在底部附近，通常是 `row 8` 和 `row 9`。
4. 不允许初始化 4 行、5 行或半屏食材。
5. 初始化后必须调用 `settleGravityUntilStable()`，直到棋盘稳定。
6. 生成 `nextRowPieces`。
7. 从 `nextRowPieces` 派生 `nextRowPreview`。
8. `nextRowPreview` 只显示阴影长条，不插入棋盘。

---

## 5. 操作方式

### 5.1 基础拖动

玩家可以按住一个 `draggable = true` 的 piece，并将其在当前行内左右拖动。

规则：

- 只能水平移动。
- 不能上下移动。
- 不能旋转。
- 不能穿过其他块。
- 不能超出棋盘左右边界。
- 松手后吸附到最近合法格。
- 如果释放位置非法，则回弹到原位置。
- 如果释放后位置没有变化，不算有效移动，不消耗体力，不生成新行。

### 5.2 可达范围

当玩家按下某个块时，系统应计算该块在当前行内的左右可达范围。

示例：

```ts
findMovableRange(pieceId): { minCol: number; maxCol: number }
```

计算规则：

- 向左扫描，直到遇到边界或其他块。
- 向右扫描，直到遇到边界或其他块。
- 当前 piece 自己占用的格子不视为阻挡。

### 5.3 拖动预览

拖动时显示原创风格的半透明占位预览，帮助玩家判断释放后该块会占据哪些格子。

建议：

- 用淡色描边或半透明矩形，不复制原绿色高亮样式。
- 预览应跟随目标列变化。
- 无效区域可显示轻微红色警告或震动，但不要过度打断操作。

---

## 6. 回合结算流程

一次有效移动的完整流程如下：

```text
1. 锁定输入
2. 检查体力
3. 横向移动 piece 到目标列
4. 扣体力
5. steps += 1
6. 调用 `settleGravityUntilStable()`
7. 检查满行
8. 清除满行
9. 调用 `settleGravityUntilStable()`
10. 如重力下落后又形成满行，继续 `clear + settle`，直到没有满行
11. 插入当前 `nextRowPieces`：
    - 先整体 shift up
    - 检查 overflow
    - 插入 `row 9`
12. 调用 `settleGravityUntilStable()`
13. 检查满行
14. 清除满行
15. 调用 `settleGravityUntilStable()`
16. 如产生连锁，继续 `clear + settle`
17. 生成新的 `nextRowPieces`
18. 更新 `nextRowPreview`
19. 更新 UI
20. 根据 task / overflow 进入 reward / lose / playing
```

### 6.1 推荐伪代码

```ts
async function resolveMove(pieceId: string, targetCol: number) {
  lockInput();

  if (!energy.canAfford(getMoveCost(state.step))) {
    showEnergyWarning();
    unlockInput();
    return;
  }

  const moved = board.movePiece(pieceId, targetCol);
  if (!moved) {
    unlockInput();
    return;
  }

  energy.consume(getMoveCost(state.step));
  state.step += 1;

  await animateGravity(board.settleGravityUntilStable());
  await resolveClearAndSettleChain("after_move");

  const incomingRow = state.nextRowPieces;
  const overflow = board.shiftUpAndInsertBottom(incomingRow);

  if (overflow) {
    enterLoseState();
    return;
  }

  await animateGravity(board.settleGravityUntilStable());
  await resolveClearAndSettleChain("after_spawn");

  state.nextRowPieces = rowSpawner.generateBottomRow(state.step + 1);
  state.nextRowPreview = getNextRowPreview(state.nextRowPieces);

  updateUI();
  if (task.isComplete()) {
    enterRewardState();
  } else {
    unlockInput();
  }
}

async function resolveClearAndSettleChain(reason: ClearReason) {
  while (true) {
    const fullRows = board.getFullRows();
    if (fullRows.length === 0) return;

    const result = board.clearRows(fullRows);
    score.add(scoreSystem.calculateClearScore(state.step, result.clearedRowCount));
    task.collect(result.collectedTokens);
    await animateClear(result, reason);
    await animateGravity(board.settleGravityUntilStable());
  }
}
```

---

## 7. 满行消除与重力下落

### 7.1 满行判定

一行的 8 个格子全部被占用，即为满行。

```ts
function isFullRow(row: number): boolean {
  return cols.every(col => occupancy[row][col] !== null);
}
```

### 7.2 消除规则

当检测到满行：

- 清除该行内所有块。
- 如果该行内有资源块，资源被收集。
- 如果该行内有硬块，硬块也会被满行消除。
- 播放行闪光、块消失、分数弹出和资源飞行动画。

### 7.3 全局重力规则

重力方向：向下，`row` index 增大。

所有普通食材默认受重力影响。食材不是只有消除后才下落；只要某个食材下方完整 footprint 可以下落，它就应该继续下落。

一个 `piece` 可以下落一格的条件：

- `piece.row + 1 < GRID_ROWS`
- `piece` 下方一整段 footprint 都为空
- footprint 范围为 `piece.col` 到 `piece.col + piece.length - 1`
- 如果下方任意格被其他 `piece` 占用，则该 `piece` 不能继续下落
- `piece` 必须作为整体下落，不能拆开

### 7.4 稳定状态

稳定状态定义：没有任何 `piece` 可以继续向下落一格。

任意 board mutation 后都必须让棋盘 settle 到稳定状态：

- 初始化棋盘后
- 有效横向移动后
- 满行消除后
- 插入下一行并上推后
- Split Tool 后
- Sweep Tool 后

### 7.5 `settleGravityUntilStable()`

算法要求：

1. 每轮按从下到上的顺序处理 piece。
2. 如果某个 piece 可以下落，则 `row += 1`。
3. 每移动一个 piece 后刷新或重新计算 occupancy。
4. 持续循环直到没有任何 piece 可以继续下落。
5. 返回每个 piece 的 `oldRow` / `newRow`，用于动画。

建议数据结构：

```ts
type GravityMove = {
  pieceId: string;
  oldRow: number;
  newRow: number;
};
```

建议接口：

```ts
function canPieceFallOneRow(piece: Piece): boolean {
  if (piece.row + 1 >= GRID_ROWS) return false;

  const occupancy = getOccupancyIgnoring(piece.id);
  const targetRow = piece.row + 1;

  for (let col = piece.col; col < piece.col + piece.length; col++) {
    if (occupancy[targetRow][col] !== null) return false;
  }

  return true;
}

function settleGravityUntilStable(): GravityMove[] {
  const moves: GravityMove[] = [];
  let moved = true;

  while (moved) {
    moved = false;
    const piecesByRowDesc = [...pieces.values()].sort((a, b) => b.row - a.row);

    for (const piece of piecesByRowDesc) {
      if (!canPieceFallOneRow(piece)) continue;

      const oldRow = piece.row;
      piece.row += 1;
      moves.push({ pieceId: piece.id, oldRow, newRow: piece.row });
      moved = true;
    }
  }

  return moves;
}
```

注意：满行消除后不再只做“整行压缩”。由于 piece 是横向长条，必须按每个 piece 的完整 footprint 独立判断是否能继续下落。

---

## 8. 底部新行与下一行预览

### 8.1 下一行预览

底部横条 UI 的意义已确认：它是**下一行预览**，不是 icon 队列。

玩家在每一步操作前，应能看到下一次将从底部推入的已预生成随机行。

### 8.2 预览规则

- 游戏开始时生成一条完整的 `nextRowPieces`。
- 实际代码可以直接复用 `nextRowPieces`：其中包含 `kind`、`col`、`length` 等完整数据。
- UI 层从 `nextRowPieces` 派生 `NextRowPreview`，只显示 `col` 和 `length`。
- 每次有效移动并完成清除后，将当前 `nextRowPieces` 插入底部。
- 插入后立即生成新的 `nextRowPieces`，并刷新下一回合的阴影预览。
- 预览必须和下一次实际插入的新行完全一致：每一段的 `col` 和 `length` 都要一致。
- 预览使用几条半透明横向阴影 / ghost bars，隐藏具体食材类型也可以。
- 预览使用原创视觉样式，不复制原 UI。

```ts
export type NextRowPreviewSegment = {
  col: number;
  length: 1 | 2 | 3 | 4;
};

export type NextRowPreview = NextRowPreviewSegment[];

function getNextRowPreview(nextRowPieces: Piece[]): NextRowPreview {
  return nextRowPieces.map(piece => ({
    col: piece.col,
    length: piece.length,
  }));
}
```

### 8.3 插入规则

每次有效移动后：

1. 当前棋盘所有行整体上移一格。
2. 原 `row 0` 的内容如果被推出棋盘，则触发失败。
3. 当前 `nextRowPieces` 被放入 `row 9`。
4. 插入完成后调用 `settleGravityUntilStable()`。
5. 然后检查满行并处理所有 `clear + settle` 连锁。
6. 最后生成新的 `nextRowPieces` 供下一回合显示。

伪代码：

```ts
function shiftUpAndInsertBottom(nextRowPieces: Piece[]): OverflowResult {
  if (rowHasAnyPiece(0)) {
    return { overflow: true };
  }

  for (const piece of pieces) {
    piece.row -= 1;
  }

  for (const piece of nextRowPieces) {
    addPiece({ ...piece, row: GRID_ROWS - 1 });
  }

  return { overflow: false };
}
```

### 8.4 关于消除和插入的时机

已确认：有效移动后先执行全局重力 settle，再检查并处理消除连锁，再上推棋盘并插入下一行。

最终顺序：

```text
移动 -> 重力 settle -> 清行 -> 重力 settle -> 连锁清行/settle
-> 上推棋盘并插入下一行 -> 重力 settle -> 清行 -> 重力 settle -> 连锁清行/settle
```

其中“上推棋盘并插入下一行”必须使用回合开始时 UI 已展示的 `nextRowPieces`，不得在插入瞬间重新随机。

---

## 9. 随机行生成

### 9.1 目标

随机行负责制造持续压力，同时也要给玩家留出可解空间。

### 9.2 生成要求

一条新行由多个横向长条 piece 组成：

- 每次生成的是即将进入 `row 9` 的若干 `Piece`。
- 每个 piece 的 `length` 只能是 1 / 2 / 3 / 4。
- Piece 不能互相重叠。
- Piece 必须完全在 8 列内。
- 总占用格数由难度控制。
- 新行可以有空格。
- 可混入资源块。
- 可混入硬块。
- 应尽量避免生成完全不可玩的死局。
- 不要生成普通三消式单格 icon 队列。

### 9.3 难度配置

```ts
export type DifficultyConfig = {
  minOccupiedCells: number;
  maxOccupiedCells: number;
  lengthWeights: Record<number, number>;
  collectableChance: number;
  hardChance: number;
  scoreMultiplier: number;
  moveCost: number;
};
```

建议曲线：

```text
0–99 步：
- 占用 2–4 格
- moveCost = 1
- multiplier = 1.0
- 资源概率低
- 硬块概率 0

100–299 步：
- 占用 3–5 格
- moveCost = 2
- multiplier = 1.2
- 资源概率中低
- 硬块概率低

300–699 步：
- 占用 4–6 格
- moveCost = 2
- multiplier = 1.4
- 资源概率中
- 硬块概率中低

700–799 步：
- 占用 5–7 格
- moveCost = 3
- multiplier = 1.65
- 资源概率中高
- 硬块概率中

800+ 步：
- 占用 5–7 格
- moveCost = 3
- multiplier = 1.8
- 资源概率高
- 硬块概率中高
```

### 9.4 长度权重建议

早期：

```ts
{ 1: 40, 2: 35, 3: 20, 4: 5 }
```

中期：

```ts
{ 1: 30, 2: 35, 3: 25, 4: 10 }
```

后期：

```ts
{ 1: 25, 2: 30, 3: 30, 4: 15 }
```

---

## 10. 计分系统

### 10.1 基础公式

```ts
scoreGain = Math.round(BASE_SCORE_PER_ROW * multiplier * clearedRowCount);
```

默认：

```ts
const BASE_SCORE_PER_ROW = 240;
```

### 10.2 示例

- 1 行 × 1.0 = 240
- 2 行 × 1.0 = 480
- 1 行 × 1.65 = 396
- 2 行 × 1.65 = 792
- 4 行 × 1.7 = 1632

### 10.3 多行反馈

```text
1 行：普通消除
2 行：Combo 文案 + 更强闪光
3 行：Large Combo + 更大分数弹窗
4 行及以上：Super Clear + 屏幕轻微震动
```

UI 文案必须原创，不要使用原游戏文案。

### 10.4 连续消除

MVP 不强制做连续回合 streak。

可选 v1.1：

- 连续多个回合都有消除时，增加小额 streak bonus。
- 超过 3 次连续消除，给额外资源或音效升级。

---

## 11. 体力系统

### 11.1 基础规则

- 玩家初始体力：100
- 最大体力：100
- 每次有效移动消耗体力
- 体力消耗随步数和难度增长
- 无效拖动不消耗体力
- 原地松手不消耗体力

### 11.2 体力不足

体力不足时：

- 不直接 Game Over。
- 禁止执行新的有效移动。
- 显示简单提示，例如“炭火不足”。
- 玩家可等待恢复、使用道具或重开。

MVP 可不做自然恢复。

### 11.3 体力恢复与体力罐

已确认：可以先按前述方案实现。

MVP：

- 暂不实现自动恢复。
- 暂不实现体力罐。

v1.1：

- 随时间恢复体力。
- 体力满后额外恢复进入体力罐。
- 体力罐需要手动取出。
- 罐满后不再额外恢复。

---

## 12. 资源与任务系统

### 12.1 资源块

资源块是棋盘上的一种单格 collectable token。

规则：

- 资源块占用一个格子。
- 资源块不可主动拖动。
- 被满行消除时自动收集。
- 收集后飞向任务 UI。

### 12.2 任务目标

MVP 使用一个简单任务：

```ts
const TASK_GOAL = 12;
```

```ts
taskProgress += collectedTokenCount;
```

达到目标后触发奖励。

### 12.3 奖励

MVP 奖励三选一即可，建议先用：

```text
+10 energy
```

或者：

```text
+1000 score
```

不要做复杂角色成长、艺人魅力、榜单冲榜或商店补给。

---

## 13. 道具系统

### 13.1 道具是否触发新行

已确认：道具使用后**不生成新行**，但可以触发一次清行检查。

### 13.2 道具是否消耗体力

默认规则：

- 道具不消耗体力。
- 道具有自己的次数或冷却。

### 13.3 切分工具

原创名建议：`Fragment Tool`。

规则：

- 选择一个长度大于 1 的非硬块。
- 将该块拆成对应数量的长度 1 小块。
- 拆分后小块仍占据原来的格子。
- 硬块不受影响。
- 资源块不需要切分。
- 使用后调用 `settleGravityUntilStable()`。
- 使用后检查是否出现满行。
- 如果清行后又发生重力下落并形成满行，继续 `clear + settle`。
- 不插入下一行。

伪代码：

```ts
function useFragmentTool(pieceId: string) {
  const piece = board.getPiece(pieceId);
  if (!piece || piece.hard || piece.length <= 1) return false;

  board.removePiece(piece.id);

  for (let i = 0; i < piece.length; i++) {
    board.addPiece({
      id: idFactory.next(),
      row: piece.row,
      col: piece.col + i,
      length: 1,
      kind: piece.kind,
      draggable: true,
    });
  }

  animateGravity(board.settleGravityUntilStable());
  resolveClearAndSettleChain("after_tool");
  return true;
}
```

### 13.4 按类型清除工具

原创名建议：`Sweep Tool`。

规则：

- 玩家选择某一个 `IngredientKind`。
- 清除棋盘上所有同类型的非硬块。
- 硬块不受影响。
- 资源块是否可被清除由配置决定，默认不清除资源块。
- 使用后调用 `settleGravityUntilStable()`。
- 使用后检查是否出现满行。
- 如果清行后又发生重力下落并形成满行，继续 `clear + settle`。
- 不插入下一行。

### 13.5 硬块规则

已确认：硬块 / 特殊罐类块对切分工具和按类型清除工具无效。

默认：

- 硬块不能被工具清除。
- 硬块可以被满行消除。
- 硬块占格。
- 硬块通常不可拖动。

---

## 14. 胜负条件

### 14.1 胜利条件

已确认：没有固定胜利条件。

主模式是 Endless Mode：

- 没有 Win。
- 玩家目标是尽量高分、更多步数、更高资源收集。

### 14.2 失败条件

核心失败：

- 每次插入底部新行前，棋盘整体上移。
- 如果任何已有块从顶部被推出，进入 Lose。

也可以实现为：

```ts
if (rowHasAnyPiece(0) && needShiftUp) {
  lose();
}
```

### 14.3 非失败暂停

以下情况不直接失败：

- 体力不足
- 暂时没有好走法
- 任务未完成

---

## 15. 状态机

```ts
export type GameStatus =
  | "menu"
  | "playing"
  | "resolving"
  | "paused"
  | "reward"
  | "energy_blocked"
  | "lose";
```

### 15.1 menu

进入条件：

- 游戏首次加载
- 从失败界面返回

显示：

- 原创游戏标题
- “开烤”按钮
- 简短规则说明

操作：

- 开烤

跳转：

- `menu -> playing`

### 15.2 playing

进入条件：

- 新局开始
- 回合结算完成
- 奖励领取后返回

显示：

- 棋盘
- 分数
- 步数
- 倍率
- 体力
- 任务进度
- 下一行预览
- 道具按钮，如果已启用

操作：

- 拖动块
- 使用道具
- 暂停

跳转：

- `playing -> resolving`
- `playing -> paused`
- `playing -> energy_blocked`

### 15.3 resolving

进入条件：

- 完成有效移动
- 使用道具后需要结算

显示：

- 吸附动画
- 清行动画
- 重力下落动画
- 分数弹窗
- 资源飞行动画
- 底部新行推入动画

操作：

- 禁止拖动

跳转：

- `resolving -> playing`
- `resolving -> reward`
- `resolving -> lose`

### 15.4 paused

进入条件：

- 点击暂停

显示：

- Resume
- Restart
- Menu

跳转：

- `paused -> playing`
- `paused -> menu`

### 15.5 reward

进入条件：

- 任务进度达成

显示：

- 奖励弹窗
- 领取按钮

跳转：

- `reward -> playing`

### 15.6 energy_blocked

进入条件：

- 玩家体力不足以执行移动

显示：

- 体力不足提示
- 可选恢复按钮
- Restart

跳转：

- `energy_blocked -> playing`，体力恢复后
- `energy_blocked -> menu`

### 15.7 lose

进入条件：

- 上推时顶部溢出

显示：

- 最终分数
- 存活步数
- 清除行数
- 收集资源数
- Restart
- Menu

跳转：

- `lose -> playing`
- `lose -> menu`

---

## 16. 手感与反馈

### 16.1 操作反馈

要求：

- 拖动要跟手。
- 只能横向移动。
- 松手后吸附清晰。
- 无效位置回弹。
- 可移动范围应直观。
- 下一行预览应始终可见。

### 16.2 动画节奏

建议时长：

```ts
const SNAP_DURATION_MS = 100;
const CLEAR_FLASH_MS = 220;
const GRAVITY_DROP_MS = 180;
const SCORE_POPUP_MS = 500;
const SHIFT_UP_MS = 220;
const RESOURCE_FLY_MS = 450;
```

推荐结算节奏：

```text
吸附 0.1s
清行闪光 0.22s
重力下落 0.18s
分数弹出 0.5s
新行上推 0.22s
```

### 16.3 爽感来源

- 一拖刚好补满一行
- 多行同时清除
- 清除后上方块下落造成二次整理机会
- 分数大数字弹出
- 资源块飞向 UI
- 下一行预览带来的提前规划
- 越到后期倍率越高、风险越大

### 16.4 紧张感来源

- 每次有效移动都会插入已预览的新行，并生成下一条预览
- 棋盘持续向上推
- 顶部溢出即失败
- 体力逐渐消耗
- 下一行预览会诱导玩家提前布局

### 16.5 音效

已确认：音效可以自行原创配置。

MVP 可使用简单原创音效或合成音，不使用任何原游戏音频。

建议：

- 拖动开始：轻 click
- 吸附：soft snap
- 满行清除：clean whoosh
- 多行清除：rising chime
- 资源收集：small sparkle
- 新行推入：mechanical slide
- 体力不足：soft error beep
- 失败：low thud

---

## 17. UI 规格

### 17.0 UI source of truth

本项目 UI 必须严格参考 `/docs/reference` 下的 5 张原创设计样图：

- `ui-01-gameplay.png`
- `ui-02-home.png`
- `ui-03-reward.png`
- `ui-04-pause.png`
- `ui-05-result.png`

这些样图是当前项目的 UI/UX source of truth。实现时必须尽量 1:1 还原其构图、信息层级、面板质感、按钮风格、暖色烧烤主题、木质 / 火焰 / 奶油色卡片风格，以及奖励弹窗、暂停弹窗、结算页的整体样式。

禁止继续使用 generic UI、科技仓库主题、纯色矩形面板、默认浏览器字体感、普通三消 icon board 或 icon 队列式“下一个”。

### 17.1 主界面布局

竖屏 9:16 优先。

主 gameplay 画面必须按 `ui-01-gameplay.png` 的信息层级实现：

1. 顶部标题 / 货币 / 功能按钮布局。
2. 狗狗厨师吉祥物区域。
3. 目标分数气泡。
4. 右侧关卡 / 段位 / 倍率 / 得分卡。
5. 任务条。
6. 能量条。
7. 双工具按钮。
8. 8×10 主棋盘。
9. 棋盘下方“下一个”阴影预览栏。
10. 底部返回 / 商店 / 导航按钮。

### 17.2 HUD 内容

必须显示：

- Score
- Steps
- Multiplier
- Energy
- Task Progress
- Next Row Preview

MVP 可选显示：

- Clear count
- Best score
- Tool charges

### 17.3 下一行预览 UI

要求：

- 位于棋盘下方或接近底部。
- 显示下一行块的列位置和长度。
- 使用几条半透明横向阴影 / ghost bars。
- 每条阴影都有 `col` 和 `length`，且 `length` 只能是 1 / 2 / 3 / 4。
- 阴影的 `col` 和 `length` 必须和下一次实际插入的新行一致。
- 可以隐藏具体食材类型，不要展示成普通食材 icon 队列。
- 尺寸可比真实棋盘行更小。
- 插入底部时，预览条中的内容应和实际生成行一致。

### 17.4 原创 UI 风格

必须：

- 还原 5 张样图中的暖色烧烤主题、木质背景、火焰氛围、奶油色厚描边卡片、金橙色大标题和圆角厚描边按钮
- 保持样图的信息层级和按钮质感
- 使用非默认字体感的标题和按钮字形，可以通过描边、阴影、加粗、颜色层次实现
- 横向长条食材 piece
- 清晰描边
- 轻微烤火、木炭、金属烤盘或餐车感反馈
- 原创图标

禁止：

- 继续使用 generic UI
- 使用科技仓库主题
- 用纯色矩形代替样图里的木质 / 奶油面板
- 使用默认浏览器字体感
- 使用外部参考游戏的食物图标、角色头像、按钮、弹窗、文案、音效或素材
- 把主棋盘做成满屏单格 icon board
- 把下一行做成普通 icon 队列

---

## 18. MVP 范围

### 18.1 MVP 必须实现

1. 8×10 棋盘。
2. 新开局只生成 2 行初始食材，通常位于 `row 8` 和 `row 9`。
3. 横向长条食材 piece，长度只能是 1 / 2 / 3 / 4。
4. 玩家只能横向拖动 piece。
5. 合法移动检测：不能越界、不能重叠。
6. 松手吸附到格子。
7. 任意 board mutation 后调用 `settleGravityUntilStable()`。
8. 满行检测。
9. 满行消除。
10. 满行消除后继续全局重力 settle。
11. 重力下落形成新满行时继续 `clear + settle` 连锁。
12. 每次有效移动消耗体力。
13. 每次有效移动后上推棋盘并插入已预览的新行。
14. 插入后重力 settle，再处理清行连锁。
15. 插入后生成新的下一行预览。
16. 顶部溢出失败。
17. 分数、步数、倍率。
18. 下一行预览 UI。
19. 资源块收集任务。
20. Restart。
21. 按 5 张 UI 样图实现原创占位美术、面板和弹窗风格。
22. 原创音效。

### 18.2 MVP 暂时不要做

1. 商店。
2. 付费礼包。
3. 登录。
4. 后端。
5. 排行榜。
6. 角色养成。
7. 复杂剧情。
8. 体力罐。
9. 复杂自动恢复。
10. 关卡模式。

### 18.3 MVP+ 可做

1. 切分工具。
2. 按类型清除工具。
3. 硬块。
4. 更完整音效。
5. 更强 combo 特效。
6. 种子随机与测试模式。
7. 移动端适配优化。

---

## 19. 推荐技术栈

建议使用：

```text
Vite + TypeScript + Phaser 3
```

原因：

- Phaser 适合 2D 棋盘、拖拽、动画和状态机。
- TypeScript 方便定义棋盘、块、配置和系统边界。
- Vite 启动快，适合原型迭代。

运行命令：

```bash
npm install
npm run dev
npm run build
```

如配置测试：

```bash
npm test
```

---

## 20. 项目结构

推荐结构：

```text
/src
  main.ts

  /config
    gameConfig.ts
    difficultyConfig.ts

  /models
    BoardModel.ts
    PieceModel.ts
    GameState.ts

  /systems
    InputController.ts
    TurnResolver.ts
    RowClearSystem.ts
    GravitySystem.ts
    RowSpawner.ts
    ScoreSystem.ts
    EnergySystem.ts
    DifficultySystem.ts
    TaskSystem.ts
    ToolSystem.ts
    AudioSystem.ts

  /render
    BoardRenderer.ts
    PieceRenderer.ts
    EffectsRenderer.ts
    UIRenderer.ts
    PreviewRenderer.ts

  /scenes
    BootScene.ts
    MenuScene.ts
    GameScene.ts
    UIScene.ts

  /utils
    GridMath.ts
    SeededRandom.ts
    IdFactory.ts
```

如果第一轮想更快：

```text
/src
  main.ts
  gameConfig.ts
  BoardModel.ts
  GameScene.ts
```

但核心逻辑必须保持可拆分，后续再重构。

---

## 21. 核心模块规格

### 21.1 BoardModel

职责：

- 保存 pieces。
- 生成 occupancy map。
- 判断移动是否合法。
- 移动 piece。
- 检测满行。
- 清除满行。
- 判断 piece 是否可下落。
- 让棋盘 settle 到稳定状态。
- 插入底部下一行。
- 检查溢出。

接口建议：

```ts
class BoardModel {
  readonly rows = 10;
  readonly cols = 8;

  pieces: Map<string, Piece>;

  getOccupancy(): (string | null)[][];
  getPiece(pieceId: string): Piece | undefined;
  canMovePieceTo(pieceId: string, targetCol: number): boolean;
  movePiece(pieceId: string, targetCol: number): boolean;
  canPieceFallOneRow(pieceId: string): boolean;
  settleGravityUntilStable(): GravityMove[];
  getFullRows(): number[];
  clearRows(rows: number[]): ClearResult;
  shiftUpAndInsertBottom(nextRowPieces: Piece[]): OverflowResult;
  hasAnyPieceInRow(row: number): boolean;
  reset(): void;
}
```

```ts
export type GravityMove = {
  pieceId: string;
  oldRow: number;
  newRow: number;
};
```

### 21.2 RowClearSystem

职责：

- 找出满行。
- 移除满行对象。
- 返回清除数量、资源数量、被清除 piece id。

```ts
export type ClearResult = {
  clearedRows: number[];
  clearedRowCount: number;
  collectedTokens: number;
  removedPieceIds: string[];
};
```

### 21.3 GravitySystem

职责：

- 在任意 board mutation 后让所有可下落 piece 继续下落。
- 按从下到上的顺序处理 piece。
- 使用完整 footprint 判断每个 piece 是否可以下落一格。
- 持续循环直到棋盘稳定。
- 更新所有 piece 的 row。

```ts
class GravitySystem {
  settleGravityUntilStable(board: BoardModel): GravityMove[];
}
```

### 21.4 RowSpawner

职责：

- 根据 step 和 difficulty 生成下一行。
- 生成结果存为 `nextRowPieces`，用于 UI 阴影预览和之后插入底部。
- 生成 row 9 的若干横向 piece，不生成普通三消式单格 icon 队列。

```ts
class RowSpawner {
  generateBottomRow(step: number): Piece[];
}
```

要求：

- 生成的 row pieces 的 `row` 可以先设为 `9` 或 `-1`，插入时再规范化。
- 每个 piece 的 `length` 只能是 1 / 2 / 3 / 4。
- 不得重叠。
- 不得越界。
- 总占用格数按难度配置。
- 新行可以保留空格。
- 支持 seeded random。

### 21.5 TurnResolver

职责：

- 统一处理一次有效移动后的完整流程。
- 负责状态锁定、动画等待、结算顺序。

```ts
class TurnResolver {
  async resolveMove(pieceId: string, targetCol: number): Promise<void>;
  async resolveToolUse(toolResult: ToolResult): Promise<void>;
  private async resolveClears(reason: ClearReason): Promise<ClearResult>;
}
```

### 21.6 ScoreSystem

```ts
class ScoreSystem {
  calculateClearScore(step: number, clearedRowCount: number): number;
  getMultiplier(step: number): number;
  addScore(amount: number): void;
}
```

### 21.7 EnergySystem

```ts
class EnergySystem {
  current: number;
  max: number;

  canAfford(step: number): boolean;
  consumeForStep(step: number): void;
  add(amount: number): void;
}
```

### 21.8 InputController

职责：

- pointer down 判断选中 piece。
- 计算可移动范围。
- pointer move 更新预览。
- pointer up 提交移动。
- resolving 状态禁用输入。

### 21.9 PreviewRenderer

职责：

- 从 `state.nextRowPieces` 派生并渲染下一行阴影预览。
- 只显示每段的 `col` 和 `length`，不需要暴露具体 `kind`。
- 使用半透明横向 ghost bars，不显示普通食材 icon 队列。
- 与 `state.nextRowPieces` 保持一致。
- 当下一行被插入棋盘后，播放过渡动画。

### 21.10 AudioSystem

职责：

- 播放原创音效。
- 不加载任何原游戏音频。
- MVP 可使用 WebAudio 生成简单 tone。

---

## 22. 配置项

```ts
export const GAME_CONFIG = {
  cols: 8,
  rows: 10,

  cellSize: 56,
  cellGap: 4,

  initialGeneratedRows: 2,
  initialEnergy: 100,
  maxEnergy: 100,

  baseScorePerRow: 240,

  taskGoal: 12,

  spawnAfterValidMove: true,
  clearAfterMove: true,
  clearAfterSpawn: true,
  settleAfterInit: true,
  settleAfterMove: true,
  settleAfterClear: true,
  settleAfterSpawn: true,
  settleAfterTools: true,

  showNextRowPreview: true,

  enableTools: false,
  enableShop: false,
  enableCharacterMeta: false,
  enableLeaderboard: false,

  toolConsumesEnergy: false,
  toolSpawnsBottomRow: false,

  collectableTokensDraggable: false,
  hardCratesAffectedByTools: false,
  hardCratesClearedByFullRow: true,
};
```

---

## 23. 第一轮开发任务列表

### Milestone 1：核心闭环

1. 创建 Vite + TypeScript + Phaser 3 项目。
2. 建立 `GAME_CONFIG`。
3. 实现 `Piece`、`BoardModel`、`GameState`。
4. 渲染 8×10 棋盘。
5. 新开局只生成 2 行初始食材，并在初始化后 settle。
6. 渲染原创横向长条食材 piece。
7. 实现横向拖动。
8. 实现可移动范围和碰撞检测。
9. 实现松手吸附和非法回弹。
10. 实现 `settleGravityUntilStable()`。
11. 实现有效移动后的重力 settle。
12. 实现满行检测。
13. 实现满行消除。
14. 实现清除后的重力 settle 和清行连锁。
15. 实现分数、步数、倍率。
16. 实现下一行预览。
17. 实现有效移动后上推棋盘并插入下一行。
18. 实现插入下一行后的重力 settle 和清行连锁。
19. 实现顶部溢出失败。
20. 实现 Restart。

### Milestone 2：资源与反馈

1. 实现资源块。
2. 实现资源块清除后收集。
3. 实现任务进度 `0 / 12`。
4. 实现奖励 `+10 energy` 或 `+1000 score`。
5. 实现分数弹窗。
6. 实现行清除闪光。
7. 实现重力下落动画。
8. 实现新行推入动画。
9. 实现原创音效。

### Milestone 3：道具与难度

1. 实现难度曲线。
2. 实现切分工具。
3. 实现按类型清除工具。
4. 实现硬块。
5. 实现道具不触发新行。
6. 实现道具后清行检查。
7. 实现更强 combo 反馈。
8. 实现 seeded random 测试模式。

---

## 24. 手动验收清单

### 24.1 启动与基础

- [ ] `npm install` 成功。
- [ ] `npm run dev` 成功。
- [ ] 游戏能在浏览器打开。
- [ ] 能进入新游戏。
- [ ] 棋盘为 8×10。
- [ ] 坐标 row/col 逻辑正确。
- [ ] 新开局只生成 2 行初始食材，通常位于 `row 8` 和 `row 9`。
- [ ] 新开局不出现 4 行、5 行或半屏食材。
- [ ] 初始化后调用 `settleGravityUntilStable()`。

### 24.2 拖动

- [ ] 块只能横向拖动。
- [ ] 块不能上下移动。
- [ ] 块不能越界。
- [ ] 块不能重叠。
- [ ] 松手后吸附到格子。
- [ ] 无效释放会回弹。
- [ ] 原地释放不消耗体力。
- [ ] resolving 时不能继续拖动。

### 24.3 消除与重力

- [ ] 所有普通食材默认受重力影响。
- [ ] 有效横向移动后会调用 `settleGravityUntilStable()`。
- [ ] 只要 piece 下方完整 footprint 为空，它会继续下落。
- [ ] 如果 footprint 下方任意格被占用，该 piece 不会下落。
- [ ] Piece 下落时作为整体移动，不会拆开。
- [ ] 稳定状态下没有任何 piece 可以继续向下落一格。
- [ ] 任意一行 8 格填满会消除。
- [ ] 一次多行填满会全部消除。
- [ ] 消除后会调用 `settleGravityUntilStable()`。
- [ ] 消除后的下落位置按 piece footprint 正确计算。
- [ ] 重力下落后又形成满行时会继续 `clear + settle`。
- [ ] 清除资源块会增加任务进度。

### 24.4 新行与预览

- [ ] 游戏开始时已有下一行预览。
- [ ] 下一行预览显示为半透明横向 ghost bars。
- [ ] 每条 ghost bar 的 `col` 和 `length` 都和 `nextRowPieces` 一致。
- [ ] 每次有效移动后，棋盘整体上移并将预览行插入底部。
- [ ] 插入底部行后会调用 `settleGravityUntilStable()`。
- [ ] 插入底部行后如果形成满行，会继续 `clear + settle`。
- [ ] 插入后生成新的下一行预览。
- [ ] 预览内容和实际插入内容一致。

### 24.5 分数与体力

- [ ] 有效移动消耗体力。
- [ ] 无效移动不消耗体力。
- [ ] 单行消除加分正确。
- [ ] 多行消除分数按行数放大。
- [ ] 步数提高后倍率提高。
- [ ] 体力不足时不能继续移动。

### 24.6 失败与重开

- [ ] 棋盘上推导致顶部溢出时进入 Lose。
- [ ] Lose 显示最终分数和步数。
- [ ] Restart 会重置棋盘、分数、步数、体力、任务和预览。

### 24.7 UI 视觉还原

- [ ] UI 以 `/docs/reference` 下 5 张原创样图为 source of truth。
- [ ] 整体为竖屏 9:16 构图。
- [ ] 主界面具有暖色烧烤主题、木质背景、奶油色卡片、金橙标题和圆角厚描边按钮。
- [ ] gameplay 画面包含顶部标题 / 货币 / 功能按钮布局、狗狗厨师吉祥物区域、目标分数气泡、右侧关卡 / 段位 / 倍率 / 得分卡、任务条、能量条、双工具按钮、8×10 主棋盘、下一个阴影预览栏和底部返回 / 商店 / 导航按钮。
- [ ] home、reward、pause、result 画面整体构图和面板风格贴近对应样图。
- [ ] 未使用 generic UI、科技仓库主题、纯色矩形面板或默认浏览器字体感。
- [ ] 主棋盘不是普通三消 icon board。
- [ ] 下一个不是 icon 队列。

---

## 25. 自动测试建议

优先测试纯逻辑，不依赖 Phaser 渲染。

建议用 Vitest。

测试项：

```text
BoardModel.canMovePieceTo:
- 合法水平移动返回 true
- 越界返回 false
- 重叠返回 false
- 不可拖动 piece 返回 false

BoardModel.getFullRows:
- 空行不满
- 7/8 不满
- 8/8 满
- 多行同时满

BoardModel.clearRows:
- 正确移除满行 piece
- 正确返回 collectedTokens

GravitySystem.settleGravityUntilStable:
- canPieceFallOneRow 在完整 footprint 为空时返回 true
- canPieceFallOneRow 在 footprint 任意格被占用时返回 false
- settleGravityUntilStable 按从下到上的顺序处理 piece
- settleGravityUntilStable 会持续下落直到没有 piece 可继续下落
- settleGravityUntilStable 返回 oldRow/newRow 供动画使用

RowSpawner.generateBottomRow:
- 不越界
- 不重叠
- 占用格数在配置范围内
- 生成的 piece length 永远只在 1 / 2 / 3 / 4 内

shiftUpAndInsertBottom:
- 所有 piece row -= 1
- `nextRowPieces` 插入 row 9
- row 0 有内容时上推触发 overflow

Game initialization:
- 初始棋盘只生成 2 行
- 初始 piece 通常位于 row 8 和 row 9
- 初始化后调用 settleGravityUntilStable

ScoreSystem:
- 1 行 x1.0 = 240
- 2 行 x1.0 = 480
- 1 行 x1.65 = 396
- 4 行 x1.7 = 1632
```

---

## 26. 实现注意事项

### 26.1 不要把渲染当成真实状态

真实棋盘状态必须来自 `BoardModel`，不要从 sprite 位置反推逻辑。

### 26.2 动画期间锁输入

所有清行、下落、上推、资源飞行动画期间必须禁止玩家拖动。

### 26.3 预览行要可复现

`nextRowPieces` 必须先生成并存入 state，UI 只从它派生阴影预览。不能在插入瞬间重新随机，否则 UI 预览会和实际插入不一致。

### 26.4 任意 mutation 后都要刷新 occupancy 并 settle

每次棋盘发生 mutation 后都需要重新构建 occupancy map，并调用 `settleGravityUntilStable()` 直到稳定。

必须调用 `settleGravityUntilStable()` 的地方：

- 初始化棋盘后
- 有效横向移动后
- 满行消除后
- 插入下一行并上推后
- Fragment Tool 后
- Sweep Tool 后

### 26.5 道具不应破坏回合节奏

道具使用后只做：

```text
工具效果 -> 重力 settle -> 检查清行 -> 重力 settle -> 连锁 clear/settle -> 更新 UI
```

不要：

```text
工具效果 -> 插入新行
```

---

## 27. 默认原创命名建议

项目代号：

- Ember Rows
- Grill Shift
- Sizzle Line
- Coal Grid
- Skewer Slide

建议默认：`Ember Rows`。

道具名：

- Fragment Tool：切分工具
- Sweep Tool：清除类型工具
- Stabilizer：防溢出辅助，可后续做

资源名：

- Ember Token
- Spice Chip
- Heat Point

UI 文案：

- 开烤
- 炙烤值
- 步数
- 能量
- 下一排
- 任务
- Restart
- Game Over

以上均为原创占位，可后续再替换。即使采用烧烤主题，也不能复刻参考视频 / 截图中的角色、美术、UI、音效、文案或素材。

---

## 28. 当前已确认规则汇总

1. `/docs/reference` 下 5 张原创样图是 UI/UX source of truth，必须尽量 1:1 还原。
2. 禁止继续使用 generic UI、科技仓库主题、纯色矩形面板、默认浏览器字体感、普通三消 icon board 或 icon 队列式“下一个”。
3. `INITIAL_GENERATED_ROWS = 2`。
4. 新开局只生成 2 行初始食材，通常位于 `row 8` 和 `row 9`，初始化后调用 `settleGravityUntilStable()`。
5. 所有食材 `piece.length` 只能是 1 / 2 / 3 / 4，不允许 length 5 或更长。
6. 所有普通食材默认受重力影响。
7. 重力方向向下，`row` index 增大。
8. 只有当 piece 下方完整 footprint 为空时，该 piece 才能作为整体下落一格。
9. 任意 board mutation 后都必须调用 `settleGravityUntilStable()`，直到棋盘稳定。
10. 满行消除后必须继续重力 settle。
11. 有效移动后先重力 settle，再清行并处理所有 `clear + settle` 连锁，再上推棋盘并插入已预览的新行。
12. 插入下一行并上推后必须重力 settle，再检查清行并处理所有连锁。
13. 资源块占格，不可主动拖动，被满行消除时收集。
14. 硬块 / 特殊块对两个道具无效。
15. 道具使用后不触发新行，但会触发 `settle + clear + settle`。
16. 体力恢复和体力罐可以放到后续版本。
17. 随机行概率表可先按本文建议实现，后续用更多录屏校准。
18. 主模式没有固定胜利条件，是无尽冲分。
19. 底部横条是下一行预览。
20. 音效可以自行原创配置。

---

## 29. Codex 工作要求

当 coding agent 实现本规格时：

1. 先实现核心玩法闭环，不要先做美术和运营系统。
2. 每次改动后尽量运行 build/test。
3. 不要引入原游戏素材。
4. 不要扩展到登录、支付、排行榜、后端。
5. 如果发现规则冲突，优先遵守本文“当前已确认规则汇总”。
6. 如果需要临时简化，必须在回复中说明简化点。
7. 输出结果时说明：
   - 改了什么
   - 怎么运行
   - 哪些验收项已完成
   - 哪些功能未实现
   - 有哪些已知问题
