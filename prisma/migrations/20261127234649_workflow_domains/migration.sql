-- CreateTable
CREATE TABLE "freight_bookings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reference" TEXT NOT NULL,
    "mode" TEXT NOT NULL DEFAULT 'FCL',
    "direction" TEXT NOT NULL DEFAULT 'IMPORT',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "carrier_id" TEXT,
    "forwarder_id" TEXT,
    "booking_number" TEXT,
    "master_bl_number" TEXT,
    "house_bl_number" TEXT,
    "awb_number" TEXT,
    "vessel" TEXT,
    "voyage" TEXT,
    "flight_number" TEXT,
    "port_of_loading" TEXT,
    "port_of_discharge" TEXT,
    "terminal" TEXT,
    "etd" DATETIME,
    "eta" DATETIME,
    "atd" DATETIME,
    "ata" DATETIME,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    CONSTRAINT "freight_bookings_carrier_id_fkey" FOREIGN KEY ("carrier_id") REFERENCES "suppliers" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "freight_bookings_forwarder_id_fkey" FOREIGN KEY ("forwarder_id") REFERENCES "suppliers" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "containers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "booking_id" TEXT NOT NULL,
    "shipment_id" TEXT,
    "number" TEXT NOT NULL,
    "seal_number" TEXT,
    "type" TEXT NOT NULL DEFAULT 'DRY_20',
    "status" TEXT NOT NULL DEFAULT 'PLANNED',
    "gross_weight_kg" REAL,
    "tare_weight_kg" REAL,
    "gate_out_at" DATETIME,
    "empty_return_due_at" DATETIME,
    "empty_returned_at" DATETIME,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "containers_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "freight_bookings" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "containers_shipment_id_fkey" FOREIGN KEY ("shipment_id") REFERENCES "shipments" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "customs_clearance_cases" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reference" TEXT NOT NULL,
    "shipment_id" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'IMPORT',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "broker_id" TEXT,
    "customs_office" TEXT,
    "declaration_number" TEXT,
    "acid_number" TEXT,
    "uc_reference" TEXT,
    "hs_code" TEXT,
    "valuation_amount_minor" INTEGER,
    "valuation_currency" TEXT,
    "valuation_source" TEXT,
    "valuation_assessed_by_id" TEXT,
    "valuation_assessed_at" DATETIME,
    "preferential_treatment" TEXT,
    "release_permit_reference" TEXT,
    "released_at" DATETIME,
    "port_withdrawal_eligible" BOOLEAN NOT NULL DEFAULT false,
    "withdrawn_at" DATETIME,
    "notes" TEXT,
    "created_by_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    CONSTRAINT "customs_clearance_cases_shipment_id_fkey" FOREIGN KEY ("shipment_id") REFERENCES "shipments" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "customs_clearance_cases_broker_id_fkey" FOREIGN KEY ("broker_id") REFERENCES "suppliers" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "customs_clearance_cases_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "customs_clearance_cases_valuation_assessed_by_id_fkey" FOREIGN KEY ("valuation_assessed_by_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "customs_declarations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "case_id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'IMPORT',
    "status" TEXT NOT NULL DEFAULT 'PREPARED',
    "submitted_at" DATETIME,
    "accepted_at" DATETIME,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "customs_declarations_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "customs_clearance_cases" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "customs_inspections" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "case_id" TEXT NOT NULL,
    "authority" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'REQUESTED',
    "requested_at" DATETIME,
    "scheduled_at" DATETIME,
    "inspected_at" DATETIME,
    "result" TEXT,
    "sample_reference" TEXT,
    "report_reference" TEXT,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "customs_inspections_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "customs_clearance_cases" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "customs_payments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "case_id" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'DUTIES',
    "reference" TEXT,
    "receipt_reference" TEXT,
    "amount_minor" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'EGP',
    "paid_at" DATETIME,
    "paid_to" TEXT,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "customs_payments_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "customs_clearance_cases" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "customs_procedures" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "case_id" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "authority" TEXT,
    "notes" TEXT,
    "started_at" DATETIME,
    "completed_at" DATETIME,
    "completed_by_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "customs_procedures_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "customs_clearance_cases" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "customs_procedures_completed_by_id_fkey" FOREIGN KEY ("completed_by_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "regulatory_requirements" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "commodity_category" TEXT NOT NULL,
    "direction" TEXT NOT NULL DEFAULT 'IMPORT',
    "authority" TEXT NOT NULL,
    "document_type" TEXT NOT NULL,
    "is_mandatory" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "transport_orders" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reference" TEXT NOT NULL,
    "shipment_id" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING_ASSIGNMENT',
    "service_type" TEXT NOT NULL DEFAULT 'PORT_TO_DOOR',
    "transport_company_id" TEXT,
    "vehicle_id" TEXT,
    "driver_id" TEXT,
    "container_id" TEXT,
    "pickup_location" TEXT NOT NULL,
    "delivery_location" TEXT NOT NULL,
    "cargo_description" TEXT,
    "weight_kg" REAL,
    "dispatch_at" DATETIME,
    "pickup_at" DATETIME,
    "arrival_at" DATETIME,
    "delivered_at" DATETIME,
    "delay_reason" TEXT,
    "delivery_exception" TEXT,
    "exception_documented_by" TEXT,
    "container_return_due_at" DATETIME,
    "empty_container_returned_at" DATETIME,
    "notes" TEXT,
    "created_by_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    CONSTRAINT "transport_orders_shipment_id_fkey" FOREIGN KEY ("shipment_id") REFERENCES "shipments" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "transport_orders_transport_company_id_fkey" FOREIGN KEY ("transport_company_id") REFERENCES "suppliers" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "transport_orders_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "transport_orders_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "drivers" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "transport_orders_container_id_fkey" FOREIGN KEY ("container_id") REFERENCES "containers" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "transport_orders_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "transport_stops" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "order_id" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'STOP',
    "location" TEXT NOT NULL,
    "planned_at" DATETIME,
    "arrived_at" DATETIME,
    "completed_at" DATETIME,
    "notes" TEXT,
    CONSTRAINT "transport_stops_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "transport_orders" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "vehicles" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "plate_number" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'CONTAINER_TRUCK',
    "ownership" TEXT NOT NULL DEFAULT 'OWNED',
    "supplier_id" TEXT,
    "capacity_kg" REAL,
    "registration_expiry" DATETIME,
    "permit_expiry" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    CONSTRAINT "vehicles_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "drivers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "license_number" TEXT NOT NULL,
    "license_expiry" DATETIME,
    "supplier_id" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    CONSTRAINT "drivers_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "delivery_proofs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "order_id" TEXT NOT NULL,
    "received_by_name" TEXT NOT NULL,
    "received_at" DATETIME NOT NULL,
    "condition" TEXT NOT NULL DEFAULT 'OK',
    "file_reference" TEXT,
    "notes" TEXT,
    "created_by_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "delivery_proofs_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "transport_orders" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "warehouses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'GENERAL',
    "capacity_m3" REAL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "warehouse_movements" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "warehouse_id" TEXT NOT NULL,
    "shipment_id" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'RECEIPT',
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "unit" TEXT NOT NULL DEFAULT 'PACKAGE',
    "occurred_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reference" TEXT,
    "customs_supervised" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "warehouse_movements_warehouse_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "warehouses" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "warehouse_movements_shipment_id_fkey" FOREIGN KEY ("shipment_id") REFERENCES "shipments" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "shipment_documents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shipment_id" TEXT NOT NULL,
    "customs_case_id" TEXT,
    "transport_order_id" TEXT,
    "type" TEXT NOT NULL,
    "reference" TEXT,
    "issue_date" DATETIME,
    "expiry_date" DATETIME,
    "validation_status" TEXT NOT NULL DEFAULT 'PENDING',
    "file_reference" TEXT,
    "notes" TEXT,
    "uploaded_by_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    CONSTRAINT "shipment_documents_shipment_id_fkey" FOREIGN KEY ("shipment_id") REFERENCES "shipments" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "shipment_documents_customs_case_id_fkey" FOREIGN KEY ("customs_case_id") REFERENCES "customs_clearance_cases" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipment_documents_transport_order_id_fkey" FOREIGN KEY ("transport_order_id") REFERENCES "transport_orders" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipment_documents_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "shipment_costs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shipment_id" TEXT NOT NULL,
    "booking_id" TEXT,
    "transport_order_id" TEXT,
    "invoice_id" TEXT,
    "vendor_id" TEXT,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'EGP',
    "amount_minor" INTEGER NOT NULL,
    "fx_rate" REAL NOT NULL DEFAULT 1,
    "tax_minor" INTEGER NOT NULL DEFAULT 0,
    "is_estimate" BOOLEAN NOT NULL DEFAULT false,
    "payment_status" TEXT NOT NULL DEFAULT 'UNPAID',
    "payment_reference" TEXT,
    "shared_cost_id" TEXT,
    "allocation_share_pct" REAL,
    "incurred_at" DATETIME,
    "notes" TEXT,
    "created_by_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    CONSTRAINT "shipment_costs_shipment_id_fkey" FOREIGN KEY ("shipment_id") REFERENCES "shipments" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "shipment_costs_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "freight_bookings" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipment_costs_transport_order_id_fkey" FOREIGN KEY ("transport_order_id") REFERENCES "transport_orders" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipment_costs_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "shipment_invoices" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipment_costs_vendor_id_fkey" FOREIGN KEY ("vendor_id") REFERENCES "suppliers" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipment_costs_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipment_costs_shared_cost_id_fkey" FOREIGN KEY ("shared_cost_id") REFERENCES "shipment_costs" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "shipment_revenues" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shipment_id" TEXT NOT NULL,
    "invoice_id" TEXT,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'EGP',
    "amount_minor" INTEGER NOT NULL,
    "fx_rate" REAL NOT NULL DEFAULT 1,
    "tax_minor" INTEGER NOT NULL DEFAULT 0,
    "is_estimate" BOOLEAN NOT NULL DEFAULT false,
    "recognized_at" DATETIME,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    CONSTRAINT "shipment_revenues_shipment_id_fkey" FOREIGN KEY ("shipment_id") REFERENCES "shipments" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "shipment_revenues_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "shipment_invoices" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "shipment_invoices" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "number" TEXT NOT NULL,
    "direction" TEXT NOT NULL DEFAULT 'RECEIVABLE',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "shipment_id" TEXT,
    "customer_id" TEXT,
    "supplier_id" TEXT,
    "issue_date" DATETIME,
    "due_date" DATETIME,
    "currency" TEXT NOT NULL DEFAULT 'EGP',
    "total_minor" INTEGER NOT NULL DEFAULT 0,
    "paid_minor" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "created_by_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    CONSTRAINT "shipment_invoices_shipment_id_fkey" FOREIGN KEY ("shipment_id") REFERENCES "shipments" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipment_invoices_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipment_invoices_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipment_invoices_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_shipment_events" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shipment_id" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'GENERAL',
    "status" TEXT,
    "event_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "location" TEXT,
    "description" TEXT NOT NULL,
    "reference_type" TEXT,
    "reference_id" TEXT,
    "is_customer_visible" BOOLEAN NOT NULL DEFAULT false,
    "source" TEXT NOT NULL DEFAULT 'MANUAL',
    "created_by_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "shipment_events_shipment_id_fkey" FOREIGN KEY ("shipment_id") REFERENCES "shipments" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "shipment_events_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_shipment_events" ("created_at", "created_by_id", "description", "event_at", "id", "is_customer_visible", "location", "shipment_id", "source", "status") SELECT "created_at", "created_by_id", "description", "event_at", "id", "is_customer_visible", "location", "shipment_id", "source", "status" FROM "shipment_events";
DROP TABLE "shipment_events";
ALTER TABLE "new_shipment_events" RENAME TO "shipment_events";
CREATE INDEX "shipment_events_shipment_id_event_at_idx" ON "shipment_events"("shipment_id", "event_at");
CREATE INDEX "shipment_events_status_idx" ON "shipment_events"("status");
CREATE INDEX "shipment_events_category_idx" ON "shipment_events"("category");
CREATE TABLE "new_shipments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reference" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "supplier_id" TEXT,
    "direction" TEXT NOT NULL DEFAULT 'IMPORT',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "transport_mode" TEXT NOT NULL DEFAULT 'AIR',
    "shipment_type" TEXT NOT NULL DEFAULT 'GENERAL',
    "incoterms" TEXT,
    "hs_code" TEXT,
    "commodity_category" TEXT,
    "goods_value_minor" INTEGER,
    "goods_currency" TEXT NOT NULL DEFAULT 'EGP',
    "acid_number" TEXT,
    "acid_issued_at" DATETIME,
    "acid_status" TEXT NOT NULL DEFAULT 'NOT_REQUIRED',
    "nafeza_reference" TEXT,
    "uc_reference" TEXT,
    "port_of_loading" TEXT,
    "port_of_discharge" TEXT,
    "terminal" TEXT,
    "origin_country" TEXT,
    "origin_city" TEXT,
    "destination_country" TEXT,
    "destination_city" TEXT,
    "delivery_location" TEXT,
    "cargo_description" TEXT,
    "packages" INTEGER NOT NULL DEFAULT 0,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "weight_kg" REAL NOT NULL DEFAULT 0,
    "volume_m3" REAL NOT NULL DEFAULT 0,
    "dimensions" TEXT,
    "shipper_name" TEXT,
    "shipper_address" TEXT,
    "consignee_name" TEXT,
    "consignee_address" TEXT,
    "customs_broker_id" TEXT,
    "operations_owner_id" TEXT,
    "assigned_to_id" TEXT,
    "created_by_id" TEXT,
    "freight_booking_id" TEXT,
    "freight_status" TEXT NOT NULL DEFAULT 'NOT_STARTED',
    "customs_status" TEXT NOT NULL DEFAULT 'NOT_STARTED',
    "transport_status" TEXT NOT NULL DEFAULT 'NOT_STARTED',
    "warehouse_status" TEXT NOT NULL DEFAULT 'NOT_STARTED',
    "document_status" TEXT NOT NULL DEFAULT 'PENDING',
    "finance_status" TEXT NOT NULL DEFAULT 'OPEN',
    "estimated_pickup_at" DATETIME,
    "estimated_delivery_at" DATETIME,
    "actual_pickup_at" DATETIME,
    "actual_delivery_at" DATETIME,
    "closed_at" DATETIME,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    CONSTRAINT "shipments_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "shipments_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipments_customs_broker_id_fkey" FOREIGN KEY ("customs_broker_id") REFERENCES "suppliers" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipments_operations_owner_id_fkey" FOREIGN KEY ("operations_owner_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipments_assigned_to_id_fkey" FOREIGN KEY ("assigned_to_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipments_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "shipments_freight_booking_id_fkey" FOREIGN KEY ("freight_booking_id") REFERENCES "freight_bookings" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_shipments" ("actual_delivery_at", "actual_pickup_at", "assigned_to_id", "cargo_description", "consignee_address", "consignee_name", "created_at", "created_by_id", "customer_id", "deleted_at", "destination_city", "destination_country", "dimensions", "estimated_delivery_at", "estimated_pickup_at", "id", "notes", "origin_city", "origin_country", "packages", "quantity", "reference", "shipment_type", "shipper_address", "shipper_name", "status", "supplier_id", "transport_mode", "updated_at", "volume_m3", "weight_kg") SELECT "actual_delivery_at", "actual_pickup_at", "assigned_to_id", "cargo_description", "consignee_address", "consignee_name", "created_at", "created_by_id", "customer_id", "deleted_at", "destination_city", "destination_country", "dimensions", "estimated_delivery_at", "estimated_pickup_at", "id", "notes", "origin_city", "origin_country", "packages", "quantity", "reference", "shipment_type", "shipper_address", "shipper_name", "status", "supplier_id", "transport_mode", "updated_at", "volume_m3", "weight_kg" FROM "shipments";
DROP TABLE "shipments";
ALTER TABLE "new_shipments" RENAME TO "shipments";
CREATE UNIQUE INDEX "shipments_reference_key" ON "shipments"("reference");
CREATE INDEX "shipments_customer_id_idx" ON "shipments"("customer_id");
CREATE INDEX "shipments_supplier_id_idx" ON "shipments"("supplier_id");
CREATE INDEX "shipments_status_idx" ON "shipments"("status");
CREATE INDEX "shipments_direction_idx" ON "shipments"("direction");
CREATE INDEX "shipments_transport_mode_idx" ON "shipments"("transport_mode");
CREATE INDEX "shipments_freight_status_idx" ON "shipments"("freight_status");
CREATE INDEX "shipments_customs_status_idx" ON "shipments"("customs_status");
CREATE INDEX "shipments_transport_status_idx" ON "shipments"("transport_status");
CREATE INDEX "shipments_document_status_idx" ON "shipments"("document_status");
CREATE INDEX "shipments_finance_status_idx" ON "shipments"("finance_status");
CREATE INDEX "shipments_acid_number_idx" ON "shipments"("acid_number");
CREATE INDEX "shipments_freight_booking_id_idx" ON "shipments"("freight_booking_id");
CREATE INDEX "shipments_created_at_idx" ON "shipments"("created_at");
CREATE INDEX "shipments_deleted_at_idx" ON "shipments"("deleted_at");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "freight_bookings_reference_key" ON "freight_bookings"("reference");

-- CreateIndex
CREATE INDEX "freight_bookings_status_idx" ON "freight_bookings"("status");

-- CreateIndex
CREATE INDEX "freight_bookings_mode_idx" ON "freight_bookings"("mode");

-- CreateIndex
CREATE INDEX "freight_bookings_direction_idx" ON "freight_bookings"("direction");

-- CreateIndex
CREATE INDEX "freight_bookings_deleted_at_idx" ON "freight_bookings"("deleted_at");

-- CreateIndex
CREATE INDEX "containers_shipment_id_idx" ON "containers"("shipment_id");

-- CreateIndex
CREATE INDEX "containers_status_idx" ON "containers"("status");

-- CreateIndex
CREATE UNIQUE INDEX "containers_booking_id_number_key" ON "containers"("booking_id", "number");

-- CreateIndex
CREATE UNIQUE INDEX "customs_clearance_cases_reference_key" ON "customs_clearance_cases"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "customs_clearance_cases_shipment_id_key" ON "customs_clearance_cases"("shipment_id");

-- CreateIndex
CREATE INDEX "customs_clearance_cases_status_idx" ON "customs_clearance_cases"("status");

-- CreateIndex
CREATE INDEX "customs_clearance_cases_type_idx" ON "customs_clearance_cases"("type");

-- CreateIndex
CREATE INDEX "customs_clearance_cases_deleted_at_idx" ON "customs_clearance_cases"("deleted_at");

-- CreateIndex
CREATE INDEX "customs_declarations_case_id_idx" ON "customs_declarations"("case_id");

-- CreateIndex
CREATE UNIQUE INDEX "customs_declarations_case_id_number_key" ON "customs_declarations"("case_id", "number");

-- CreateIndex
CREATE INDEX "customs_inspections_case_id_idx" ON "customs_inspections"("case_id");

-- CreateIndex
CREATE INDEX "customs_inspections_status_idx" ON "customs_inspections"("status");

-- CreateIndex
CREATE INDEX "customs_payments_case_id_idx" ON "customs_payments"("case_id");

-- CreateIndex
CREATE INDEX "customs_payments_kind_idx" ON "customs_payments"("kind");

-- CreateIndex
CREATE INDEX "customs_procedures_case_id_idx" ON "customs_procedures"("case_id");

-- CreateIndex
CREATE INDEX "customs_procedures_status_idx" ON "customs_procedures"("status");

-- CreateIndex
CREATE UNIQUE INDEX "customs_procedures_case_id_stage_key" ON "customs_procedures"("case_id", "stage");

-- CreateIndex
CREATE INDEX "regulatory_requirements_commodity_category_direction_is_active_idx" ON "regulatory_requirements"("commodity_category", "direction", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "transport_orders_reference_key" ON "transport_orders"("reference");

-- CreateIndex
CREATE INDEX "transport_orders_status_idx" ON "transport_orders"("status");

-- CreateIndex
CREATE INDEX "transport_orders_shipment_id_idx" ON "transport_orders"("shipment_id");

-- CreateIndex
CREATE INDEX "transport_orders_delivered_at_idx" ON "transport_orders"("delivered_at");

-- CreateIndex
CREATE INDEX "transport_orders_deleted_at_idx" ON "transport_orders"("deleted_at");

-- CreateIndex
CREATE INDEX "transport_stops_order_id_idx" ON "transport_stops"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "transport_stops_order_id_sequence_key" ON "transport_stops"("order_id", "sequence");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_plate_number_key" ON "vehicles"("plate_number");

-- CreateIndex
CREATE INDEX "vehicles_type_idx" ON "vehicles"("type");

-- CreateIndex
CREATE INDEX "vehicles_status_idx" ON "vehicles"("status");

-- CreateIndex
CREATE INDEX "vehicles_deleted_at_idx" ON "vehicles"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "drivers_license_number_key" ON "drivers"("license_number");

-- CreateIndex
CREATE INDEX "drivers_status_idx" ON "drivers"("status");

-- CreateIndex
CREATE INDEX "drivers_deleted_at_idx" ON "drivers"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "delivery_proofs_order_id_key" ON "delivery_proofs"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "warehouses_code_key" ON "warehouses"("code");

-- CreateIndex
CREATE INDEX "warehouses_status_idx" ON "warehouses"("status");

-- CreateIndex
CREATE INDEX "warehouse_movements_warehouse_id_occurred_at_idx" ON "warehouse_movements"("warehouse_id", "occurred_at");

-- CreateIndex
CREATE INDEX "warehouse_movements_shipment_id_idx" ON "warehouse_movements"("shipment_id");

-- CreateIndex
CREATE INDEX "shipment_documents_shipment_id_idx" ON "shipment_documents"("shipment_id");

-- CreateIndex
CREATE INDEX "shipment_documents_type_idx" ON "shipment_documents"("type");

-- CreateIndex
CREATE INDEX "shipment_documents_validation_status_idx" ON "shipment_documents"("validation_status");

-- CreateIndex
CREATE INDEX "shipment_documents_deleted_at_idx" ON "shipment_documents"("deleted_at");

-- CreateIndex
CREATE INDEX "shipment_costs_shipment_id_idx" ON "shipment_costs"("shipment_id");

-- CreateIndex
CREATE INDEX "shipment_costs_category_idx" ON "shipment_costs"("category");

-- CreateIndex
CREATE INDEX "shipment_costs_payment_status_idx" ON "shipment_costs"("payment_status");

-- CreateIndex
CREATE INDEX "shipment_costs_is_estimate_idx" ON "shipment_costs"("is_estimate");

-- CreateIndex
CREATE INDEX "shipment_costs_deleted_at_idx" ON "shipment_costs"("deleted_at");

-- CreateIndex
CREATE INDEX "shipment_revenues_shipment_id_idx" ON "shipment_revenues"("shipment_id");

-- CreateIndex
CREATE INDEX "shipment_revenues_category_idx" ON "shipment_revenues"("category");

-- CreateIndex
CREATE INDEX "shipment_revenues_deleted_at_idx" ON "shipment_revenues"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "shipment_invoices_number_key" ON "shipment_invoices"("number");

-- CreateIndex
CREATE INDEX "shipment_invoices_shipment_id_idx" ON "shipment_invoices"("shipment_id");

-- CreateIndex
CREATE INDEX "shipment_invoices_status_idx" ON "shipment_invoices"("status");

-- CreateIndex
CREATE INDEX "shipment_invoices_direction_idx" ON "shipment_invoices"("direction");

-- CreateIndex
CREATE INDEX "shipment_invoices_deleted_at_idx" ON "shipment_invoices"("deleted_at");
