/**
 * 文本预处理引擎 - 脱敏模块
 * 实现姓名、手机号、身份证号的正则脱敏
 */

/**
 * 姓名脱敏：张明 -> 张*明
 * @param name 原始姓名
 * @returns 脱敏后的姓名
 */
export function maskName(name: string): string {
  if (!name || name.length < 2) return name;
  if (name.length === 2) {
    return name[0] + '*';
  }
  return name[0] + '*' + name[name.length - 1];
}

/**
 * 手机号脱敏：13812345678 -> 138****5678
 * @param phone 原始手机号
 * @returns 脱敏后的手机号
 */
export function maskPhone(phone: string): string {
  if (!phone || phone.length !== 11) return phone;
  return phone.slice(0, 3) + '****' + phone.slice(-4);
}

/**
 * 身份证号脱敏：310101199001011234 -> 310***********1234
 * @param idCard 原始身份证号
 * @returns 脱敏后的身份证号
 */
export function maskIdCard(idCard: string): string {
  if (!idCard || idCard.length < 8) return idCard;
  const len = idCard.length;
  return idCard.slice(0, 3) + '*'.repeat(len - 7) + idCard.slice(-4);
}

/**
 * 脱敏测试用例
 */
export function runTests(): void {
  console.log('=== 脱敏模块测试 ===');

  // 测试姓名脱敏
  const names = ['张明', '李小红', '王', '欧阳明明'];
  names.forEach(name => {
    console.log(`姓名: ${name} -> ${maskName(name)}`);
  });

  // 测试手机号脱敏
  const phones = ['13812345678', '13998765432', '10086'];
  phones.forEach(phone => {
    console.log(`手机号: ${phone} -> ${maskPhone(phone)}`);
  });

  // 测试身份证号脱敏
  const idCards = ['310101199001011234', '310102198505051567', '123456789012345'];
  idCards.forEach(idCard => {
    console.log(`身份证: ${idCard} -> ${maskIdCard(idCard)}`);
  });

  console.log('\n=== 测试完成 ===');
}

// 如果直接运行此文件，执行测试
if (require.main === module) {
  runTests();
}