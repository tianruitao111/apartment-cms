import { Request, Response } from 'express';
import { DataManagementService } from '@/services/dataManagementService';
import { logger } from '@/utils/logger';

export const exportProperties = async (req: Request, res: Response) => {
    try {
        const service = new DataManagementService();
        const excelBuffer = await service.exportPropertiesToExcel();

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=properties.xlsx');
        res.send(excelBuffer);
    } catch (error: any) {
        logger.error('Failed to export properties:', error);
        res.status(500).json({ success: false, message: '导出失败', error: error.message });
    }
};

export const importProperties = async (req: Request, res: Response) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: '请上传文件' });
    }

    try {
        const service = new DataManagementService();
        const result = await service.importPropertiesFromExcel(req.file.buffer);

        return res.status(200).json({ success: true, message: '导入成功', data: result });
    } catch (error: any) {
        logger.error('Failed to import properties:', error);
        res.status(400).json({ success: false, message: '导入失败', error: error.message });
        return;
    }
};
