import { Request, Response } from 'express';
import { OperationalError } from '../middleware/errorHandler';
import { PrismaClient } from '@prisma/client';
import { JWTUtils } from '../utils/jwt';
import * as bcrypt from 'bcryptjs';
import verifyCodeService, { VERIFY_CODE_TYPES } from '../services/notification/verifyCodeService';

const prisma = new PrismaClient();

// 扩展Request接口以包含用户信息
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

/**
 * 用户登录
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      throw new OperationalError(400, '用户名和密码不能为空');
    }

    // 从数据库中查询用户
    const employee = await prisma.employee.findFirst({
      where: {
        OR: [
          { phone: identifier },
          { email: identifier }
        ]
      }
    });

    if (!employee) {
      throw new OperationalError(401, '用户名或密码错误');
    }

    // 检查密码
    const isPasswordValid = await bcrypt.compare(password, employee.password);
    if (!isPasswordValid) {
      throw new OperationalError(401, '用户名或密码错误');
    }

    // 检查用户状态
    if (employee.status !== 'ACTIVE') {
      throw new OperationalError(403, '用户账号已被禁用');
    }

    // 生成JWT令牌对
    const tokens = JWTUtils.generateTokenPair({
      userId: employee.id,
      username: employee.name,
      email: employee.email || '',
      role: employee.role,
      merchantId: employee.merchantId
    });

    // 更新最后登录时间
    await prisma.employee.update({
      where: { id: employee.id },
      data: { lastLogin: new Date() }
    });

    res.json({
        success: true,
        message: '登录成功',
        data: {
          user: {
            id: employee.id,
            username: employee.name,
            email: employee.email,
            fullName: employee.name,
            role: employee.role,
            status: employee.status,
            phone: employee.phone,
            merchantId: employee.merchantId
          },
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken
        }
      });
  } catch (error) {
    if (error instanceof OperationalError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    } else {
      console.error('登录错误:', error);
      res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
};

/**
 * 获取当前用户信息
 */
