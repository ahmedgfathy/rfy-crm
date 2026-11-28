"use client";

import {
  VEHICLE_TYPES,
  VEHICLE_TYPE_LABELS,
} from "@/lib/logistics";
import {
  ActionFeedback,
  Empty,
  Field,
  Panel,
  SubmitButton,
  formatDate,
  formValues,
  inputClass,
  useAction,
} from "@/components/shipments/panel-kit";

type Supplier = { id: string; name: string };

export function FleetManager({
  vehicles,
  drivers,
  warehouses,
  suppliers,
  canManageFleet,
  canManageWarehouse,
}: {
  vehicles: Array<{
    id: string;
    plateNumber: string;
    type: string;
    ownership: string;
    status: string;
    registrationExpiry: Date | null;
    permitExpiry: Date | null;
    supplier: { name: string } | null;
  }>;
  drivers: Array<{
    id: string;
    name: string;
    licenseNumber: string;
    phone: string | null;
    status: string;
    licenseExpiry: Date | null;
    supplier: { name: string } | null;
  }>;
  warehouses: Array<{
    id: string;
    code: string;
    name: string;
    location: string;
    type: string;
    status: string;
  }>;
  suppliers: Supplier[];
  canManageFleet: boolean;
  canManageWarehouse: boolean;
}) {
  const vehicleAction = useAction();
  const driverAction = useAction();
  const warehouseAction = useAction();

  async function addVehicle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const done = await vehicleAction.run({
      url: "/api/fleet/vehicles",
      body: formValues(form),
      message: "Vehicle added",
    });
    if (done) form.reset();
  }

  async function addDriver(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const done = await driverAction.run({
      url: "/api/fleet/drivers",
      body: formValues(form),
      message: "Driver added",
    });
    if (done) form.reset();
  }

  async function addWarehouse(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const done = await warehouseAction.run({
      url: "/api/fleet/warehouses",
      body: formValues(form),
      message: "Warehouse added",
    });
    if (done) form.reset();
  }

  return (
    <div className="space-y-6">
      <Panel title="Vehicles" description="Vehicle type, registration and permit validity are tracked per truck.">
        {vehicles.length === 0 ? (
          <Empty>No vehicles recorded.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="py-2">Plate</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Ownership</th>
                  <th className="py-2">Provider</th>
                  <th className="py-2">Registration</th>
                  <th className="py-2">Permit</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((vehicle) => (
                  <tr key={vehicle.id} className="border-t border-gray-100">
                    <td className="py-2">{vehicle.plateNumber}</td>
                    <td className="py-2">
                      {VEHICLE_TYPE_LABELS[vehicle.type as keyof typeof VEHICLE_TYPE_LABELS] ?? vehicle.type}
                    </td>
                    <td className="py-2">{vehicle.ownership}</td>
                    <td className="py-2">{vehicle.supplier?.name ?? "—"}</td>
                    <td className="py-2">{formatDate(vehicle.registrationExpiry?.toISOString() ?? null)}</td>
                    <td className="py-2">{formatDate(vehicle.permitExpiry?.toISOString() ?? null)}</td>
                    <td className="py-2">{vehicle.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {canManageFleet && (
          <form onSubmit={addVehicle} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Plate number">
              <input name="plateNumber" required className={inputClass} />
            </Field>
            <Field label="Type">
              <select name="type" className={inputClass}>
                {VEHICLE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {VEHICLE_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Ownership">
              <select name="ownership" className={inputClass}>
                <option value="OWNED">Owned</option>
                <option value="CONTRACTED">Contracted</option>
              </select>
            </Field>
            <Field label="Provider">
              <select name="supplierId" className={inputClass} defaultValue="">
                <option value="">Not set</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Registration expiry">
              <input name="registrationExpiry" type="date" className={inputClass} />
            </Field>
            <Field label="Permit expiry">
              <input name="permitExpiry" type="date" className={inputClass} />
            </Field>
            <div className="sm:col-span-2 lg:col-span-4">
              <ActionFeedback error={vehicleAction.error} notice={vehicleAction.notice} />
              <SubmitButton busy={vehicleAction.busy}>Add vehicle</SubmitButton>
            </div>
          </form>
        )}
      </Panel>

      <Panel title="Drivers" description="Licence numbers and expiry dates are recorded for each driver.">
        {drivers.length === 0 ? (
          <Empty>No drivers recorded.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="py-2">Name</th>
                  <th className="py-2">Licence</th>
                  <th className="py-2">Phone</th>
                  <th className="py-2">Licence expiry</th>
                  <th className="py-2">Provider</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map((driver) => (
                  <tr key={driver.id} className="border-t border-gray-100">
                    <td className="py-2">{driver.name}</td>
                    <td className="py-2">{driver.licenseNumber}</td>
                    <td className="py-2">{driver.phone ?? "—"}</td>
                    <td className="py-2">{formatDate(driver.licenseExpiry?.toISOString() ?? null)}</td>
                    <td className="py-2">{driver.supplier?.name ?? "—"}</td>
                    <td className="py-2">{driver.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {canManageFleet && (
          <form onSubmit={addDriver} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Name">
              <input name="name" required className={inputClass} />
            </Field>
            <Field label="Licence number">
              <input name="licenseNumber" required className={inputClass} />
            </Field>
            <Field label="Phone">
              <input name="phone" className={inputClass} />
            </Field>
            <Field label="Licence expiry">
              <input name="licenseExpiry" type="date" className={inputClass} />
            </Field>
            <Field label="Provider">
              <select name="supplierId" className={inputClass} defaultValue="">
                <option value="">Not set</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
            </Field>
            <div className="sm:col-span-2 lg:col-span-4">
              <ActionFeedback error={driverAction.error} notice={driverAction.notice} />
              <SubmitButton busy={driverAction.busy}>Add driver</SubmitButton>
            </div>
          </form>
        )}
      </Panel>

      <Panel title="Warehouses" description="Storage locations; bonded or customs-supervised types are distinct.">
        {warehouses.length === 0 ? (
          <Empty>No warehouses recorded.</Empty>
        ) : (
          <ul className="divide-y divide-gray-100 text-sm">
            {warehouses.map((warehouse) => (
              <li key={warehouse.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span>
                  <strong>{warehouse.code}</strong> · {warehouse.name}
                </span>
                <span className="text-gray-500">
                  {warehouse.type} · {warehouse.location}
                </span>
              </li>
            ))}
          </ul>
        )}

        {canManageWarehouse && (
          <form onSubmit={addWarehouse} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Code">
              <input name="code" required className={inputClass} />
            </Field>
            <Field label="Name">
              <input name="name" required className={inputClass} />
            </Field>
            <Field label="Location">
              <input name="location" required className={inputClass} />
            </Field>
            <Field label="Type">
              <select name="type" className={inputClass}>
                <option value="GENERAL">General</option>
                <option value="BONDED">Bonded</option>
                <option value="CFS">CFS</option>
                <option value="COLD">Cold storage</option>
              </select>
            </Field>
            <div className="sm:col-span-2 lg:col-span-4">
              <ActionFeedback error={warehouseAction.error} notice={warehouseAction.notice} />
              <SubmitButton busy={warehouseAction.busy}>Add warehouse</SubmitButton>
            </div>
          </form>
        )}
      </Panel>
    </div>
  );
}
