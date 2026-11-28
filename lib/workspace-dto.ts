/**
 * Client-safe shapes for the shipment workspace. Every timestamp is an ISO
 * string so the same payload works from a server component or a JSON response.
 */

export type OptionDto = { id: string; name: string; code?: string | null };

export type ShipmentSummaryDto = {
  id: string;
  reference: string;
  direction: string;
  status: string;
  transportMode: string;
  shipmentType: string;
  customerId: string;
  customerName: string;
  acidNumber: string | null;
  acidStatus: string;
  ucReference: string | null;
  incoterms: string | null;
  hsCode: string | null;
  commodityCategory: string | null;
  goodsValueMinor: number | null;
  goodsCurrency: string;
  acidIssuedAt: string | null;
  nafezaReference: string | null;
  terminal: string | null;
  portOfLoading: string | null;
  portOfDischarge: string | null;
  deliveryLocation: string | null;
  freightStatus: string;
  customsStatus: string;
  transportStatus: string;
  warehouseStatus: string;
  documentStatus: string;
  financeStatus: string;
  closedAt: string | null;
  customsBrokerName: string | null;
  operationsOwnerName: string | null;
};

export type FreightBookingDto = {
  id: string;
  reference: string;
  mode: string;
  direction: string;
  status: string;
  carrierId: string | null;
  forwarderId: string | null;
  carrierName: string | null;
  forwarderName: string | null;
  bookingNumber: string | null;
  masterBlNumber: string | null;
  houseBlNumber: string | null;
  awbNumber: string | null;
  vessel: string | null;
  voyage: string | null;
  flightNumber: string | null;
  portOfLoading: string | null;
  portOfDischarge: string | null;
  terminal: string | null;
  etd: string | null;
  eta: string | null;
  atd: string | null;
  ata: string | null;
  notes: string | null;
};

export type ContainerDto = {
  id: string;
  number: string;
  sealNumber: string | null;
  type: string;
  status: string;
  shipmentId: string | null;
  bookingId: string;
  grossWeightKg: number | null;
  gateOutAt: string | null;
  emptyReturnDueAt: string | null;
  emptyReturnedAt: string | null;
  notes: string | null;
};

export type CustomsDeclarationDto = {
  id: string;
  number: string;
  type: string;
  status: string;
  submittedAt: string | null;
  acceptedAt: string | null;
  notes: string | null;
};

export type CustomsInspectionDto = {
  id: string;
  authority: string;
  status: string;
  requestedAt: string | null;
  scheduledAt: string | null;
  inspectedAt: string | null;
  result: string | null;
  sampleReference: string | null;
  reportReference: string | null;
  notes: string | null;
};

export type CustomsPaymentDto = {
  id: string;
  kind: string;
  reference: string | null;
  receiptReference: string | null;
  amountMinor: number;
  currency: string;
  paidAt: string | null;
  paidTo: string | null;
  notes: string | null;
};

export type CustomsProcedureDto = {
  id: string;
  stage: string;
  status: string;
  authority: string | null;
  notes: string | null;
  startedAt: string | null;
  completedAt: string | null;
  completedByName: string | null;
};

export type CustomsCaseDto = {
  id: string;
  reference: string;
  type: string;
  status: string;
  brokerName: string | null;
  customsOffice: string | null;
  declarationNumber: string | null;
  acidNumber: string | null;
  ucReference: string | null;
  hsCode: string | null;
  valuationAmountMinor: number | null;
  valuationCurrency: string | null;
  valuationSource: string | null;
  valuationAssessedByName: string | null;
  valuationAssessedAt: string | null;
  preferentialTreatment: string | null;
  releasePermitReference: string | null;
  releasedAt: string | null;
  portWithdrawalEligible: boolean;
  withdrawnAt: string | null;
  notes: string | null;
  declarations: CustomsDeclarationDto[];
  inspections: CustomsInspectionDto[];
  payments: CustomsPaymentDto[];
  procedures: CustomsProcedureDto[];
};

export type TransportStopDto = {
  id: string;
  sequence: number;
  type: string;
  location: string;
  plannedAt: string | null;
  arrivedAt: string | null;
  completedAt: string | null;
  notes: string | null;
};

export type DeliveryProofDto = {
  id: string;
  receivedByName: string;
  receivedAt: string;
  condition: string;
  fileReference: string | null;
  notes: string | null;
};