export const getProfile = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      throw new OperationalError(401, '需要认证');
    }

    // 简化版：返回用户信息
    res.json({
      success: true,
      data: req.user
    });
  } catch (error) {
    if (error instanceof OperationalError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    } else {
      console.error('获取用户信息错误:', error);
      res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
};

/**
 * 用户注册
 */
export const register = async (req: Request, res: Response) => {
  try {
    const { name, phone, email, password, role } = req.body;

    // 检查手机号是否已存在
    const existingPhone = await prisma.employee.findFirst({
      where: { phone }
    });

    if (existingPhone) {
      throw new OperationalError(400, '手机号已被注册');
    }

    // 检查邮箱是否已存在（如果提供）
    if (email) {
      const existingEmail = await prisma.employee.findFirst({
        where: { email }
      });

      if (existingEmail) {
        throw new OperationalError(400, '邮箱已被注册');
      }
    }

    // 密码加密
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建默认商户（如果是第一个用户）
    let merchantId: string;
    const merchantCount = await prisma.merchant.count();
    
    if (merchantCount === 0) {
      // 查找或创建默认的基础套餐
      let basicPlan = await prisma.merchantPlan.findFirst({ where: { name: 'basic' } });
      
      if (!basicPlan) {
        // 创建基础套餐
        basicPlan = await prisma.merchantPlan.create({
          data: {
            name: 'basic',
            description: '基础版套餐',
            price: 0,
            period: 'monthly',
            propertyLimit: 100,
            tenantLimit: 500,
            features: JSON.stringify({ marketing: false, financeAdvanced: false, channelsExternal: false }),
            status: 'active'
          }
        });
      }
      
      // 创建默认商户
      const merchant = await prisma.merchant.create({
        data: {
          name: `${name}的公寓`,
          planId: basicPlan.id,
          propertyCount: 0,
          propertyLimit: basicPlan.propertyLimit,
          features: basicPlan.features,
          status: 'ACTIVE',
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 默认一年有效期
        }
      });
      merchantId = merchant.id;
    } else {
      // 使用第一个商户（简化处理，实际应根据业务逻辑分配）
      const merchant = await prisma.merchant.findFirst();
      if (!merchant) {
        throw new OperationalError(500, '商户不存在');
      }
      merchantId = merchant.id;
    }

    // 创建用户
    const employee = await prisma.employee.create({
      data: {
        name,
        phone,
        email,
        password: hashedPassword,
        role: role || 'operation',
        status: 'ACTIVE',
        merchantId
      }
    });

    // 生成JWT令牌对
    const tokens = JWTUtils.generateTokenPair({
      userId: employee.id,
      username: employee.name,
      email: employee.email || '',
      role: employee.role,
      merchantId: employee.merchantId
    });

    res.status(201).json({
        success: true,
        message: '注册成功',
        data: {
          user: {
            id: employee.id,
            username: employee.name,
            email: employee.email,
            fullName: employee.name,
            role: employee.role,
            status: employee.status,
            phone: employee.phone,
            merchantId: employee.merchantId
          },
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken
        }
      });
  } catch (error) {
    if (error instanceof OperationalError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    } else {
      console.error('注册错误:', error);
      res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
};

/**
 * 修改密码
 */
export const changePassword = async (req: Request, res: Response) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      throw new OperationalError(401, '需要认证');
    }

    // 获取用户信息
    const employee = await prisma.employee.findUnique({
      where: { id: userId }
    });

    if (!employee) {
      throw new OperationalError(404, '用户不存在');
    }

    // 验证旧密码
    const isPasswordValid = await bcrypt.compare(oldPassword, employee.password);
    if (!isPasswordValid) {
      throw new OperationalError(400, '旧密码不正确');
    }

    // 检查新密码是否与旧密码相同
    if (oldPassword === newPassword) {
      throw new OperationalError(400, '新密码不能与旧密码相同');
    }

    // 密码加密
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 更新密码
    await prisma.employee.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });

    res.json({
      success: true,
      message: '密码修改成功'
    });
  } catch (error) {
    if (error instanceof OperationalError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    } else {
      console.error('修改密码错误:', error);
      res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
};

/**
 * 微信小程序登录
 * 暂时注释，等待Prisma Client类型更新
 */
// export const wechatLogin = async (req: Request, res: Response) => {
//   try {
//     const { code, userInfo, userType = 'admin' } = req.body;

//     if (!code) {
//       throw new OperationalError(400, '微信登录码不能为空');
//     }

//     // 调用微信官方接口获取openid和session_key
//     // 这里需要使用实际的微信小程序appid和secret
//     const wechatResponse = await fetch(
//       `https://api.weixin.qq.com/sns/jscode2session?appid=${process.env.WECHAT_APPID}&secret=${process.env.WECHAT_SECRET}&js_code=${code}&grant_type=authorization_code`
//     );
//     const wechatData = await wechatResponse.json();

//     if (wechatData.errcode) {
//       throw new OperationalError(400, `微信登录失败: ${wechatData.errmsg}`);
//     }

//     const { openid } = wechatData;

//     // 查询或创建用户
//     let employee = await prisma.employee.findFirst({
//       where: { openid }
//     });

//     if (!employee) {
//       // 创建默认商户（如果需要）
//       let merchantId: string;
//       const merchantCount = await prisma.merchant.count();
      
//       if (merchantCount === 0) {
//         const merchant = await prisma.merchant.create({
//           data: {
//             name: '默认公寓',
//             plan: 'basic',
//             propertyCount: 0,
//             expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
//           }
//         });
//         merchantId = merchant.id;
//       } else {
//         const merchant = await prisma.merchant.findFirst();
//         if (!merchant) {
//           throw new OperationalError(500, '商户不存在');
//         }
//         merchantId = merchant.id;
//       }

//       // 创建新用户
//       employee = await prisma.employee.create({
//         data: {
//           name: userInfo?.nickName || '微信用户',
//           phone: '',
//           email: '',
//           password: '', // 微信登录不需要密码
//           role: userType === 'admin' ? 'operation' : 'tenant',
//           status: 'ACTIVE',
//           openid,
//           merchantId
//         }
//       });
//     }

//     // 检查用户状态
//     if (employee.status !== 'ACTIVE') {
//       throw new OperationalError(403, '用户账号已被禁用');
//     }

//     // 生成JWT令牌对
//     const tokens = JWTUtils.generateTokenPair({
//       userId: employee.id,
//       username: employee.name,
//       email: employee.email || '',
//       role: employee.role,
//       merchantId: employee.merchantId
//     });

//     // 更新最后登录时间
//     await prisma.employee.update({
//       where: { id: employee.id },
//       data: { lastLogin: new Date() }
//     });

//     res.json({
//       success: true,
//       message: '登录成功',
//       data: {
//         user: {
//           id: employee.id,
//           username: employee.name,
//           email: employee.email,
//           fullName: employee.name,
//           role: employee.role,
//           status: employee.status,
//           phone: employee.phone,
//           merchantId: employee.merchantId
//         },
//         accessToken: tokens.accessToken,
//         refreshToken: tokens.refreshToken
//       }
//     });
//   } catch (error) {
//     if (error instanceof OperationalError) {
//       res.status(error.statusCode).json({
//         success: false,
//         message: error.message
//       });
//     } else {
//       console.error('微信登录错误:', error);
//       res.status(500).json({
//         success: false,
//         message: '服务器内部错误'
//       });
//     }
//   }
// };

/**
 * 验证令牌
 */
export const verifyToken = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      throw new OperationalError(401, '需要认证');
    }

    // 获取完整用户信息
    const employee = await prisma.employee.findUnique({
      where: { id: req.user.userId }
    });

    if (!employee) {
      throw new OperationalError(404, '用户不存在');
    }

    // 检查用户状态
    if (employee.status !== 'ACTIVE') {
      throw new OperationalError(403, '用户账号已被禁用');
    }

    res.json({
        success: true,
        data: {
          userInfo: {
            id: employee.id,
            username: employee.name,
            email: employee.email,
            fullName: employee.name,
            role: employee.role,
            status: employee.status,
            phone: employee.phone,
            merchantId: employee.merchantId
          }
        }
      });
  } catch (error) {
    if (error instanceof OperationalError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    } else {
      console.error('验证令牌错误:', error);
      res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
};

/**
 * 刷新令牌
 */
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new OperationalError(400, '刷新令牌不能为空');
    }

    // 验证刷新令牌
    const decoded = JWTUtils.verifyRefreshToken(refreshToken);

    // 获取用户信息
    const employee = await prisma.employee.findUnique({
      where: { id: decoded.userId },
      include: { merchant: true }
    });

    if (!employee) {
      throw new OperationalError(404, '用户不存在');
    }

    // 检查用户状态
    if (employee.status !== 'ACTIVE') {
      throw new OperationalError(403, '用户账号已被禁用');
    }

    // 生成新的令牌对
    const tokens = JWTUtils.generateTokenPair({
      userId: employee.id,
      username: employee.name,
      email: employee.email || '',
      role: employee.role,
      merchantId: employee.merchantId
    });

    res.json({
      success: true,
      message: '令牌刷新成功',
      data: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken
      }
    });
  } catch (error) {
    if (error instanceof OperationalError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    } else {
      console.error('刷新令牌错误:', error);
      res.status(401).json({
        success: false,
        message: error instanceof Error ? error.message : '无效的刷新令牌'
      });
    }
  }
};

