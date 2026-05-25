/**
 * 报告数据模型
 * 定义检查报告的数据结构
 */

interface ReportItem {
  name: string;        // 检查项目名称
  value: string;      // 检测值
  unit?: string;      // 单位
  ref?: string;       // 参考范围
  status: 'normal' | 'high' | 'low';  // 状态：正常、偏高、偏低
}

interface Report {
  id: string;                    // 报告ID
  type: string;                  // 报告类型：blood, imaging, ecg, biochemistry, immune
  patientName?: string;          // 患者姓名（脱敏后）
  patientPhone?: string;         // 患者电话（脱敏后）
  patientIdCard?: string;        // 身份证号（脱敏后）
  reportDate: string;            // 报告日期
  hospital: string;              // 医院名称
  department: string;            // 科室
  items?: ReportItem[];          // 检查项目列表
  findings?: string[];           // 检查所见（影像报告）
  conclusion: string;            // 检查结论
  doctor: string;                // 医生签名
  alerts?: string[];             // 异常词预警列表
  examType?: string;             // 检查类型（如胸部CT）
}

interface ProcessedReport {
  id: string;
  type: string;
  patientName: string | null;
  text: string;           // 处理后的文本
  conclusion: string;
  alerts: string[];
}

interface TTSRequest {
  text: string;
  voice?: string;
  rate?: string;
}

interface TTSResponse {
  success: boolean;
  audioId?: string;
  message?: string;
  error?: string;
}

interface AudioStreamResponse {
  exists: boolean;
  filePath?: string;
  size?: number;
  contentType: string;
}

/**
 * 验证报告数据完整性
 */
function validateReport(report: any): report is Report {
  if (!report || typeof report !== 'object') return false;
  if (!report.id || typeof report.id !== 'string') return false;
  if (!report.conclusion || typeof report.conclusion !== 'string') return false;
  return true;
}

/**
 * 创建默认报告对象
 */
function createDefaultReport(id: string): Report {
  return {
    id,
    type: 'unknown',
    reportDate: new Date().toISOString().split('T')[0],
    hospital: '',
    department: '',
    conclusion: '暂无报告内容',
    doctor: ''
  };
}

/**
 * 从原始报告提取关键信息（用于脱敏展示）
 */
function extractSummary(report: Report): string {
  let summary = `报告ID: ${report.id}\n`;
  summary += `类型: ${report.type}\n`;
  summary += `日期: ${report.reportDate}\n`;
  summary += `科室: ${report.department}\n`;

  if (report.items && report.items.length > 0) {
    summary += `项目数: ${report.items.length}\n`;
  }

  if (report.alerts && report.alerts.length > 0) {
    summary += `异常预警: ${report.alerts.join(', ')}\n`;
  }

  return summary;
}

module.exports = {
  Report,
  ReportItem,
  ProcessedReport,
  TTSRequest,
  TTSResponse,
  AudioStreamResponse,
  validateReport,
  createDefaultReport,
  extractSummary
};