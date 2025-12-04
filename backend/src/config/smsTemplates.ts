/**
 * 短信签名和模板配置
 * 说明：
 * 1. 此文件用于记录需要在阿里云/腾讯云申请的短信签名和模板
 * 2. 实际使用时，需要将申请通过的模板ID填入对应配置中
 * 3. 申请流程：阿里云/腾讯云控制台 -> 短信服务 -> 签名管理/模板管理
 */

// 短信签名配置
export const SMS_SIGNATURES = {
  // 阿里云短信签名
  ALIYUN: {
    DEFAULT: {
      name: '公寓管家', // 签名名称
      source: '企业', // 签名来源：企业/网站/App等
      auditStatus: '待申请', // 审核状态：待申请/审核中/已通过/未通过
      remark: '公寓管理系统官方签名'
    }
  },
  
  // 腾讯云短信签名
  TENCENT: {
    DEFAULT: {
      name: '公寓管家', // 签名名称
      source: '企业', // 签名来源
      auditStatus: '待申请', // 审核状态
      remark: '公寓管理系统官方签名'
    }
  }
};

// 短信模板配置
export const SMS_TEMPLATES = {
  // 阿里云短信模板
  ALIYUN: {
    // 验证码模板
    VERIFICATION_CODE: {
      templateId: '', // 申请通过后填入实际的模板ID
      name: '验证码短信',
      content: '您的验证码为：${code}，该验证码有效期为${expireMinutes}分钟，请勿泄露给他人。',
      type: '验证码',
      auditStatus: '待申请', // 审核状态
      remark: '用于用户登录、注册、密码重置等场景的验证码'
    },
    
    // 通知类短信
    NOTIFICATION: {
      templateId: '',
      name: '通用通知短信',
      content: '${message}',
      type: '通知',
      auditStatus: '待申请',
      remark: '用于发送各类系统通知'
    },
    
    // 房源状态变更通知
    ROOM_STATUS_CHANGE: {
      templateId: '',
      name: '房源状态变更通知',
      content: '尊敬的用户，您的房源${roomNumber}状态已变更为${status}，如有疑问请联系客服。',
      type: '通知',
      auditStatus: '待申请',
      remark: '用于通知业主房源状态变更'
    },
    
    // 账单提醒通知
    BILL_REMINDER: {
      templateId: '',
      name: '账单提醒通知',
      content: '尊敬的用户，您的${month}月份房租账单已生成，金额为${amount}元，请及时查看并支付。',
      type: '通知',
      auditStatus: '待申请',
      remark: '用于提醒租客支付房租'
    },
    
    // 入住成功通知
    CHECKIN_SUCCESS: {
      templateId: '',
      name: '入住成功通知',
      content: '尊敬的用户，您已成功入住${roomNumber}，欢迎您的到来！如有任何问题，请随时联系客服。',
      type: '通知',
      auditStatus: '待申请',
      remark: '用于通知租客入住成功'
    }
  },
  
  // 腾讯云短信模板
  TENCENT: {
    // 验证码模板
    VERIFICATION_CODE: {
      templateId: '', // 申请通过后填入实际的模板ID
      name: '验证码短信',
      content: '您的验证码为：{1}，该验证码有效期为{2}分钟，请勿泄露给他人。',
      type: '验证码',
      auditStatus: '待申请',
      remark: '用于用户登录、注册、密码重置等场景的验证码'
    },
    
    // 通知类短信
    NOTIFICATION: {
      templateId: '',
      name: '通用通知短信',
      content: '{1}',
      type: '通知',
      auditStatus: '待申请',
      remark: '用于发送各类系统通知'
    },
    
    // 房源状态变更通知
    ROOM_STATUS_CHANGE: {
      templateId: '',
      name: '房源状态变更通知',
      content: '尊敬的用户，您的房源{1}状态已变更为{2}，如有疑问请联系客服。',
      type: '通知',
      auditStatus: '待申请',
      remark: '用于通知业主房源状态变更'
    },
    
    // 账单提醒通知
    BILL_REMINDER: {
      templateId: '',
      name: '账单提醒通知',
      content: '尊敬的用户，您的{1}月份房租账单已生成，金额为{2}元，请及时查看并支付。',
      type: '通知',
      auditStatus: '待申请',
      remark: '用于提醒租客支付房租'
    },
    
    // 入住成功通知
    CHECKIN_SUCCESS: {
      templateId: '',
      name: '入住成功通知',
      content: '尊敬的用户，您已成功入住{1}，欢迎您的到来！如有任何问题，请随时联系客服。',
      type: '通知',
      auditStatus: '待申请',
      remark: '用于通知租客入住成功'
    }
  }
};

/**
 * 申请短信模板需要准备的材料：
 * 1. 企业营业执照（加盖公章的扫描件）
 * 2. 网站备案信息截图（如果签名与网站相关）
 * 3. 应用商店上架截图（如果签名与App相关）
 * 4. 其他相关资质证明
 */

/**
 * 短信模板申请审核注意事项：
 * 1. 模板内容必须清晰、明确，不得包含敏感词汇
 * 2. 验证码模板必须包含验证码、有效期等关键信息
 * 3. 通知类模板必须明确说明通知事项
 * 4. 不得使用模糊、误导性的语言
 * 5. 审核通常需要1-2个工作日
 */

// 导出默认配置
export default {
  SMS_SIGNATURES,
  SMS_TEMPLATES
};
