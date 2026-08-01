import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");

function readProjectFile(filePath: string) {
  return readFileSync(path.join(root, filePath), "utf8");
}

describe("admin physiotherapy UI contract", () => {
  it("groups row actions into a dropdown instead of rendering a preview button", () => {
    const source = readProjectFile("components/admin/physio-client.tsx");

    expect(source).toContain("Actions menu");
    expect(source).toContain("Open details");
    expect(source).not.toContain(">Preview<");
  });

  it("communicates drawer field requirements and guards unsaved edits", () => {
    const source = readProjectFile("components/admin/physio-client.tsx");

    expect(source).toContain("RequiredMark");
    expect(source).toContain("Optional");
    expect(source).not.toContain("FieldMeta");
    expect(source).toContain("Discard changes?");
    expect(source).toContain("toScheduleInputValue");
    expect(source).toContain('type="time"');
  });

  it("uses sonner toasts for async accept, save, and email feedback", () => {
    const source = readProjectFile("components/admin/physio-client.tsx");
    const emailSource = readProjectFile("components/admin/compose-email.tsx");
    const layoutSource = readProjectFile("app/layout.tsx");

    expect(source).toContain('from "sonner"');
    expect(emailSource).toContain('from "sonner"');
    expect(layoutSource).toContain("<Toaster");
  });

  it("uses the shared logo asset in the admin sidebar", () => {
    const source = readProjectFile("components/admin/sidebar.tsx");

    expect(source).toContain('src="/logo-symbol.png"');
    expect(source).not.toContain("<Activity");
  });

  it("supports advanced filters and sortable booking columns", () => {
    const source = readProjectFile("components/admin/physio-client.tsx");

    expect(source).toContain("priorityFilter");
    expect(source).toContain("visitFilter");
    expect(source).toContain("serviceFilter");
    expect(source).toContain("dateFrom");
    expect(source).toContain("dateTo");
    expect(source).toContain("sortConfig");
    expect(source).toContain("SortableHeader");
    expect(source).toContain("ArrowUp");
    expect(source).toContain("ArrowDown");
    expect(source).not.toContain('? "Asc" : "Desc"');
    expect(source).toContain('label={adminCopy.preferredLanguage}');
    expect(source).toContain('sortKey="language"');
    expect(source).toContain('label={adminCopy.reservationContact}');
    expect(source).toContain('sortKey="reservationContact"');
    expect(source).toContain('getPreferredLanguageLabel(booking.preferred_language)');
    expect(source).toContain('getReservationContact(booking) || "—"');
  });

  it("offers mutually exclusive accept and decline actions with confirmation", () => {
    const source = readProjectFile("components/admin/physio-client.tsx");

    expect(source).toContain("declineBookingAction");
    expect(source).toContain("Confirm decline");
    expect(source).toContain("This sends an email to the customer and cannot be reversed.");
    expect(source).toContain("isBookingActioned(booking)");
    expect(source).toContain("adminCopy.accept");
    expect(source).toContain("adminCopy.decline");
  });

  it("resets stale table filters when refreshed booking data arrives", () => {
    const source = readProjectFile("components/admin/physio-client.tsx");

    expect(source).toContain("useEffect");
    expect(source).toContain("setPriorityFilter(\"all\")");
    expect(source).toContain("setDateFrom(\"\")");
    expect(source).toContain("[initialBookings]");
  });

  it("shows full booking context in the dispatch drawer", () => {
    const source = readProjectFile("components/admin/physio-client.tsx");

    expect(source).toContain("Patient Details");
    expect(source).toContain("Date of Birth");
    expect(source).toContain("Preferred Language");
    expect(source).toContain("Legal & Consent");
    expect(source).toContain("Emergency acknowledgement");
  });
});
