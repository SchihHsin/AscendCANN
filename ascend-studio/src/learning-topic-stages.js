import { LEARNING_NODES } from "./learning-data.js";
import { buildHomeLearningPlan } from "./composition-learning-path.js";

// Each map step becomes a stage in the same editable tree as the image exercise.
const lessons = {
  "launch-contract": ["对照核函数签名", "按顺序列出输入、输出与 Tiling 指针", "检查启动配置", "核对 blockDim、stream 与形参"],
  "launch-boundary": ["计算最后一个偏移", "按起始索引和块长求有效区间", "限制尾块读写", "剩余长度不足一块时只处理有效元素"],
  "operator-interface": ["列出输入与输出", "标注每个张量的 Shape 和 dtype", "定义计算约束", "用一组小张量写出期望结果"],
  "operator-semantics": ["明确计算公式", "从一个元素推导输出", "核对输入关系", "比较等长输入和广播条件"],
  "tiling-strategy": ["计算每核工作量", "从总长度和 blockDim 推导分配", "处理剩余元素", "用非整除长度核对最后一块"],
  "kernel-implementation": ["规划数据搬运", "区分全局内存与本地缓冲区", "连接计算与回写", "核对输入输出偏移与有效长度"],
  "compile-validation": ["检查构建产物", "核对目标芯片、工具链和编译输出", "对照参考结果", "覆盖整块、尾块和最小输入"],
  "tensor-layout": ["标注各维含义", "读出张量维度和元素类型", "推导地址偏移", "比较两种排列的访问顺序"],
  "hardware-mapping": ["拆解计算单元", "标出可并行的独立操作", "安排执行顺序", "检查数据依赖与同步位置"],
  "kernel-optimization": ["识别热点循环", "区分计算耗时与数据搬运", "对照分块方案", "保持输入一致比较耗时与精度"],
  "operator-api-mapping": ["对照参数表", "标出默认值与可选参数", "匹配计算语义", "核对广播、舍入和边界行为"],
  "operator-data-adaptation": ["核对支持范围", "检查布局与精度格式", "确认转换位置", "比较转换前后的数据与开销"],
  "operator-test-design": ["建立基准用例", "选择典型形状和已知期望输出", "扩展测试集合", "覆盖最小输入与非整除长度"],
  "precision-comparison": ["生成参考输出", "使用相同输入和计算定义", "分析偏差分布", "对照绝对误差与相对误差"],
  "edge-case-validation": ["选取临界值", "覆盖块长前后各一个元素", "检查索引范围", "确认最后一次访问不越界"],
  "ascendc-programming-basics": ["区分 Host 和 Kernel", "定位启动入口和设备侧实现", "追踪一次调用", "按参数传递顺序阅读示例"],
  "ascendc-memory-model": ["识别存储层级", "标出全局与本地缓冲区", "画出搬运路径", "追踪读取、计算和写回"],
  "ascendc-execution-model": ["划分并行工作", "明确每个核的有效范围", "检查同步依赖", "标出必须等待读写完成的位置"],
  "framework-op-interface": ["匹配框架签名", "列出输入输出与属性", "对照推导规则", "核对类型与输出形状"],
  "operator-registration": ["检查注册声明", "对应框架名称和设备实现", "核对构建目标", "确认扩展的加载方式"],
  "framework-call-validation": ["构造最小调用", "固定输入与参数", "核对输出", "与框架参考实现逐项比较"],
  "model-format": ["确认源模型", "记录导出格式与算子版本", "核查算子支持", "对照目标版本的兼容范围"],
  "model-conversion": ["读取模型签名", "记录输入名称、形状和类型", "选择转换配置", "核对模型格式和目标芯片"],
  "conversion-config": ["设置输入约束", "区分静态与动态维度", "确定转换目标", "核对工具版本和芯片型号"],
  "conversion-validation": ["检查转换日志", "定位未支持的算子或参数", "比较样例输出", "固定输入对照源模型结果"],
  "input-preprocessing": ["建立预处理顺序", "对照训练时的缩放和归一化", "检查通道顺序", "辨别 RGB、BGR 与张量布局"],
  "input-shape": ["读取输入签名", "标出批次和各空间维度", "对照实际张量", "区分固定值与动态范围"],
  "input-dtype": ["匹配元素类型", "核对精度与数值范围", "核对布局", "检查通道位置和连续性"],
  "runtime-initialization": ["核对运行环境", "确认设备与软件版本", "准备执行上下文", "梳理设备、流和模型的生命周期"],
  "inference-execution": ["组织输入缓冲区", "根据形状和类型计算字节数", "读取输出", "确认执行完成再解析结果"],
  "inference-validation": ["比较模型输出", "核对同一输入的参考结果", "记录执行耗时", "区分首次运行与稳定时延"],
  "end-to-end-inference": ["串起推理调用", "加载、准备输入、执行和读取", "检查结果", "比较参考输出并释放资源"],
  "training-data": ["检查样本与标签", "抽查一个批次的形状和分布", "测量数据等待", "比较读取、处理和计算耗时"],
  "training-flow": ["追踪一个训练步", "从前向计算到梯度更新", "保存训练状态", "核对权重、优化器和步数"],
  "forward-backward": ["计算前向损失", "确认输出与目标的对应关系", "跟踪反向梯度", "检查梯度是否存在及数值范围"],
  "optimizer-schedule": ["配置更新规则", "对照学习率与优化器参数", "观察学习率变化", "记录预热和衰减区间"],
  "parallel-strategy": ["选择切分维度", "比较数据并行与张量并行", "评估通信代价", "核对同步等待和单步吞吐"],
  "data-parallel": ["计算全局 Batch", "每卡批量 × 数据并行度 × 累积步数", "同步梯度", "定位反向计算中的 AllReduce"],
  "tensor-parallel": ["拆分权重矩阵", "比较行切分与列切分", "合并局部结果", "标出跨卡通信的数据量"],
  "communication-pattern": ["区分集合通信", "比较 AllReduce 与 AllGather", "定位通信等待", "观察计算和通信的重叠区间"],
  "fp16-bf16": ["比较数值范围", "对照指数位与尾数位", "选择计算精度", "结合硬件支持与训练稳定性"],
  "loss-scaling": ["观察梯度下溢", "对照缩放前后的小梯度", "检查溢出处理", "还原梯度并调整缩放系数"],
  "training-validation": ["比较损失曲线", "在相同样本数下对照收敛", "计算有效吞吐", "结合精度检查每秒样本数"],
  "performance-baseline": ["固定实验条件", "记录版本、输入和并行度", "建立基线", "预热后多次测量吞吐与时延"],
  "profiler-analysis": ["选取稳定区间", "避开初始化与预热阶段", "定位关键路径", "比较计算、通信与空闲时间"],
  "warmup-repeat": ["排除首次开销", "观察耗时何时进入稳定区间", "重复采样", "记录重复次数与波动范围"],
  "throughput-latency": ["计算吞吐", "按单位时间处理的样本数统计", "比较时延", "同时观察中位数和长尾"],
  "comparison-validation": ["固定对照变量", "只改变一个待验证条件", "核对差异", "将优化幅度与测量波动比较"],
  "operator-time-distribution": ["按耗时排序", "结合调用次数看累计时间", "定位关键算子", "查看热点在时间线中的位置"],
  "device-utilization": ["识别空闲区间", "标出计算单元等待的时段", "关联上下游", "核对数据供给与通信依赖"],
  "memory-access": ["估算搬运量", "统计输入、输出及临时数据", "核对访存效率", "比较连续访问与重复读取"],
  "data-pipeline": ["分解数据耗时", "区分读取、解码与预处理", "观察供给瓶颈", "对照预取前后的设备等待"],
  "performance-validation": ["比较优化收益", "在一致条件下重复采样", "复核精度", "核对输出偏差与稳定性"],
  scope: ["选定一个问题", "写下想独立完成的操作", "规定完成条件", "列出能判断结果的依据"],
  example: ["阅读示例", "标注输入、动作和输出", "独立复述", "找出仍需查阅的步骤"],
  review: ["独立尝试", "替换一个条件并预测结果", "核对差异", "记录偏差和下一次调整"],
};

