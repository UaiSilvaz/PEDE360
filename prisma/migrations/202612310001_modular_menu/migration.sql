ALTER TABLE "OptionGroup" ADD COLUMN "pricingMode" TEXT NOT NULL DEFAULT 'SUM', ADD COLUMN "allowRepeat" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Order" ADD COLUMN "deliveryLatitude" DOUBLE PRECISION, ADD COLUMN "deliveryLongitude" DOUBLE PRECISION;
ALTER TABLE "OptionGroup" ADD CONSTRAINT "OptionGroup_pricingMode_check" CHECK ("pricingMode" IN ('SUM','MAX','AVERAGE','REMOVE'));
ALTER TABLE "Order" ADD CONSTRAINT "Order_delivery_coordinates_check" CHECK (("deliveryLatitude" IS NULL AND "deliveryLongitude" IS NULL) OR ("deliveryLatitude" IS NOT NULL AND "deliveryLongitude" IS NOT NULL AND "deliveryLatitude" BETWEEN -90 AND 90 AND "deliveryLongitude" BETWEEN -180 AND 180));
