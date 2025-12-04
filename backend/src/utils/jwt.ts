import * as jwt from 'jsonwebtoken';
import { logger } from './logger';

// JWT载荷接口
export interface JWTPayload {
  userId: string;
  username: string;
  email: string;
  role: string;
  merchantId: string;
  iat?: number;
  exp?: number;
}

// Token配对
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

// JWT工具类
export class JWTUtils {
  private static readonly ACCESS_TOKEN_SECRET = process.env.JWT_SECRET || 'your_default_secret';
  private static readonly REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH_SECRET || 'your_default_refresh_secret';
  private static readonly ACCESS_TOKEN_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
  private static readonly REFRESH_TOKEN_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

  /**
   * 生成访问令牌
   */
  static generateAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
    try {
      // @ts-ignore
      return jwt.sign(payload, this.ACCESS_TOKEN_SECRET, {
        expiresIn: this.ACCESS_TOKEN_EXPIRES_IN,
        issuer: 'apartment-management',
        audience: 'apartment-management-client'
      });
    } catch (error) {
      logger.error('生成访问令牌失败:', error);
      throw new Error('令牌生成失败');
    }
  }

  /**
   * 生成刷新令牌
   */
  static generateRefreshToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
    try {
      // @ts-ignore
      return jwt.sign(payload, this.REFRESH_TOKEN_SECRET, {
        expiresIn: this.REFRESH_TOKEN_EXPIRES_IN,
        issuer: 'apartment-management',
        audience: 'apartment-management-client'
      });
    } catch (error) {
      logger.error('生成刷新令牌失败:', error);
      throw new Error('刷新令牌生成失败');
    }
  }

  /**
   * 生成令牌对
   */
  static generateTokenPair(payload: Omit<JWTPayload, 'iat' | 'exp'>): TokenPair {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload)
    };
  }

  /**
   * 验证访问令牌
   */
  static verifyAccessToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, this.ACCESS_TOKEN_SECRET, {
        issuer: 'apartment-management',
        audience: 'apartment-management-client'
      }) as JWTPayload;
      
      return decoded;
    } catch (error) {
      logger.error('访问令牌验证失败:', error);
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('访问令牌已过期');
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('无效的访问令牌');
      } else {
        throw new Error('令牌验证失败');
      }
    }
  }

  /**
   * 验证刷新令牌
   */
  static verifyRefreshToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, this.REFRESH_TOKEN_SECRET, {
        issuer: 'apartment-management',
        audience: 'apartment-management-client'
      }) as JWTPayload;
      
      return decoded;
    } catch (error) {
      logger.error('刷新令牌验证失败:', error);
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('刷新令牌已过期');
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('无效的刷新令牌');
      } else {
        throw new Error('刷新令牌验证失败');
      }
    }
  }

  /**
   * 从Authorization头中提取令牌
   */
  static extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader) {
      return null;
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return null;
    }

    return parts[1];
  }

  /**
   * 获取令牌过期时间
   */
  static getTokenExpiration(token: string): Date | null {
    try {
      const decoded = jwt.decode(token) as any;
      if (decoded && decoded.exp) {
        return new Date(decoded.exp * 1000);
      }
      return null;
    } catch (error) {
      logger.error('获取令牌过期时间失败:', error);
      return null;
    }
  }

  /**
   * 检查令牌是否即将过期（5分钟内）
   */
  static isTokenExpiringSoon(token: string): boolean {
    const expiration = this.getTokenExpiration(token);
    if (!expiration) return true;

    const fiveMinutesFromNow = new Date(Date.now() + 5 * 60 * 1000);
    return expiration <= fiveMinutesFromNow;
  }

  /**
   * 解码令牌（不验证）
   */
  static decodeToken(token: string): JWTPayload | null {
    try {
      return jwt.decode(token) as JWTPayload;
    } catch (error) {
      logger.error('解码令牌失败:', error);
      return null;
    }
  }
}