export type TransportOrderDto = {
  id: string;
  reference: string;
  status: string;
  serviceType: string;
  shipmentId: string | null;
  shipmentReference: string | null;
  transportCompanyName: string | null;
  vehicleId: string | null;
  vehiclePlate: string | null;
  vehicleType: string | null;
  driverId: string | null;
  driverName: string | null;
  containerId: string | null;
  containerNumber: string | null;
  pickupLocation: string;
  deliveryLocation: string;
  cargoDescription: string | null;
  weightKg: number | null;
  dispatchAt: string | null;
  pickupAt: string | null;
  arrivalAt: string | null;
  deliveredAt: string | null;
  delayReason: string | null;
  deliveryException: string | null;
  exceptionDocumentedBy: string | null;
  containerReturnDueAt: string | null;
  emptyContainerReturnedAt: string | null;
  notes: string | null;
  stops: TransportStopDto[];
  proof: DeliveryProofDto | null;
};

export type DocumentDto = {
  id: string;
  type: string;
  reference: string | null;
  issueDate: string | null;
  expiryDate: string | null;
  validationStatus: string;
  fileReference: string | null;
  notes: string | null;
  uploadedByName: string | null;
  createdAt: string;
};

export type CostDto = {
  id: string;
  category: string;
  description: string | null;
  vendorName: string | null;
  currency: string;
  amountMinor: number;
  fxRate: number;
  taxMinor: number;
  isEstimate: boolean;
  paymentStatus: string;
  paymentReference: string | null;
  invoiceId: string | null;
  incurredAt: string | null;
  sharedCostId: string | null;
  allocationSharePct: number | null;
  notes: string | null;
};

export type RevenueDto = {
  id: string;
  category: string;
  description: string | null;
  currency: string;
  amountMinor: number;
  fxRate: number;
  taxMinor: number;
  isEstimate: boolean;
  recognizedAt: string | null;
  invoiceId: string | null;
  notes: string | null;
};

export type InvoiceDto = {
  id: string;
  number: string;
  direction: string;
  status: string;
  customerName: string | null;
  supplierName: string | null;
  issueDate: string | null;
  dueDate: string | null;
  currency: string;
  totalMinor: number;
  paidMinor: number;
  notes: string | null;
};

export type WarehouseMovementDto = {
  id: string;
  warehouseName: string;
  warehouseCode: string;
  type: string;
  quantity: number;
  unit: string;
  occurredAt: string;
  reference: string | null;
  customsSupervised: boolean;
  notes: string | null;
};

export type EventDto = {
  id: string;
  category: string;
  status: string | null;
  eventAt: string;
  location: string | null;
  description: string;
  isCustomerVisible: boolean;
  source: string;
  createdByEmail: string | null;
};

export type RequirementDto = {
  id: string;
  commodityCategory: string;
  direction: string;
  authority: string;
  documentType: string;
  isMandatory: boolean;
  notes: string | null;
};

export type VehicleOptionDto = {
  id: string;
  plateNumber: string;
  type: string;
  status: string;
};

export type DriverOptionDto = {
  id: string;
  name: string;
  licenseNumber: string;
  status: string;
};

export type WarehouseOptionDto = { id: string; code: string; name: string };

export type DocumentCheckDto = {
  status: string;
  required: string[];
  missing: string[];
  invalid: string[];
  waived: string[];
};

export type ProfitabilityDto = {
  estimatedCostMinor: number;
  actualCostMinor: number;
  actualRevenueMinor: number;
  estimatedRevenueMinor: number;
  profitMinor: number;
  marginPct: number | null;
  unpaidCostMinor: number;
};

export type ShipmentWorkspace = {
  shipment: ShipmentSummaryDto;
  booking: FreightBookingDto | null;
  containers: ContainerDto[];
  customsCase: CustomsCaseDto | null;
  transportOrders: TransportOrderDto[];
  documents: DocumentDto[];
  costs: CostDto[];
  revenues: RevenueDto[];
  invoices: InvoiceDto[];
  movements: WarehouseMovementDto[];
  events: EventDto[];
  requirements: RequirementDto[];
  documentCheck: DocumentCheckDto;
  profitability: ProfitabilityDto;
  options: {
    suppliers: OptionDto[];
    vehicles: VehicleOptionDto[];
    drivers: DriverOptionDto[];
    warehouses: WarehouseOptionDto[];
  };
};
