"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Mail,
  MapPin,
  MoreHorizontal,
  Phone,
  Save,
  Search,
  Send,
  SlidersHorizontal,
  User,
  UserX,
  X
} from "lucide-react";
import { toast } from "sonner";
import { getStatusLabel, getStatusColor, bookingStatuses } from "@/lib/admin";
import { acceptBookingAction, declineBookingAction, updateBookingDetailsAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/providers/locale-provider";
import { getPreferredLanguageLabel, getServiceCategoryLabel, getVisitTypeLabel } from "@/lib/booking";
import { type BookingRow } from "@/lib/supabase/schema";
import { cn } from "@/lib/utils";
import { ComposeEmailModal } from "@/components/admin/compose-email";

type AsyncNotice = {
  label: string;
  detail: string;
};

type SortKey = "id" | "patient" | "service" | "schedule" | "area" | "status" | "created" | "priority" | "language" | "reservationContact";
type SortDirection = "asc" | "desc";
type SortConfig = {
  key: SortKey;
  direction: SortDirection;
};

function formatReadableDateTime(value: string) {
  if (!value) return "No schedule selected";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

function toScheduleInputValue(value: string) {
  const fallback = { date: "", time: "" };
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    const [rawDate = "", rawTime = ""] = value.split("T");
    return { date: rawDate, time: rawTime.slice(0, 5) };
  }

  const offsetMs = date.getTimezoneOffset() * 60_000;
  const localValue = new Date(date.getTime() - offsetMs).toISOString();
  return {
    date: localValue.slice(0, 10),
    time: localValue.slice(11, 16)
  };
}

function formatDate(value: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function getBookingSortValue(booking: BookingRow, key: SortKey) {
  switch (key) {
    case "id":
      return booking.id;
    case "patient":
      return booking.customer_name || booking.patient_name;
    case "service":
      return booking.service_category;
    case "schedule":
      return new Date(booking.booking_date).getTime();
    case "area":
      return booking.uk_postcode || "Clinic";
    case "status":
      return booking.status;
    case "created":
      return new Date(booking.created_at).getTime();
    case "priority":
      return booking.priority_level;
    case "language":
      return getPreferredLanguageLabel(booking.preferred_language);
    case "reservationContact":
      return getReservationContact(booking);
    default:
      return "";
  }
}

function getReservationContact(booking: BookingRow) {
  return [booking.customer_name, booking.relationship_to_patient].filter(Boolean).join(" · ");
}

function isBookingActioned(booking: BookingRow) {
  return booking.status === "appointment_confirmed" || booking.status === "declined";
}

const adminCopyByLocale = {
  en: { preferredLanguage: "Preferred Language", reservationContact: "Reservation Contact", accept: "Accept", decline: "Decline" },
  vi: { preferredLanguage: "Ngôn ngữ ưu tiên", reservationContact: "Liên hệ đặt lịch", accept: "Chấp nhận", decline: "Từ chối" },
  hk: { preferredLanguage: "偏好語言", reservationContact: "預約聯絡方式", accept: "接受", decline: "拒絕" }
} as const;

function isSameOrAfterDate(value: string, dateFilter: string) {
  if (!dateFilter) return true;
  const date = new Date(value);
  const lower = new Date(`${dateFilter}T00:00:00`);
  return !Number.isNaN(date.getTime()) && date >= lower;
}

function isSameOrBeforeDate(value: string, dateFilter: string) {
  if (!dateFilter) return true;
  const date = new Date(value);
  const upper = new Date(`${dateFilter}T23:59:59`);
  return !Number.isNaN(date.getTime()) && date <= upper;
}

function RequiredMark() {
  return (
    <span aria-hidden="true" className="text-sm font-black text-blue-600">
      *
    </span>
  );
}

function OptionalText() {
  return <span className="text-[10px] font-bold normal-case tracking-normal text-slate-400">Optional</span>;
}

export function PhysioClient({ initialBookings }: { initialBookings: BookingRow[] }) {
  const router = useRouter();
  const { locale } = useLocale();
  const adminCopy = adminCopyByLocale[locale];
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [visitFilter, setVisitFilter] = useState<string>("all");
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: "created", direction: "desc" });
  const [selectedBooking, setSelectedBooking] = useState<BookingRow | null>(null);
  const [emailModalBooking, setEmailModalBooking] = useState<BookingRow | null>(null);
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [asyncNotice, setAsyncNotice] = useState<AsyncNotice | null>(null);
  const [acceptingBookingId, setAcceptingBookingId] = useState<string | null>(null);
  const [decliningBookingId, setDecliningBookingId] = useState<string | null>(null);
  const [declineCandidate, setDeclineCandidate] = useState<BookingRow | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [, startTransition] = useTransition();

  const serviceOptions = useMemo(() => {
    return Array.from(new Set(initialBookings.map((booking) => booking.service_category))).sort();
  }, [initialBookings]);

  const filteredBookings = useMemo(() => {
    const filtered = initialBookings
      .filter((booking) => statusFilter === "all" || booking.status === statusFilter)
      .filter((booking) => priorityFilter === "all" || booking.priority_level === priorityFilter)
      .filter((booking) => serviceFilter === "all" || booking.service_category === serviceFilter)
      .filter((booking) => {
        if (visitFilter === "all") return true;
        return visitFilter === "home" ? booking.is_home_visit : !booking.is_home_visit;
      })
      .filter((booking) => isSameOrAfterDate(booking.booking_date, dateFrom))
      .filter((booking) => isSameOrBeforeDate(booking.booking_date, dateTo))
      .filter((booking) => {
        const haystack = `${booking.customer_name} ${booking.patient_name} ${booking.patient_email} ${booking.patient_phone} ${booking.id}`.toLowerCase();
        return haystack.includes(query.toLowerCase());
      });

    return [...filtered].sort((left, right) => {
      const leftValue = getBookingSortValue(left, sortConfig.key);
      const rightValue = getBookingSortValue(right, sortConfig.key);
      const direction = sortConfig.direction === "asc" ? 1 : -1;

      if (typeof leftValue === "number" && typeof rightValue === "number") {
        return (leftValue - rightValue) * direction;
      }

      return String(leftValue).localeCompare(String(rightValue)) * direction;
    });
  }, [dateFrom, dateTo, initialBookings, priorityFilter, query, serviceFilter, sortConfig, statusFilter, visitFilter]);

  function updateSort(key: SortKey) {
    setSortConfig((current) => ({
      key,
      direction: current.key === key && current.direction === "asc" ? "desc" : "asc"
    }));
  }

  function clearFilters() {
    setQuery("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setVisitFilter("all");
    setServiceFilter("all");
    setDateFrom("");
    setDateTo("");
    setSortConfig({ key: "created", direction: "desc" });
  }

  useEffect(() => {
    setQuery("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setVisitFilter("all");
    setServiceFilter("all");
    setDateFrom("");
    setDateTo("");
    setSortConfig({ key: "created", direction: "desc" });
  }, [initialBookings]);

  function openBooking(booking: BookingRow) {
    setSelectedBooking(booking);
    setOpenActionMenuId(null);
    setShowDiscardConfirm(false);
    setIsDirty(false);
  }

  function closeDrawer() {
    setSelectedBooking(null);
    setShowDiscardConfirm(false);
    setIsDirty(false);
  }

  function requestCloseDrawer() {
    if (isDirty || isSaving) {
      setShowDiscardConfirm(true);
      return;
    }
    closeDrawer();
  }

  function runAcceptBooking(booking: BookingRow) {
    if (isBookingActioned(booking) || acceptingBookingId || decliningBookingId) return;

    setOpenActionMenuId(null);
    setAcceptingBookingId(booking.id);
    setAsyncNotice({
      label: "Accepting booking",
      detail: "Confirmation email is sending in the background."
    });
    const toastId = toast.loading("Accepting booking and sending confirmation email...");

    startTransition(() => {
      const formData = new FormData();
      formData.append("bookingId", booking.id);

      void acceptBookingAction(formData)
        .then((result) => {
          if (result.ok) {
            toast.success(result.message, { id: toastId });
            setAsyncNotice({
              label: "Booking accepted",
              detail: "Confirmation email progress completed."
            });
            router.refresh();
            if (selectedBooking?.id === booking.id) {
              setSelectedBooking({ ...selectedBooking, status: "appointment_confirmed" });
            }
          } else {
            toast.error(result.message, { id: toastId });
            setAsyncNotice({
              label: "Accept failed",
              detail: result.message
            });
          }
        })
        .catch(() => {
          toast.error("Unable to accept booking.", { id: toastId });
          setAsyncNotice({
            label: "Accept failed",
            detail: "The booking could not be accepted."
          });
        })
        .finally(() => setAcceptingBookingId(null));
    });
  }

  function runDeclineBooking(booking: BookingRow) {
    if (isBookingActioned(booking) || acceptingBookingId || decliningBookingId) return;
    setDeclineCandidate(null);
    setOpenActionMenuId(null);
    setDecliningBookingId(booking.id);
    const toastId = toast.loading("Declining booking and sending notification email...");
    startTransition(() => {
      const formData = new FormData();
      formData.append("bookingId", booking.id);
      void declineBookingAction(formData)
        .then((result) => {
          if (!result.ok) {
            toast.error(result.message, { id: toastId });
            return;
          }
          toast.success(result.message, { id: toastId });
          router.refresh();
          if (selectedBooking?.id === booking.id) {
            setSelectedBooking({ ...selectedBooking, status: "declined" });
          }
        })
        .catch(() => toast.error("Unable to decline booking.", { id: toastId }))
        .finally(() => setDecliningBookingId(null));
    });
  }

  async function saveBooking(formData: FormData) {
    if (!selectedBooking) return;

    const scheduleDate = String(formData.get("booking_date_date") || "");
    const scheduleTime = String(formData.get("booking_date_time") || "");
    formData.set("booking_date", scheduleDate && scheduleTime ? `${scheduleDate}T${scheduleTime}` : "");

    setIsSaving(true);
    setAsyncNotice({
      label: "Saving dispatch",
      detail: "Booking updates are being saved."
    });
    const toastId = toast.loading("Saving booking changes...");

    try {
      await updateBookingDetailsAction(formData);
      toast.success("Booking changes saved.", { id: toastId });
      setAsyncNotice({
        label: "Changes saved",
        detail: "The dispatch record has been updated."
      });
      closeDrawer();
      router.refresh();
    } catch {
      toast.error("Unable to save booking changes.", { id: toastId });
      setAsyncNotice({
        label: "Save failed",
        detail: "The dispatch record was not updated."
      });
    } finally {
      setIsSaving(false);
    }
  }

  const selectedSchedule = selectedBooking ? toScheduleInputValue(selectedBooking.booking_date) : { date: "", time: "" };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden flex flex-col">
      <div className="p-6 border-b border-slate-100 bg-slate-50/30 space-y-4">
        <div className="relative w-full sm:max-w-md">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search by ID, patient, or contact..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
          />
        </div>
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all appearance-none cursor-pointer"
          >
            <option value="all">All Statuses</option>
            {bookingStatuses.map((status) => (
              <option key={status} value={status}>{getStatusLabel(status)}</option>
            ))}
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all appearance-none cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="low">Low priority</option>
            <option value="medium">Medium priority</option>
            <option value="high">High priority</option>
            <option value="critical">Critical priority</option>
          </select>
          <select
            value={visitFilter}
            onChange={(e) => setVisitFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all appearance-none cursor-pointer"
          >
            <option value="all">All Visit Types</option>
            <option value="home">Home visits</option>
            <option value="clinic">{getVisitTypeLabel(false, locale)}</option>
          </select>
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all appearance-none cursor-pointer"
          >
            <option value="all">All Services</option>
            {serviceOptions.map((service) => (
              <option key={service} value={service}>{service.replace("_", " ")}</option>
            ))}
          </select>
          <input
            type="date"
            value={dateFrom}
            aria-label="Date from"
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
          />
          <input
            type="date"
            value={dateTo}
            aria-label="Date to"
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
          />
        </div>
        <div className="flex items-center justify-between gap-3 text-xs font-bold text-slate-500">
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4" />
            {filteredBookings.length} of {initialBookings.length} bookings
          </span>
          <Button type="button" variant="outline" size="sm" onClick={clearFilters} className="h-8 rounded-lg border-slate-200 text-[10px] font-black uppercase tracking-widest">
            Clear filters
          </Button>
        </div>
      </div>

      {asyncNotice && (
        <div className="border-b border-blue-100 bg-blue-50 px-6 py-3 text-xs font-bold text-blue-800">
          <span className="mr-2 inline-flex h-2 w-2 rounded-full bg-blue-600" />
          {asyncNotice.label}
          <span className="ml-2 font-medium text-blue-700">{asyncNotice.detail}</span>
        </div>
      )}

      <div className="overflow-x-auto min-h-[400px]">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-white border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
            <tr>
              <SortableHeader label="Booking ID" sortKey="id" sortConfig={sortConfig} onSort={updateSort} />
              <SortableHeader label="Customer / Patient" sortKey="patient" sortConfig={sortConfig} onSort={updateSort} />
              <th className="px-6 py-4">Contact</th>
              <SortableHeader label={adminCopy.preferredLanguage} sortKey="language" sortConfig={sortConfig} onSort={updateSort} />
              <SortableHeader label={adminCopy.reservationContact} sortKey="reservationContact" sortConfig={sortConfig} onSort={updateSort} />
              <SortableHeader label="Service Type" sortKey="service" sortConfig={sortConfig} onSort={updateSort} />
              <SortableHeader label="Schedule" sortKey="schedule" sortConfig={sortConfig} onSort={updateSort} />
              <SortableHeader label="Area" sortKey="area" sortConfig={sortConfig} onSort={updateSort} />
              <SortableHeader label="Status" sortKey="status" sortConfig={sortConfig} onSort={updateSort} />
              <SortableHeader label="Created" sortKey="created" sortConfig={sortConfig} onSort={updateSort} />
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredBookings.map((booking) => (
              <tr
                key={booking.id}
                className="transition-colors hover:bg-slate-50/50 group cursor-pointer"
                onClick={() => openBooking(booking)}
              >
                <td className="px-6 py-4 font-bold text-slate-500 text-xs">
                  #{booking.id.slice(0, 8).toUpperCase()}
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-900">{booking.customer_name || booking.patient_name}</span>
                    {booking.customer_name && booking.customer_name !== booking.patient_name && (
                      <span className="text-[10px] text-slate-500 font-medium italic">For: {booking.patient_name} ({booking.relationship_to_patient})</span>
                    )}
                    {!booking.customer_name && (
                      <span className="text-[10px] text-slate-500 font-medium italic">Self-booking</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 space-y-1">
                  <div className="flex items-center gap-2 text-slate-600 font-medium text-xs">
                    <Mail className="h-3 w-3 text-slate-400" /> {booking.patient_email}
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 font-medium text-xs">
                    <Phone className="h-3 w-3 text-slate-400" /> {booking.patient_phone}
                  </div>
                </td>
                <td className="px-6 py-4 text-xs font-bold text-slate-700">
                  {getPreferredLanguageLabel(booking.preferred_language) || "—"}
                </td>
                <td className="max-w-56 truncate px-6 py-4 text-xs font-medium text-slate-600">
                  {getReservationContact(booking) || "—"}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "h-2 w-2 rounded-full",
                      booking.priority_level === "high" || booking.priority_level === "critical" ? "bg-rose-500" : "bg-blue-400"
                    )} />
                    <span className="font-bold text-slate-700 text-xs tracking-tight">{getServiceCategoryLabel(booking.service_category, locale)}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                      <Calendar className="h-3 w-3 text-blue-500" />
                      {new Date(booking.booking_date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 font-medium text-[11px]">
                      <Clock className="h-3 w-3" />
                      {new Date(booking.booking_date).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-slate-600 font-medium text-xs">
                    <MapPin className="h-3 w-3 text-slate-400" />
                    {booking.uk_postcode || getVisitTypeLabel(false, locale)}
                    {booking.is_home_visit && <span className="ml-1 text-[9px] bg-blue-50 text-blue-600 px-1 rounded font-black uppercase">Home</span>}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                    getStatusColor(booking.status)
                  )}>
                    {getStatusLabel(booking.status)}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-400 text-xs font-medium">
                  {new Date(booking.created_at).toLocaleDateString("en-GB")}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="relative flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-haspopup="menu"
                      aria-expanded={openActionMenuId === booking.id}
                      aria-label="Actions menu"
                      onClick={(event) => {
                        event.stopPropagation();
                        setOpenActionMenuId(openActionMenuId === booking.id ? null : booking.id);
                      }}
                      className="h-8 rounded-lg border-slate-200 px-2 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>

                    {openActionMenuId === booking.id && (
                      <div
                        role="menu"
                        className="absolute right-0 top-10 z-30 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 text-left shadow-xl"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => openBooking(booking)}
                          className="flex w-full items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Activity className="h-3.5 w-3.5 text-slate-400" />
                          Open details
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setEmailModalBooking(booking);
                            setOpenActionMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Send className="h-3.5 w-3.5 text-slate-400" />
                          Send email
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          disabled={isBookingActioned(booking) || acceptingBookingId === booking.id || decliningBookingId === booking.id}
                          onClick={() => runAcceptBooking(booking)}
                          className="flex w-full items-center gap-2 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {adminCopy.accept}
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          disabled={isBookingActioned(booking) || acceptingBookingId === booking.id || decliningBookingId === booking.id}
                          onClick={() => {
                            setDeclineCandidate(booking);
                            setOpenActionMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-white"
                        >
                          <UserX className="h-3.5 w-3.5" />
                          {adminCopy.decline}
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredBookings.length === 0 && (
              <tr>
                <td colSpan={11} className="px-6 py-12 text-center text-slate-400 font-medium italic">
                  No bookings found matching your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ComposeEmailModal
        email={emailModalBooking?.patient_email || ""}
        isOpen={!!emailModalBooking}
        onClose={() => setEmailModalBooking(null)}
        onProgress={(notice) => setAsyncNotice(notice)}
      />

      {selectedBooking && (
        <>
          <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 transition-opacity" onClick={requestCloseDrawer} />
          <aside className="fixed right-0 top-0 h-full w-full max-w-lg bg-white border-l border-slate-200 z-50 shadow-2xl animate-in slide-in-from-right duration-300">
            <form
              action={saveBooking}
              onChange={() => setIsDirty(true)}
              className="flex h-full flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Booking Dispatch</h2>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">ID: {selectedBooking.id}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Close dispatch drawer"
                  onClick={requestCloseDrawer}
                  className="h-8 w-8 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white pb-32">
                <input type="hidden" name="bookingId" value={selectedBooking.id} />

                {!isBookingActioned(selectedBooking) && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-700">Booking action</p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">Accept or decline this request.</p>
                    </div>
                    <div className="flex gap-2">
                    <Button
                      type="button"
                      disabled={acceptingBookingId === selectedBooking.id || decliningBookingId === selectedBooking.id}
                      onClick={() => runAcceptBooking(selectedBooking)}
                      className="h-12 shrink-0 rounded-xl bg-emerald-600 px-4 font-bold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
                    >
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      {adminCopy.accept}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={acceptingBookingId === selectedBooking.id || decliningBookingId === selectedBooking.id}
                      onClick={() => setDeclineCandidate(selectedBooking)}
                      className="h-12 shrink-0 rounded-xl border-rose-200 px-4 font-bold text-rose-700 hover:bg-rose-50"
                    >
                      <UserX className="mr-2 h-4 w-4" />
                      {adminCopy.decline}
                    </Button>
                    </div>
                  </div>
                </div>
                )}

                <div className="space-y-3">
                  <label className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    <span className="flex items-center gap-2">
                      <Activity className="h-3 w-3" />
                      Execution Status
                      <RequiredMark />
                    </span>
                  </label>
                  <select
                    name="status"
                    required
                    defaultValue={selectedBooking.status}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all appearance-none cursor-pointer"
                  >
                    {bookingStatuses.map((status) => (
                      <option key={status} value={status}>{getStatusLabel(status)}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    <span className="flex items-center gap-2">
                      <AlertCircle className="h-3 w-3" />
                      Priority Level
                      <RequiredMark />
                    </span>
                  </label>
                  <select
                    name="priority_level"
                    required
                    defaultValue={selectedBooking.priority_level}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all appearance-none cursor-pointer"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    <span className="flex items-center gap-2">
                      <User className="h-3 w-3" />
                      Assigned Provider
                      <OptionalText />
                    </span>
                  </label>
                  <input
                    type="text"
                    name="assigned_partner_name"
                    defaultValue={selectedBooking.assigned_partner_name || ""}
                    placeholder="Enter physiotherapist or clinic name..."
                    className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
                  />
                </div>

                <div className="space-y-3">
                  <label className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    <span className="flex items-center gap-2">
                      Provider Selection Reason
                      <OptionalText />
                    </span>
                  </label>
                  <textarea
                    name="provider_reason"
                    rows={2}
                    defaultValue={selectedBooking.provider_reason || ""}
                    placeholder="Why was this provider chosen? (e.g., proximity, specialty)"
                    className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all resize-none"
                  />
                </div>

                <div className="space-y-3">
                  <label className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    <span className="flex items-center gap-2">
                      <Calendar className="h-3 w-3" />
                      Confirmed Schedule
                      <RequiredMark />
                    </span>
                  </label>
                  <input type="hidden" name="booking_date" defaultValue={selectedBooking.booking_date} />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="date"
                      name="booking_date_date"
                      required
                      defaultValue={selectedSchedule.date}
                      className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
                    />
                    <input
                      type="time"
                      name="booking_date_time"
                      required
                      defaultValue={selectedSchedule.time}
                      className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
                    />
                  </div>
                  <p className="text-xs font-medium text-slate-500">
                    Current: {formatReadableDateTime(selectedBooking.booking_date)}
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    <span className="flex items-center gap-2">
                      Missing Information
                      <OptionalText />
                    </span>
                  </label>
                  <textarea
                    name="missing_information"
                    rows={2}
                    defaultValue={selectedBooking.missing_information || ""}
                    placeholder="What details are missing from the customer?"
                    className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all resize-none"
                  />
                </div>

                <div className="space-y-3">
                  <label className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    <span className="flex items-center gap-2">
                      <ClipboardList className="h-3 w-3" />
                      Internal Coordination Notes
                      <OptionalText />
                    </span>
                  </label>
                  <textarea
                    name="internal_notes"
                    rows={4}
                    defaultValue={selectedBooking.internal_notes || ""}
                    placeholder="Log dispatcher actions, partner feedback, or patient updates..."
                    className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all resize-none"
                  />
                </div>

                <div className="pt-6 border-t border-slate-100 space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900 bg-slate-100 w-fit px-2 py-1 rounded-md">Patient Details</h4>
                  <div className="grid grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                    <DetailItem label="Patient" value={selectedBooking.patient_name} />
                    <DetailItem label="Date of Birth" value={formatDate(selectedBooking.dob)} />
                    <DetailItem label="Customer" value={selectedBooking.customer_name || "Self-booking"} />
                    <DetailItem label="Relationship" value={selectedBooking.relationship_to_patient || "—"} />
                    <DetailItem label="Phone" value={selectedBooking.patient_phone} />
                    <DetailItem label="Email" value={selectedBooking.patient_email} />
                    <DetailItem label={adminCopy.preferredLanguage} value={getPreferredLanguageLabel(selectedBooking.preferred_language) || "—"} />
                    <DetailItem label="Submitted" value={formatReadableDateTime(selectedBooking.created_at)} />
                  </div>

                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900 bg-slate-100 w-fit px-2 py-1 rounded-md">Original Request Details</h4>
                  <div className="grid grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                    <DetailItem label="Service Category" value={getServiceCategoryLabel(selectedBooking.service_category, locale)} />
                    <DetailItem label="Visit Type" value={getVisitTypeLabel(selectedBooking.is_home_visit, locale)} />
                    <DetailItem label="Requested Schedule" value={formatReadableDateTime(selectedBooking.booking_date)} />
                    <DetailItem label="Postcode" value={selectedBooking.uk_postcode || "—"} />
                    <DetailItem
                      className="col-span-2"
                      label="Address / Location"
                      value={selectedBooking.is_home_visit
                        ? `${selectedBooking.address_details || "Address not supplied"}, ${selectedBooking.uk_postcode || "postcode not supplied"}`
                        : getVisitTypeLabel(false, locale)}
                    />
                  </div>

                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900 bg-slate-100 w-fit px-2 py-1 rounded-md">Legal & Consent</h4>
                  <div className="grid grid-cols-1 gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                    <DetailItem label="Coordinator-only acknowledgement" value={selectedBooking.acknowledge_coordinator_only ? "Accepted" : "Not accepted"} />
                    <DetailItem label="Contact consent" value={selectedBooking.consent_contact ? "Accepted" : "Not accepted"} />
                    <DetailItem label="Emergency acknowledgement" value={selectedBooking.acknowledge_emergency_advice ? "Accepted" : "Not accepted"} />
                    <DetailItem label="Consented at" value={formatReadableDateTime(selectedBooking.consented_at)} />
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 border-t border-slate-100 bg-white p-6 shadow-[0_-12px_24px_rgba(15,23,42,0.04)]">
                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={requestCloseDrawer} className="flex-1 rounded-xl font-bold border-slate-200 text-slate-600 hover:bg-slate-50">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSaving} className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-200 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none">
                    <Save className="h-4 w-4 mr-2" />
                    {isSaving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </div>
            </form>
          </aside>
        </>
      )}

      {showDiscardConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-slate-900">Discard changes?</h3>
            <p className="mt-2 text-sm font-medium leading-6 text-slate-500">
              You have unsaved dispatch edits. Keep editing or discard the changes.
            </p>
            <div className="mt-6 flex gap-3">
              <Button type="button" variant="outline" onClick={() => setShowDiscardConfirm(false)} className="flex-1 rounded-xl font-bold">
                Continue input
              </Button>
              <Button type="button" onClick={closeDrawer} className="flex-1 rounded-xl bg-slate-900 font-bold text-white hover:bg-slate-800">
                Discard
              </Button>
            </div>
          </div>
        </div>
      )}

      {declineCandidate && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div role="alertdialog" aria-modal="true" className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-slate-900">Confirm decline</h3>
            <p className="mt-2 text-sm font-medium leading-6 text-slate-500">
              This sends an email to the customer and cannot be reversed.
            </p>
            <div className="mt-6 flex gap-3">
              <Button type="button" variant="outline" onClick={() => setDeclineCandidate(null)} className="flex-1 rounded-xl font-bold">
                Cancel
              </Button>
              <Button type="button" onClick={() => runDeclineBooking(declineCandidate)} className="flex-1 rounded-xl bg-rose-600 font-bold text-white hover:bg-rose-700">
                {adminCopy.decline}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SearchIcon() {
  return <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />;
}

function DetailItem({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={cn("space-y-1", className)}>
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
      <p className="text-sm font-bold text-slate-900">{value}</p>
    </div>
  );
}

function SortableHeader({
  label,
  sortKey,
  sortConfig,
  onSort
}: {
  label: string;
  sortKey: SortKey;
  sortConfig: SortConfig;
  onSort: (key: SortKey) => void;
}) {
  const isActive = sortConfig.key === sortKey;
  const DirectionIcon = sortConfig.direction === "asc" ? ArrowUp : ArrowDown;

  return (
    <th className="px-6 py-4">
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          "inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest transition-colors hover:text-slate-900",
          isActive ? "text-blue-700" : "text-slate-400"
        )}
        aria-label={`Sort by ${label}`}
      >
        {label}
        {isActive && <DirectionIcon className="h-3 w-3" />}
      </button>
    </th>
  );
}
