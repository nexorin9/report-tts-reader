/**
 * 医疗术语词典
 * 实现专业术语到通俗表达的映射词典
 */

// 术语类型
export type TermCategory = 'check_item' | 'diagnosis' | 'status' | 'anatomy' | 'operation';

/**
 * 单条术语结构
 */
export interface MedicalTerm {
  term: string;           // 专业术语
  plain: string;         // 通俗表达
  category: TermCategory;
  priority?: number;      // 优先级，数字越大优先级越高
}

/**
 * 医疗术语词典
 * 至少50条术语，覆盖检查指标、诊断相关术语等
 */
export const medicalTermsDict: MedicalTerm[] = [
  // === 检查指标术语 ===
  { term: '白细胞计数', plain: '白细胞', category: 'check_item', priority: 1 },
  { term: '红细胞计数', plain: '红细胞', category: 'check_item', priority: 1 },
  { term: '血红蛋白', plain: '血红蛋白', category: 'check_item', priority: 1 },
  { term: '血小板计数', plain: '血小板', category: 'check_item', priority: 1 },
  { term: '谷丙转氨酶', plain: '谷丙转氨酶', category: 'check_item', priority: 2 },
  { term: '谷草转氨酶', plain: '谷草转氨酶', category: 'check_item', priority: 2 },
  { term: '空腹血糖', plain: '空腹血糖', category: 'check_item', priority: 3 },
  { term: '总胆固醇', plain: '总胆固醇', category: 'check_item', priority: 2 },
  { term: '甘油三酯', plain: '甘油三酯', category: 'check_item', priority: 2 },
  { term: '肌酐', plain: '肌酐', category: 'check_item', priority: 3 },
  { term: '尿素氮', plain: '尿素氮', category: 'check_item', priority: 2 },
  { term: '尿酸', plain: '尿酸', category: 'check_item', priority: 2 },
  { term: '糖化血红蛋白', plain: '糖化血红蛋白', category: 'check_item', priority: 3 },
  { term: 'AFP', plain: '甲胎蛋白', category: 'check_item', priority: 3 },
  { term: 'CEA', plain: '癌胚抗原', category: 'check_item', priority: 3 },
  { term: 'CA19-9', plain: '糖类抗原19-9', category: 'check_item', priority: 3 },
  { term: 'CA72-4', plain: '糖类抗原72-4', category: 'check_item', priority: 3 },
  { term: 'PSA', plain: '前列腺特异性抗原', category: 'check_item', priority: 3 },
  { term: 'f-PSA', plain: '游离前列腺特异性抗原', category: 'check_item', priority: 3 },

  // === 诊断相关术语 ===
  { term: '阳性', plain: '阳性', category: 'diagnosis', priority: 2 },
  { term: '阴性', plain: '阴性', category: 'diagnosis', priority: 2 },
  { term: '疑似', plain: '疑似', category: 'diagnosis', priority: 3 },
  { term: '待排', plain: '待排除', category: 'diagnosis', priority: 3 },
  { term: '建议', plain: '建议', category: 'diagnosis', priority: 1 },
  { term: '异常', plain: '异常', category: 'diagnosis', priority: 2 },
  { term: '未见明显异常', plain: '没有明显异常', category: 'diagnosis', priority: 1 },
  { term: '请结合临床', plain: '请结合临床实际情况', category: 'diagnosis', priority: 1 },

  // === 状态术语 ===
  { term: '正常', plain: '正常', category: 'status', priority: 1 },
  { term: '偏高', plain: '偏高', category: 'status', priority: 2 },
  { term: '偏低', plain: '偏低', category: 'status', priority: 2 },
  { term: '升高', plain: '升高', category: 'status', priority: 2 },
  { term: '降低', plain: '降低', category: 'status', priority: 2 },
  { term: '高危', plain: '高危', category: 'status', priority: 3 },
  { term: '临界', plain: '临界', category: 'status', priority: 2 },

  // === 解剖学术语 ===
  { term: '胸部CT', plain: '胸部CT', category: 'anatomy', priority: 1 },
  { term: '腹部B超', plain: '腹部B超', category: 'anatomy', priority: 1 },
  { term: '心电图', plain: '心电图', category: 'anatomy', priority: 1 },
  { term: '纵隔', plain: '纵隔', category: 'anatomy', priority: 1 },
  { term: '肺纹理', plain: '肺纹理', category: 'anatomy', priority: 1 },
  { term: '主动脉壁', plain: '主动脉壁', category: 'anatomy', priority: 2 },
  { term: '钙化灶', plain: '钙化灶', category: 'anatomy', priority: 2 },
  { term: '淋巴结', plain: '淋巴结', category: 'anatomy', priority: 2 },

  // === 检查描述术语 ===
  { term: '未见明显实质性病变', plain: '没有发现明显异常', category: 'diagnosis', priority: 1 },
  { term: '纹理清晰', plain: '纹理清晰', category: 'diagnosis', priority: 1 },
  { term: '心影大小形态正常', plain: '心脏大小和形态正常', category: 'diagnosis', priority: 1 },
  { term: '窦性心律', plain: '窦性心律', category: 'diagnosis', priority: 1 },
  { term: 'ST-T段改变', plain: 'ST-T段改变', category: 'diagnosis', priority: 2 },
  { term: '粥样硬化', plain: '粥样硬化', category: 'diagnosis', priority: 2 },
  { term: '实质性疾病', plain: '实质性病变', category: 'diagnosis', priority: 1 },

  // === 额外补充 ===
  { term: '×10⁹/L', plain: '乘以10的9次方每升', category: 'check_item', priority: 1 },
  { term: '×10¹²/L', plain: '乘以10的12次方每升', category: 'check_item', priority: 1 },
  { term: 'mmol/L', plain: '毫摩尔每升', category: 'check_item', priority: 1 },
  { term: 'μmol/L', plain: '微摩尔每升', category: 'check_item', priority: 1 },
  { term: 'ng/mL', plain: '纳克每毫升', category: 'check_item', priority: 1 },
  { term: 'U/mL', plain: '单位每毫升', category: 'check_item', priority: 1 },
  { term: 'g/L', plain: '克每升', category: 'check_item', priority: 1 },
  { term: 'ms', plain: '毫秒', category: 'check_item', priority: 1 },
  { term: '次/分', plain: '次每分', category: 'check_item', priority: 1 },

  // === 参考值相关 ===
  { term: '参考值', plain: '参考范围', category: 'check_item', priority: 1 },
  { term: '超标', plain: '超过正常范围', category: 'status', priority: 2 },
  { term: '低于下限', plain: '低于正常范围', category: 'status', priority: 2 },
];

