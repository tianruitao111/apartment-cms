import { logger } from '../utils/logger';

// Alert types
export enum AlertType {
  CRITICAL = 'critical',
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info'
}

// Alert interface
export interface Alert {
  type: AlertType;
  title: string;
  message: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

// Alert manager class
export class AlertManager {
  private static instance: AlertManager;
  private alerts: Alert[] = [];

  private constructor() {}

  public static getInstance(): AlertManager {
    if (!AlertManager.instance) {
      AlertManager.instance = new AlertManager();
    }
    return AlertManager.instance;
  }

  // Send alert
  public sendAlert(alert: Alert): void {
    this.alerts.push(alert);
    
    // Log based on severity
    const logData = {
      type: alert.type,
      title: alert.title,
      message: alert.message,
      timestamp: alert.timestamp,
      metadata: alert.metadata
    };

    switch (alert.type) {
      case AlertType.CRITICAL:
        logger.error('CRITICAL ALERT', logData);
        break;
      case AlertType.ERROR:
        logger.error('ERROR ALERT', logData);
        break;
      case AlertType.WARNING:
        logger.warn('WARNING ALERT', logData);
        break;
      case AlertType.INFO:
        logger.info('INFO ALERT', logData);
        break;
    }

    // Here you would integrate with external alerting services like:
    // - Email notifications
    // - Slack/Teams webhooks
    // - PagerDuty
    // - SMS notifications
  }

  // Get recent alerts
  public getRecentAlerts(limit: number = 50): Alert[] {
    return this.alerts
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  // Clear old alerts (older than 24 hours)
  public clearOldAlerts(): void {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    this.alerts = this.alerts.filter(alert => alert.timestamp > twentyFourHoursAgo);
  }
}

// Alert helper functions
export const alertFunctions = {
  // Database connection alert
  databaseConnectionFailed: (error: any) => {
    const alertManager = AlertManager.getInstance();
    alertManager.sendAlert({
      type: AlertType.CRITICAL,
      title: 'Database Connection Failed',
      message: 'Unable to connect to the database',
      timestamp: new Date(),
      metadata: { error: error.message }
    });
  },

  // High error rate alert
  highErrorRate: (errorCount: number, threshold: number) => {
    const alertManager = AlertManager.getInstance();
    alertManager.sendAlert({
      type: AlertType.ERROR,
      title: 'High Error Rate Detected',
      message: `Error rate (${errorCount}) exceeds threshold (${threshold})`,
      timestamp: new Date(),
      metadata: { errorCount, threshold }
    });
  },

  // Memory usage alert
  highMemoryUsage: (usage: number, threshold: number) => {
    const alertManager = AlertManager.getInstance();
    alertManager.sendAlert({
      type: AlertType.WARNING,
      title: 'High Memory Usage',
      message: `Memory usage (${usage}%) exceeds threshold (${threshold}%)`,
      timestamp: new Date(),
      metadata: { usage, threshold }
    });
  },

  // Service unavailable alert
  serviceUnavailable: (service: string, error: any) => {
    const alertManager = AlertManager.getInstance();
    alertManager.sendAlert({
      type: AlertType.CRITICAL,
      title: `${service} Service Unavailable`,
      message: `Service ${service} is not responding`,
      timestamp: new Date(),
      metadata: { service, error: error.message }
    });
  }
};