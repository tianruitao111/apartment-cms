-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_transactions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "billId" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "method" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "paidAt" DATETIME,
    "payerName" TEXT NOT NULL,
    "txnId" TEXT,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "transactions_billId_fkey" FOREIGN KEY ("billId") REFERENCES "bills" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_transactions" ("amount", "billId", "createdAt", "description", "id", "method", "paidAt", "payerName", "status", "txnId", "updatedAt") SELECT "amount", "billId", "createdAt", "description", "id", "method", "paidAt", "payerName", "status", "txnId", "updatedAt" FROM "transactions";
DROP TABLE "transactions";
ALTER TABLE "new_transactions" RENAME TO "transactions";
CREATE UNIQUE INDEX "transactions_billId_key" ON "transactions"("billId");
CREATE UNIQUE INDEX "transactions_txnId_key" ON "transactions"("txnId");
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
