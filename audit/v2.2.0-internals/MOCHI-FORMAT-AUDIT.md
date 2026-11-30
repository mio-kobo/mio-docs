# Mochi 格式与版本兼容性审计（Commit `86d3e4a7`）

## 1. 版本现状总览

在 Mio V2.2.0（`86d3e4a7`）中，**Mochi 格式最新版本为 v16**（`VersionV16 = 16`）：

| 实现组件 | 源码位置 | 编码器输出版本 | 解码器支持上限 | 关键说明 |
| --- | --- | --- | --- | --- |
| Go 参考编码/解码器 | `internal/mochi/mochi.go`, `validate.go` | `encodedVersion()` 按特性选最低版本（最高 **v16**） | **v1..v16** | 已从 v14 升级至 v16（`Version = VersionV16 = 16`） |
| Go 参考 VM | `internal/vm/vm.go` | N/A | **v1..v16** | `OpTypeConstraint` 为空操作，`OpCallTyped` 校验 `ReturnsValue` |
| WebAssembly Playground | `cmd/mio-wasm/main.go` + `internal/playground/` | Go 前端编码 | **v1..v16**（编译自 Go 参考工具链） | 不支持 V2.2 宿主/并发标准库，但解码层共用 `internal/mochi` |
| 纯 Mio 自托管编码器 | `selfhost/codegen/encoder.mio`, `compiler.mio` | `typed=hai` 写 **v16**；`compile_package` / `typed=iie` 写 **v14** | N/A | `compile_native_modules` 默认开启 `typed=hai` |
| 纯 Mio 标准库解码器 | `bunko/kiso/encoding/mochi/decode.mio` | `canonical_bytes` 按 `File.version` | **v1..v16** | `teisu VERSION: int64 = 16` |
| Native AOT Lowering | `kiso/aot/lower/lower.mio`, `lowerlinux/`, `lowerwin/` | N/A | **v1..v16** | `lowerwin`（Windows AMD64 exe）仅支持标量子集 Opcode |

> **纠正旧文档错误**：旧版 `internals/mochi.mdx` 称“Go 解码器以 v14 为上限”，该描述仅适用于历史 `v2.0.0`；在 `Mio-2.2.0`（`86d3e4a7`）源码中，Go 编码器、Go 解码器、Go VM 与纯 Mio 解码器**全部已支持到 v16**。

## 2. 二进制容器格式

所有多字节整数采用**大端字节序（Big-Endian）**，无对齐填充、无校验和或数字签名，文件末尾不允许存在任何尾随字节（`TrailingData`）。

### 2.1 公共头部与主指令流

1. **Magic Signature**：5 字节 ASCII `"MOCHI"`（`[77, 79, 67, 72, 73]`）
2. **Version**：`uint16`（`1..16`）
3. **Constant Count**：`uint32`（上限 `MaxConstants = 65,536`）
4. **Constant Table**：变长条目列表，每条以 `uint8` 类型标签起始：
   - `1`：`int64`（8 字节补码）
   - `2`：UTF-8 `string`（`uint32` 字节长度，上限 16 MiB + UTF-8 字节）
   - `3`：`float64`（8 字节 IEEE 754 binary64，**v3+**）
   - `4`：`float32`（4 字节 IEEE 754 binary32，**v10+**）
   - `5` / `8`：`int8` / `uint8`（1 字节，**v11+**）
   - `6` / `9`：`int16` / `uint16`（2 字节，**v11+**）
   - `7` / `10`：`int32` / `uint32`（4 字节，**v11+**）
5. **Global Slots**：`uint32`（上限 `MaxGlobals = 65,536`）
6. **Main Instruction Length**：`uint32`（上限 `MaxInstructionBytes = 16 MiB`）
7. **Main Instructions**：`[]uint8`（Mochi v1 在此处结束）

### 2.2 函数表（v2+）