function ruleSteps(item) {
  const text = item.title + " " + item.description;
  if (/environment|环境|toolkit/i.test(text)) return ["确认目标环境", "记录工具链版本和芯片型号", "对照本地配置", "检查安装版本与项目要求"];
  if (/compatibility|兼容/i.test(text)) return ["核对算子支持", "对照目标芯片与软件版本", "验证兼容范围", "用最小样例检查变更"];
  if (/validation|verification|验证/i.test(text)) return ["准备参考结果", "固定输入和参考输出", "检查数值差异", "核对形状、类型与误差范围"];
  if (/model input|inference|模型输入|推理/i.test(text)) return ["核对模型签名", "确认输入形状、布局和类型", "追溯预处理步骤", "对照导出配置与当前实现"];
  return ["提取关键条件", item.description, "核对当前实现", "记录不一致的条件与对应证据"];
}

export function stagesForPlan(plan) {
  if (plan.template === "image-input") return LEARNING_NODES.map(({ id }) => ({ id, skipped: false }));
  const steps = plan.steps?.length ? plan.steps : buildHomeLearningPlan({ prompt: plan.prompt || plan.goalTitle }).steps;
  if (!steps.length) return stagesForPlan({ template: "image-input" });
  return steps.map(item => {
    const source = item.fields?.map(field => field.title).join(" · ");
    const [first, intro, second, check] = lessons[item.id] || ruleSteps(item);
    return {
      id: item.id, title: item.title, description: item.description, source, tone: item.tone,
      steps: [
        { id: item.id + "-intro", title: first, subtitle: intro },
        { id: item.id + "-check", title: second, subtitle: check },
      ],
    };
  });
}
