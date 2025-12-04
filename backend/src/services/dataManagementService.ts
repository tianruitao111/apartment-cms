import * as xlsx from 'xlsx';
import prisma from '../utils/prisma';

export class DataManagementService {

    async exportPropertiesToExcel(): Promise<Buffer> {
        const properties = await prisma.property.findMany({
            include: {
                merchant: {
                    select: {
                        name: true
                    }
                }
            }
        });

        const worksheet = xlsx.utils.json_to_sheet(properties);
        const workbook = xlsx.utils.book_new();
        xlsx.utils.book_append_sheet(workbook, worksheet, 'Properties');

        return xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    }

    async importPropertiesFromExcel(buffer: Buffer): Promise<any> {
        const workbook = xlsx.read(buffer, { type: 'buffer' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const data: any[] = xlsx.utils.sheet_to_json(worksheet);

        let successCount = 0;
        let errorCount = 0;
        const errors: any[] = [];

        for (const item of data) {
            try {
                // 数据清洗和转换
                await prisma.property.create({
                    data: item as any
                });
                successCount++;
            } catch (error: any) {
                errorCount++;
                errors.push({ item, error: error.message });
            }
        }

        return { successCount, errorCount, errors };
    }
}