/**
 * 用户登出
 * 注意：在生产环境中，应该实现令牌黑名单机制
 */
export const logout = async (req: Request, res: Response) => {
  try {
    // 在这里可以实现令牌黑名单机制，将令牌加入黑名单
    // 例如使用Redis存储已失效的令牌
    
    // 简化版：仅返回成功状态
    res.json({
      success: true,
      message: '已成功登出'
    });
  } catch (error) {
    console.error('登出错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
};

/**
 * 发送验证码
 */
export const sendVerifyCode = async (req: Request, res: Response) => {
  try {
    const { target, type } = req.body;

    // 确定验证码类型
    const codeType = req.query.codeType as string || 'login';
    const verifyCodeType = Object.values(VERIFY_CODE_TYPES).includes(codeType as any) ? 
      (codeType as any) : VERIFY_CODE_TYPES.LOGIN;

    // 发送验证码
    const result = await verifyCodeService.sendVerifyCode(target, verifyCodeType, type);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    return res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    console.error('发送验证码错误:', error);
    return res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
};

/**
 * 手机号验证码登录
 */
export const phoneLogin = async (req: Request, res: Response) => {
  try {
    const { phone, code } = req.body;

    // 验证验证码
    const codeResult = verifyCodeService.verifyCode(phone, code, 'sms');
    if (!codeResult.success) {
      return res.status(400).json({
        success: false,
        message: codeResult.message
      });
    }

    // 从数据库中查询用户
    const employee = await prisma.employee.findFirst({
      where: {
        phone
      }
    });

    if (!employee) {
      throw new OperationalError(401, '用户不存在');
    }

    // 检查用户状态
    if (employee.status !== 'ACTIVE') {
      throw new OperationalError(403, '用户账号已被禁用');
    }

    // 生成JWT令牌对
    const tokens = JWTUtils.generateTokenPair({
      userId: employee.id,
      username: employee.name,
      email: employee.email || '',
      role: employee.role,
      merchantId: employee.merchantId
    });

    // 更新最后登录时间
    await prisma.employee.update({
      where: { id: employee.id },
      data: { lastLogin: new Date() }
    });

    res.json({
        success: true,
        message: '登录成功',
        data: {
          user: {
            id: employee.id,
            username: employee.name,
            email: employee.email,
            fullName: employee.name,
            role: employee.role,
            status: employee.status,
            phone: employee.phone,
            merchantId: employee.merchantId
          },
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken
        }
      });
  } catch (error) {
    if (error instanceof OperationalError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    } else {
      console.error('手机号验证码登录错误:', error);
      res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
};

/**
 * 邮箱验证码登录
 */
export const emailLogin = async (req: Request, res: Response) => {
  try {
    const { email, code } = req.body;

    // 验证验证码
    const codeResult = verifyCodeService.verifyCode(email, code, 'email');
    if (!codeResult.success) {
      return res.status(400).json({
        success: false,
        message: codeResult.message
      });
    }

    // 从数据库中查询用户
    const employee = await prisma.employee.findFirst({
      where: {
        email
      }
    });

    if (!employee) {
      throw new OperationalError(401, '用户不存在');
    }

    // 检查用户状态
    if (employee.status !== 'ACTIVE') {
      throw new OperationalError(403, '用户账号已被禁用');
    }

    // 生成JWT令牌对
    const tokens = JWTUtils.generateTokenPair({
      userId: employee.id,
      username: employee.name,
      email: employee.email || '',
      role: employee.role,
      merchantId: employee.merchantId
    });

    // 更新最后登录时间
    await prisma.employee.update({
      where: { id: employee.id },
      data: { lastLogin: new Date() }
    });

    res.json({
        success: true,
        message: '登录成功',
        data: {
          user: {
            id: employee.id,
            username: employee.name,
            email: employee.email,
            fullName: employee.name,
            role: employee.role,
            status: employee.status,
            phone: employee.phone,
            merchantId: employee.merchantId
          },
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken
        }
      });
  } catch (error) {
    if (error instanceof OperationalError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    } else {
      console.error('邮箱验证码登录错误:', error);
      res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
};

/**
 * 验证码注册
 */
export const registerWithCode = async (req: Request, res: Response) => {
  try {
    const { name, phone, email, password, role, code } = req.body;

    // 验证验证码
    const codeResult = verifyCodeService.verifyCode(phone, code, 'sms');
    if (!codeResult.success) {
      return res.status(400).json({
        success: false,
        message: codeResult.message
      });
    }

    // 检查手机号是否已存在
    const existingPhone = await prisma.employee.findFirst({
      where: { phone }
    });

    if (existingPhone) {
      throw new OperationalError(400, '手机号已被注册');
    }

    // 检查邮箱是否已存在（如果提供）
    if (email) {
      const existingEmail = await prisma.employee.findFirst({
        where: { email }
      });

      if (existingEmail) {
        throw new OperationalError(400, '邮箱已被注册');
      }
    }

    // 密码加密
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建默认商户（如果是第一个用户）
    let merchantId: string;
    const merchantCount = await prisma.merchant.count();
    
    if (merchantCount === 0) {
      // 查找或创建默认的基础套餐
      let basicPlan = await prisma.merchantPlan.findFirst({ where: { name: 'basic' } });
      
      if (!basicPlan) {
        // 创建基础套餐
        basicPlan = await prisma.merchantPlan.create({
          data: {
            name: 'basic',
            description: '基础版套餐',
            price: 0,
            period: 'monthly',
            propertyLimit: 100,
            tenantLimit: 500,
            features: JSON.stringify({ marketing: false, financeAdvanced: false, channelsExternal: false }),
            status: 'active'
          }
        });
      }
      
      // 创建默认商户
      const merchant = await prisma.merchant.create({
        data: {
          name: `${name}的公寓`,
          planId: basicPlan.id,
          propertyCount: 0,
          propertyLimit: basicPlan.propertyLimit,
          features: basicPlan.features,
          status: 'ACTIVE',
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 默认一年有效期
        }
      });
      merchantId = merchant.id;
    } else {
      // 使用第一个商户（简化处理，实际应根据业务逻辑分配）
      const merchant = await prisma.merchant.findFirst();
      if (!merchant) {
        throw new OperationalError(500, '商户不存在');
      }
      merchantId = merchant.id;
    }

    // 创建用户
    const employee = await prisma.employee.create({
      data: {
        name,
        phone,
        email,
        password: hashedPassword,
        role: role || 'operation',
        status: 'ACTIVE',
        merchantId
      }
    });

    // 生成JWT令牌对
    const tokens = JWTUtils.generateTokenPair({
      userId: employee.id,
      username: employee.name,
      email: employee.email || '',
      role: employee.role,
      merchantId: employee.merchantId
    });

    res.status(201).json({
        success: true,
        message: '注册成功',
        data: {
          user: {
            id: employee.id,
            username: employee.name,
            email: employee.email,
            fullName: employee.name,
            role: employee.role,
            status: employee.status,
            phone: employee.phone,
            merchantId: employee.merchantId
          },
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken
        }
      });
  } catch (error) {
    if (error instanceof OperationalError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    } else {
      console.error('验证码注册错误:', error);
      res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
};

/**
 * 忘记密码
 */
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { target, type } = req.body;

    // 检查用户是否存在
    let existingUser;
    if (type === 'sms') {
      existingUser = await prisma.employee.findFirst({
        where: { phone: target }
      });
    } else {
      existingUser = await prisma.employee.findFirst({
        where: { email: target }
      });
    }

    if (!existingUser) {
      return res.json({
        success: true,
        message: '验证码发送成功' // 不泄露用户是否存在
      });
    }

    // 发送验证码
    const result = await verifyCodeService.sendVerifyCode(target, VERIFY_CODE_TYPES.FORGOT_PASSWORD, type);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    console.error('忘记密码错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误'
    });
  }
};

/**
 * 重置密码
 */
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { target, type, code, newPassword } = req.body;

    // 验证验证码
    const codeResult = verifyCodeService.verifyCode(target, code, type);
    if (!codeResult.success) {
      return res.status(400).json({
        success: false,
        message: codeResult.message
      });
    }

    // 查找用户
    let employee;
    if (type === 'sms') {
      employee = await prisma.employee.findFirst({
        where: { phone: target }
      });
    } else {
      employee = await prisma.employee.findFirst({
        where: { email: target }
      });
    }

    if (!employee) {
      throw new OperationalError(404, '用户不存在');
    }

    // 密码加密
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 更新密码
    await prisma.employee.update({
      where: { id: employee.id },
      data: { password: hashedPassword }
    });

    res.json({
      success: true,
      message: '密码重置成功'
    });
  } catch (error) {
    if (error instanceof OperationalError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    } else {
      console.error('重置密码错误:', error);
      res.status(500).json({
        success: false,
        message: '服务器内部错误'
      });
    }
  }
};