/**
 * 文本分段处理器
 * 实现长文本的分段处理（按句子或段落分割）
 */

/**
 * 分段结果
 */
export interface TextSegment {
  text: string;       // 段文本
  index: number;      // 段序号
  charCount: number;  // 字符数
}

/**
 * Edge-TTS 单次最大字符数
 */
const MAX_CHARS_PER_SEGMENT = 500;

/**
 * 标点符号分割正则
 */
const SENTENCE_DELIMITERS = /([。！？；\n]+)/g;

/**
 * 按标点符号分段
 * @param text 输入文本
 * @returns 段落数组
 */
export function splitByPunctuation(text: string): string[] {
  if (!text) return [];

  const parts = text.split(SENTENCE_DELIMITERS);
  const paragraphs: string[] = [];
  let current = '';

  for (const part of parts) {
    if (part.match(SENTENCE_DELIMITERS)) {
      // 遇到分隔符，合并前面的内容加上分隔符
      if (current) {
        paragraphs.push(current + part);
        current = '';
      } else if (part.trim()) {
        paragraphs.push(part);
      }
    } else if (part.trim()) {
      current += part;
    }
  }

  // 处理最后一段
  if (current.trim()) {
    paragraphs.push(current);
  }

  return paragraphs.filter(p => p.trim());
}

/**
 * 按字符数限制分段
 * @param text 输入文本
 * @param maxChars 最大字符数
 * @returns 段落数组
 */
export function splitByCharLimit(text: string, maxChars: number = MAX_CHARS_PER_SEGMENT): string[] {
  if (!text) return [];
  if (text.length <= maxChars) return [text];

  const segments: string[] = [];
  let remaining = text;

  while (remaining.length > maxChars) {
    // 找到最后一个完整句子或最大长度位置
    let cutIndex = maxChars;

    // 尝试在标点符号处切割
    for (let i = maxChars - 1; i >= maxChars - 100; i--) {
      if (remaining[i].match(/[。！？；,\n]/)) {
        cutIndex = i + 1;
        break;
      }
    }

    segments.push(remaining.slice(0, cutIndex));
    remaining = remaining.slice(cutIndex);
  }

  if (remaining) {
    segments.push(remaining);
  }

  return segments;
}

/**
 * 智能分段：先按句子分割，再按字符数限制调整
 * @param text 输入文本
 * @param maxChars 最大字符数
 * @returns 分段结果数组
 */
export function segmentText(text: string, maxChars: number = MAX_CHARS_PER_SEGMENT): TextSegment[] {
  if (!text) return [];

  // 第一步：按标点分割成句子
  const sentences = splitByPunctuation(text);

  // 第二步：合并句子，确保每段不超过限制
  const segments: TextSegment[] = [];
  let currentSegment = '';
  let segmentIndex = 0;

  for (const sentence of sentences) {
    // 如果当前内容加上这个句子会超过限制
    if (currentSegment.length + sentence.length > maxChars) {
      // 先保存当前段落
      if (currentSegment) {
        segments.push({
          text: currentSegment.trim(),
          index: segmentIndex++,
          charCount: currentSegment.trim().length
        });
      }

      // 如果单个句子本身就超过限制，按字符数硬切
      if (sentence.length > maxChars) {
        const subSegments = splitByCharLimit(sentence, maxChars);
        for (const sub of subSegments) {
          segments.push({
            text: sub.trim(),
            index: segmentIndex++,
            charCount: sub.trim().length
          });
        }
        currentSegment = '';
      } else {
        currentSegment = sentence;
      }
    } else {
      currentSegment += sentence;
    }
  }

  // 处理最后一段
  if (currentSegment.trim()) {
    segments.push({
      text: currentSegment.trim(),
      index: segmentIndex,
      charCount: currentSegment.trim().length
    });
  }

  return segments;
}

/**
 * 分段后文本拼接
 * @param segments 分段结果
 * @returns 拼接后的文本（带段号标记）
 */
export function joinSegments(segments: TextSegment[]): string {
  return segments.map((seg, i) => `[第${i + 1}段] ${seg.text}`).join(' ');
}

/**
 * 分段处理器测试
 */
export function runTests(): void {
  console.log('=== 文本分段处理器测试 ===');

  const testText = '患者张三，男，45岁。入院日期：2024年3月15日。主诉：乏力、食欲不振一周。现病史：患者一周前无明显诱因出现乏力，伴食欲不振，无恶心呕吐，无腹痛腹泻。既往史：体健，否认高血压、糖尿病史。查体：神清，巩膜轻度黄染，心肺腹无明显异常。辅助检查：肝功能示谷丙转氨酶128U/L，谷草转氨酶96U/L，总胆红素35μmol/L。初步诊断：急性黄疸型肝炎。建议：卧床休息，清淡饮食，保肝治疗，一周后复查肝功能。';

  console.log(`\n原文长度: ${testText.length} 字符`);
  console.log(`原文: ${testText.substring(0, 100)}...`);

  // 测试按字符数分段
  console.log('\n--- 按字符数分段测试 ---');
  const segments = segmentText(testText, 500);
  console.log(`分段数: ${segments.length}`);
  segments.forEach((seg, i) => {
    console.log(`段${i + 1}(${seg.charCount}字): ${seg.text.substring(0, 50)}...`);
  });

  // 测试拼接
  console.log('\n--- 拼接测试 ---');
  const joined = joinSegments(segments);
  console.log(`拼接后长度: ${joined.length}`);

  // 测试空文本
  console.log('\n--- 边界测试 ---');
  console.log('空文本:', segmentText('', 500));
  console.log('短文本:', segmentText('短文本', 500));

  console.log('\n=== 测试完成 ===');
}

// 如果直接运行此文件，执行测试
if (require.main === module) {
  runTests();
}