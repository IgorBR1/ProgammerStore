-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "gatewayStatus" TEXT,
ADD COLUMN     "pixCode" TEXT,
ADD COLUMN     "simulated" BOOLEAN;