/**
 * 创建术语映射表（快速查找）
 */
const termMap: Map<string, MedicalTerm> = new Map();
medicalTermsDict.forEach(term => {
  termMap.set(term.term, term);
});

/**
 * 根据优先级排序的术语数组
 */
export function getTermsByPriority(): MedicalTerm[] {
  return [...medicalTermsDict].sort((a, b) => (b.priority || 0) - (a.priority || 0));
}

/**
 * 根据类别获取术语
 */
export function getTermsByCategory(category: TermCategory): MedicalTerm[] {
  return medicalTermsDict.filter(term => term.category === category);
}

/**
 * 查找术语的通俗表达
 */
export function toPlainText(term: string): string {
  const found = termMap.get(term);
  return found ? found.plain : term;
}

/**
 * 批量转换文本中的术语
 */
export function convertTermsInText(text: string): string {
  if (!text) return text;

  let result = text;
  // 按优先级排序，先处理高优先级术语
  const sortedTerms = getTermsByPriority();

  sortedTerms.forEach(({ term, plain }) => {
    if (term !== plain) {  // 避免死循环
      const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
      result = result.replace(regex, plain);
    }
  });

  return result;
}

/**
 * 术语词典测试
 */
export function runTests(): void {
  console.log('=== 医疗术语词典测试 ===');
  console.log(`\n总术语数: ${medicalTermsDict.length}`);

  // 测试单个术语转换
  console.log('\n--- 单个术语测试 ---');
  const testTerms = ['空腹血糖', '阳性', '未见明显实质性病变', '参考值'];
  testTerms.forEach(term => {
    console.log(`${term} -> ${toPlainText(term)}`);
  });

  // 测试批量转换
  console.log('\n--- 批量转换测试 ---');
  const testText = '空腹血糖参考值为3.9-6.1mmol/L，结果偏高，疑似异常，建议复查。';
  console.log(`原文: ${testText}`);
  console.log(`转换: ${convertTermsInText(testText)}`);

  // 按类别统计
  console.log('\n--- 类别统计 ---');
  const categories: TermCategory[] = ['check_item', 'diagnosis', 'status', 'anatomy'];
  categories.forEach(cat => {
    console.log(`${cat}: ${getTermsByCategory(cat).length}条`);
  });

  console.log('\n=== 测试完成 ===');
}

// 如果直接运行此文件，执行测试
if (require.main === module) {
  runTests();
}