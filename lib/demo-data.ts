import type { RestockRequest, StockPoint } from "./domain";

export const stockPoints: StockPoint[] = [
  { id: "sp-1", token: "paper-towels-lobby", itemName: "Paper towels", category: "Housekeeping", sku: "PT-ROLL-12", locationName: "The Juniper Hotel", areaName: "Lobby supply closet", supplierName: "GuestSupply Co.", reorderQuantity: 4, unit: "cases", active: true },
  { id: "sp-2", token: "hand-soap-floor-2", itemName: "Hand soap", category: "Guest supplies", sku: "SOAP-4L", locationName: "The Juniper Hotel", areaName: "Floor 2 housekeeping", supplierName: "GuestSupply Co.", reorderQuantity: 6, unit: "jugs", active: true },
  { id: "sp-3", token: "trash-bags-kitchen", itemName: "55 gal trash bags", category: "Facilities", sku: "TB-55-40", locationName: "The Juniper Hotel", areaName: "Kitchen storage", supplierName: "CleanSource", reorderQuantity: 3, unit: "boxes", active: true },
  { id: "sp-4", token: "printer-paper-office", itemName: "Printer paper", category: "Office", sku: "PP-10R", locationName: "Juniper HQ", areaName: "Copy room", supplierName: "OfficeHub", reorderQuantity: 5, unit: "cases", active: true }
];

export const initialRequests: RestockRequest[] = [
  { id: "RS-1048", stockPointId: "sp-3", itemName: "55 gal trash bags", locationName: "The Juniper Hotel", areaName: "Kitchen storage", supplierName: "CleanSource", quantity: 3, unit: "boxes", urgency: "out", note: "Last box opened this morning.", status: "requested", createdAt: "2026-11-20T08:42:00-08:00", updatedAt: "2026-11-20T08:42:00-08:00" },
  { id: "RS-1047", stockPointId: "sp-2", itemName: "Hand soap", locationName: "The Juniper Hotel", areaName: "Floor 2 housekeeping", supplierName: "GuestSupply Co.", quantity: 6, unit: "jugs", urgency: "low", status: "approved", createdAt: "2026-11-20T07:18:00-08:00", updatedAt: "2026-11-20T08:10:00-08:00" },
  { id: "RS-1046", stockPointId: "sp-4", itemName: "Printer paper", locationName: "Juniper HQ", areaName: "Copy room", supplierName: "OfficeHub", quantity: 5, unit: "cases", urgency: "normal", status: "ordered", createdAt: "2026-11-19T15:02:00-08:00", updatedAt: "2026-11-20T06:55:00-08:00" },
  { id: "RS-1045", stockPointId: "sp-1", itemName: "Paper towels", locationName: "The Juniper Hotel", areaName: "Lobby supply closet", supplierName: "GuestSupply Co.", quantity: 4, unit: "cases", urgency: "normal", status: "received", createdAt: "2026-11-18T10:15:00-08:00", updatedAt: "2026-11-19T13:20:00-08:00" }
];