1. **Function Count**：`uint32`（上限 `MaxFunctions = 65,536`）
2. **Function Entry**（重复 `Function Count` 次）：
   - `FunctionID`：`uint16`（必须等于函数表索引 `0..N-1`）
   - `Name Length`：`uint16`（非空，上限 `65,535`）+ UTF-8 `Name`
   - `Parameter Count`：`uint32`（上限 `65,536`）
   - `Local Count`：`uint32`（`>= Parameter Count`，上限 `65,536`）
   - `Flags`：`uint8`（bit 0 = `ReturnsValue`，其余位必须为 0）
   - **Capture Metadata（v9+）**：`uint32` 捕获数 + 重复 `{ uint8 local (0=upvalue, 1=local), uint32 index }`
   - `Instruction Length`：`uint32` + `Instructions`

## 3. 完整 Opcode 表（1..67）

| 编号 | 名称 | 操作数（宽度） | 作用 | 引入版本 |
| ---: | --- | --- | --- | ---: |
| 1 | `OpConstant` | 常量索引 (`u16`) | 压入常量表条目 | v1 |
| 2 | `OpAdd` | 无 | 加法 | v1 |
| 3 | `OpPop` | 无 | 弹出栈顶 | v1 |
| 4 | `OpSub` | 无 | 减法 | v1 |
| 5 | `OpMul` | 无 | 乘法 | v1 |
| 6 | `OpDiv` | 无 | 除法 | v1 |
| 7 | `OpNeg` | 无 | 取负 | v1 |
| 8 | `OpTrue` | 无 | 压入 `hai` | v1 |
| 9 | `OpFalse` | 无 | 压入 `iie` | v1 |
| 10 | `OpNot` | 无 | 逻辑非 | v1 |
| 11 | `OpEqual` | 无 | 相等比较 | v1 |
| 12 | `OpNotEqual` | 无 | 不等比较 | v1 |
| 13 | `OpLess` | 无 | 小于比较 | v1 |
| 14 | `OpLessEqual` | 无 | 小于等于比较 | v1 |
| 15 | `OpGreater` | 无 | 大于比较 | v1 |
| 16 | `OpGreaterEqual` | 无 | 大于等于比较 | v1 |
| 17 | `OpJump` | 目标偏移 (`u16`) | 无条件跳转 | v1 |
| 18 | `OpJumpIfFalse` | 目标偏移 (`u16`) | 条件为假跳转 | v1 |
| 19 | `OpSetGlobal` | 全局槽 (`u16`) | 写入全局变量 | v1 |
| 20 | `OpGetGlobal` | 全局槽 (`u16`) | 读取全局变量 | v1 |
| 21 | `OpNil` | 无 | 压入 `mu` | v1 |
| 22 | `OpChant` | 无 | 输出栈顶值 | v1 |
| 23 | `OpSetLocal` | 局部槽 (`u16`) | 写入局部变量 | v2 |
| 24 | `OpGetLocal` | 局部槽 (`u16`) | 读取局部变量 | v2 |
| 25 | `OpCall` | FunctionID (`u16`) | 直接调用函数 | v2 |
| 26 | `OpReturn` | 无 | 无返回值返回 | v2 |
| 27 | `OpReturnValue` | 无 | 带返回值返回 | v2 |
| 28 | `OpIntToFloat` | 无 | `int64` 转 `float64` | v4 |
| 29 | `OpFloatToInt` | 无 | `float64` 转 `int64` | v4 |
| 30 | `OpArray` | 元素数 (`u16`) | 构造数组字面量 | v5 |
| 31 | `OpIndex` | 无 | 索引读取 | v5 |
| 32 | `OpLen` | 无 | 获取字符串/数组长度 | v6 |
| 33 | `OpSetIndex` | 无 | 非空数组索引写入 | v6 |
| 34 | `OpIsNil` | 无 | 判断栈顶是否为 `mu` | v7 |
| 35 | `OpSetNullableIndex` | 无 | 可空元素数组索引写入 | v7 |
| 36 | `OpStruct` | 字段数 (`u16`) | 构造结构体 | v8 |
| 37 | `OpGetField` | 字段索引 (`u16`) | 读取结构体字段 | v8 |
| 38 | `OpEnum` | 变体号 (`u16`), 值数 (`u16`) | 构造枚举变体 | v8 |
| 39 | `OpEnumTag` | 无 | 读取枚举变体标签 | v8 |
| 40 | `OpGetEnumValue` | 载荷索引 (`u16`) | 读取枚举关联值 | v8 |
| 41 | `OpMap` | 无 | 构造空 Map | v8 |
| 42 | `OpMapGet` | 无 | 读取 Map 键 | v8 |
| 43 | `OpMapSet` | 无 | 写入 Map 键值 | v8 |
| 44 | `OpFunction` | FunctionID (`u16`) | 压入无捕获函数值 | v8 |
| 45 | `OpCallValue` | 实参数 (`u16`) | 间接调用函数值 | v8 |
| 46 | `OpClosure` | FunctionID (`u16`) | 构造带环境闭包 | v9 |
| 47 | `OpGetUpvalue` | Upvalue 索引 (`u16`) | 读取捕获变量 | v9 |
| 48 | `OpSetUpvalue` | Upvalue 索引 (`u16`) | 写入捕获变量 | v9 |
| 49 | `OpDefineLocal` | 局部槽 (`u16`) | 定义局部变量（循环内刷新） | v9 |
| 50 | `OpIntToFloat32` | 无 | `int64` 转 `float32` | v10 |
| 51 | `OpFloat32ToInt` | 无 | `float32` 转 `int64` | v10 |
| 52 | `OpFloat32ToFloat64` | 无 | `float32` 转 `float64` | v10 |
| 53 | `OpFloat64ToFloat32` | 无 | `float64` 转 `float32` | v10 |
| 54 | `OpMath` | 原语编号 (`u8`), 实参数 (`u8`) | 数学原语（1..13） | v10 |
| 55 | `OpIntegerConvert` | 目标整数类型 (`u8`) | 定宽整数显式转换（1..7） | v11 |
| 56 | `OpArrayTyped` | 元素数 (`u16`), 描述符 (`u8`) | 构造带类型描述符数组 | v12 |
| 57 | `OpArrayMake` | 元素描述符 (`u8`) | 构造定长填充数组 | v12 |
| 58 | `OpArrayWithCapacity` | 元素描述符 (`u8`) | 构造预留容量数组 | v12 |
| 59 | `OpArrayPush` | 无 | 数组尾部追加元素 | v12 |
| 60 | `OpArrayCapacity` | 无 | 获取数组容量 | v12 |
| 61 | `OpArrayReserve` | 无 | 扩容数组容量 | v12 |
| 62 | `OpArrayClone` | 无 | 浅拷贝数组 | v12 |
| 63 | `OpArrayTruncate` | 无 | 截断数组长度 | v13 |
| 64 | `OpArrayAppendAll` | 无 | 批量追加数组 | v13 |
| 65 | `OpDataConvert` | 转换编号 (`u8`) | `string` ↔ `[]uint8` 复制转换（1/2） | v14 |
| 66 | `OpTypeConstraint` | 类型描述符 (`u8`) | 声明栈顶值非空基础表示（1..17，无运行时转换） | v15 |
| 67 | `OpCallTyped` | 实参数 (`u16`), 返回标志 (`u8`) | 带返回值形状标注（`0`/`1`）的间接函数值调用 | v16 |

## 4. 在 V2.2 管线中的真实职责

在纯 Mio Native CLI 中，Mochi **不再只是 VM 的磁盘字节码**，而是**前端与 Native Lowering 之间的内存中间表示（IR Handoff）**：
- `selfhost/pipeline/compiler.mio`、`linux.mio`、`windows.mio` 均通过内存缓冲直接将 `frontend` 产出的 Mochi v16 交给 `mochi.decode`，随后进入 `types.analyze_types`（基于控制流与 `OpTypeConstraint` / `OpCallTyped` 恢复精确栈槽类型，供精确 GC 根表使用）。
- 仅当用户显式传递 `--emit=mochi` 时才将 Mochi 写入磁盘；`mio exec` 与 `mio disasm` 则作为独立入口读取磁盘 `.mochi`。
