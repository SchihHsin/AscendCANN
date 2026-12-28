// 本地交互原型使用的模拟排行榜数据，不代表站内实测或真实团队成绩。
const hardwareOptions = ['950DT', '950PR', 'A3'];
const releaseOptions = ['2.1', '2.0', '1.1'];
const taskOptions = ['official-tasks', 'Micro-official-tasks'];

const operatorSpecs = [
  { operator: 'Add', kind: '混合实现', solution: '示例融合加法 v3', average: 158.606, submitted: 50, passRate: 100, speedup: 2.42, theory: 0.84 },
  { operator: 'MatMul', kind: 'AscendC', solution: '示例分块矩阵核', average: 142.38, submitted: 48, passRate: 98, speedup: 3.16, theory: 0.79 },
  { operator: 'Softmax', kind: 'Triton', solution: '示例分段归约', average: 131.75, submitted: 44, passRate: 96, speedup: 2.08, theory: 0.73 },
  { operator: 'RmsNorm', kind: 'AscendC', solution: '示例融合归一化', average: 124.92, submitted: 40, passRate: 100, speedup: 2.61, theory: 0.81 },
  { operator: 'LayerNorm', kind: '混合实现', solution: '示例向量归一化', average: 119.48, submitted: 38, passRate: 95, speedup: 2.24, theory: 0.76 },
  { operator: 'Gelu', kind: 'Triton', solution: '示例近似激活', average: 111.36, submitted: 36, passRate: 97, speedup: 1.88, theory: 0.69 },
  { operator: 'ReduceSum', kind: 'AscendC', solution: '示例分层求和', average: 105.27, submitted: 34, passRate: 94, speedup: 2.13, theory: 0.72 },
  { operator: 'Transpose', kind: '混合实现', solution: '示例连续访存转置', average: 98.84, submitted: 32, passRate: 99, speedup: 1.74, theory: 0.66 },
  { operator: 'Conv2D', kind: 'AscendC', solution: '示例分块卷积', average: 92.15, submitted: 30, passRate: 93, speedup: 2.87, theory: 0.75 },
  { operator: 'Embedding', kind: 'Triton', solution: '示例索引聚合', average: 86.73, submitted: 28, passRate: 96, speedup: 1.69, theory: 0.63 },
  { operator: 'Concat', kind: '混合实现', solution: '示例批量拼接', average: 79.62, submitted: 26, passRate: 98, speedup: 1.52, theory: 0.59 },
  { operator: 'Silu', kind: 'AscendC', solution: '示例融合门控', average: 73.41, submitted: 24, passRate: 95, speedup: 1.91, theory: 0.68 },
];

const microAdjustments = [0.34, 0.28, 0.21, 0.18, 0.12, 0.09, 0.05, 0.02, -0.03, -0.08, -0.11, -0.16];

export const operatorRows = hardwareOptions.flatMap((hardware, hardwareIndex) =>
  releaseOptions.flatMap((release, releaseIndex) =>
    taskOptions.flatMap((task, taskIndex) =>
      operatorSpecs.map((spec, operatorIndex) => {
        const isMicro = task === 'Micro-official-tasks';
        const adjustment = hardwareIndex * 0.037 + releaseIndex * 0.023 + (isMicro ? microAdjustments[operatorIndex] : 0);
        const average = Number((spec.average + adjustment).toFixed(3));
        const submitted = isMicro ? Math.min(16, Math.max(5, Math.round(spec.submitted / 4) + (operatorIndex % 3))) : spec.submitted;
        const passRate = Math.max(0, Math.min(100, spec.passRate - hardwareIndex + releaseIndex + (isMicro ? 1 : 0)));
        const score = Number((average * submitted).toFixed(2));

        return {
          id: `${hardware}-${release}-${task}-${String(operatorIndex + 1).padStart(2, '0')}`,
          solution: spec.solution,
          kind: spec.kind,
          hardware,
          user: `team-${String((hardwareIndex * 12 + releaseIndex * 4 + operatorIndex) % 48 + 1).padStart(2, '0')}`,
          score,
          average,
          speedup: Number((spec.speedup + hardwareIndex * 0.08 + releaseIndex * 0.04 + (isMicro ? 0.06 : 0)).toFixed(2)),
          theory: Number(Math.min(0.99, spec.theory + hardwareIndex * 0.015 + releaseIndex * 0.01).toFixed(2)),
          submitted,
          passRate,
          release,
          task,
          operator: spec.operator,
        };
      }),
    ),
  ),
);
