"use client";

import { useMemo, useState, useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  Brain,
  BriefcaseBusiness,
  Check,
  Dumbbell,
  HeartPulse,
  Home,
  Loader2,
  MapPin,
  ShieldCheck,
  Stethoscope,
  Activity,
  UserCheck,
  User,
  Users,
  Mail,
  Phone,
  Calendar,
  Languages,
  Info,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  X,
  Hash,
  AlertCircle
} from "lucide-react";

import { submitBooking, type ActionState } from "@/lib/actions";
import { useLocale } from "@/components/providers/locale-provider";
import { getDictionary } from "@/lib/i18n/dictionary";
import { medicalLegalReferralTypes, serviceCategories, type ServiceCategory } from "@/lib/booking";
import { cn } from "@/lib/utils";
import { BentoCard } from "@/components/ui/bento-card";

const initialState: ActionState = { ok: false, message: "" };

const serviceIcons = {
  elderly: Accessibility,
  neurological: Brain,
  post_surgery: HeartPulse,
  sports_gym: Dumbbell,
  occupational: BriefcaseBusiness,
  medico_legal: Stethoscope
};

const COUNTRY_CODES = [
  { code: "+44", label: "UK (+44)", flag: "🇬🇧" },
  { code: "+84", label: "VN (+84)", flag: "🇻🇳" },
  { code: "+1", label: "US (+1)", flag: "🇺🇸" },
  { code: "+82", label: "KR (+82)", flag: "🇰🇷" },
  { code: "+852", label: "HK (+852)", flag: "🇭🇰" },
  { code: "+886", label: "TW (+886)", flag: "🇹🇼" },
  { code: "+65", label: "SG (+65)", flag: "🇸🇬" },
  { code: "+61", label: "AU (+61)", flag: "🇦🇺" },
];

// --- Validation Helpers ---
const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePhone = (phone: string) => /^\d{7,15}$/.test(phone);
const validateAge = (dob: string) => {
  if (!dob) return false;
  const birthDate = new Date(dob);
  const today = new Date();
  const age = today.getFullYear() - birthDate.getFullYear();
  return age >= 0 && age <= 150;
};

// --- Schedule Picker Component (with Time Popover) ---
function SchedulePicker({ value, onChange, error }: { value: string; onChange: (val: string) => void; error?: string }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showTimePopover, setShowTimePopover] = useState(false);
  const [tempSelectedDate, setTempSelectedDate] = useState<Date | null>(value ? new Date(value) : null);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setHasHydrated(true);
  }, []);
  
  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();
  
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const days = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);
  
  const isPastMonth = (targetYear: number, targetMonth: number) => {
    const today = new Date();
    return targetYear < today.getFullYear() || (targetYear === today.getFullYear() && targetMonth < today.getMonth());
  };

  const prevMonth = () => {
    const prevDate = new Date(year, month - 1, 1);
    if (!isPastMonth(prevDate.getFullYear(), prevDate.getMonth())) {
      setCurrentDate(prevDate);
    }
  };
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const selectedDateStr = value ? new Date(value).toDateString() : null;

  // Clinic Hours:
  // Weekdays: 5pm-9pm (17:00-21:00)
  // Weekends: 8:30am-9pm (08:30-21:00)
  const timeSlots = [];
  if (tempSelectedDate) {
    const dayOfWeek = tempSelectedDate.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    if (isWeekend) {
      timeSlots.push("08:30");
      for (let i = 9; i <= 20; i++) {
        timeSlots.push(`${i < 10 ? '0' + i : i}:00`);
        timeSlots.push(`${i < 10 ? '0' + i : i}:30`);
      }
      timeSlots.push("21:00");
    } else {
      for (let i = 17; i <= 20; i++) {
        timeSlots.push(`${i}:00`);
        timeSlots.push(`${i}:30`);
      }
      timeSlots.push("21:00");
    }
  }

  const handleDayClick = (date: Date) => {
    setTempSelectedDate(date);
    setShowTimePopover(true);
  };

  const handleTimeSelect = (time: string) => {
    if (tempSelectedDate) {
      const [hours, minutes] = time.split(':').map(Number);
      const newDate = new Date(tempSelectedDate);
      newDate.setHours(hours, minutes, 0, 0);
      onChange(newDate.toISOString());
      setShowTimePopover(false);
    }
  };

  if (!hasHydrated) return <div className="min-h-[400px] animate-pulse bg-slate-50 rounded-3xl" />;

  return (
    <div className="relative">
      <div className={cn("w-full bg-white rounded-3xl border p-6 shadow-sm transition-colors", error ? "border-rose-200 bg-rose-50/10" : "border-slate-200")}>
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-lg font-black text-ink">{monthNames[month]} {year}</h3>
          <div className="flex gap-2">
            <button 
              type="button" 
              onClick={prevMonth} 
              disabled={Boolean(isPastMonth(year, month - 1))}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-slate-600 disabled:opacity-20 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={nextMonth} className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-slate-600">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-7 gap-2 mb-2">
          {weekDays.map(d => (
            <div key={d} className="text-center text-[10px] font-black uppercase tracking-widest text-slate-400 py-2">
              {d}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: startDay }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}
          {Array.from({ length: days }).map((_, i) => {
            const day = i + 1;
            const date = new Date(year, month, day, 12, 0, 0);
            const isSelected = selectedDateStr === date.toDateString();
            const isToday = new Date().toDateString() === date.toDateString();
            const isPast = date < new Date(new Date().setHours(0,0,0,0));

            return (
              <button
                key={day}
                type="button"
                disabled={Boolean(isPast)}
                onClick={() => handleDayClick(date)}
                className={cn(
                  "aspect-square rounded-xl text-sm font-bold transition-all flex flex-col items-center justify-center relative group",
                  isPast ? "text-slate-200 cursor-not-allowed" : 
                  isSelected ? "bg-ocean text-white shadow-lg shadow-blue-500/30 scale-105" : 
                  "bg-slate-50 text-ink hover:bg-ocean/10 hover:text-ocean"
                )}
              >
                {day < 10 ? `0${day}` : day}
                {isToday && !isSelected && <div className="absolute bottom-1.5 w-1 h-1 rounded-full bg-ocean" />}
                {isSelected && <div className="absolute bottom-1.5 w-3 h-0.5 rounded-full bg-white/50" />}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {showTimePopover && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-white/60 backdrop-blur-sm rounded-3xl"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 10 }}
              className="w-full max-w-sm bg-white border border-slate-200 shadow-2xl rounded-[2rem] p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                   <p className="text-[10px] font-black text-ocean uppercase tracking-widest mb-1">Select Time</p>
                   <h4 className="text-sm font-bold text-ink">{tempSelectedDate?.toDateString()}</h4>
                </div>
                <button 
                  type="button" 
                  onClick={() => setShowTimePopover(false)}
                  className="h-8 w-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {timeSlots.map(time => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => handleTimeSelect(time)}
                    className="py-2.5 rounded-xl text-xs font-bold bg-slate-50 text-ink border border-slate-200 hover:border-ocean/30 hover:bg-ocean/5 hover:text-ocean transition-all"
                  >
                    {time}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={cn("mt-6 flex items-center gap-3 p-4 rounded-2xl transition-colors", error ? "bg-rose-50 border border-rose-100" : "bg-blue-50/50 border border-blue-100")}>
         {error ? <AlertCircle className="h-4 w-4 text-rose-500" /> : <Clock className="h-4 w-4 text-ocean" />}
         <p className={cn("text-xs font-medium", error ? "text-rose-600" : "text-slate-600")}>
           {error ? error : value ? (
             <>Selected: <span className="font-bold text-ink">{new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span></>
           ) : (
             "Please select a date on the calendar."
           )}
         </p>
      </div>
    </div>
  );
}

// --- Form Components ---
function SubmitButton({ formId, compact = false }: { formId?: string; compact?: boolean }) {
  const { pending } = useFormStatus();
  const { locale } = useLocale();
  const d = getDictionary(locale);
  const wizardCopy = d.physiotherapy.bookingWizard;

  return (
    <button 
      className={compact ? "inline-flex h-9 items-center justify-center gap-2 bg-transparent px-1 text-[13px] font-black text-ocean transition-colors hover:text-blue-700 disabled:pointer-events-none disabled:opacity-50" : "inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-ocean px-8 text-base font-black text-white shadow-lg shadow-blue-500/20 transition-colors hover:bg-blue-600 disabled:pointer-events-none disabled:opacity-70 md:h-12 md:w-auto md:rounded-xl md:text-sm md:transition-all md:hover:scale-[1.02] md:active:scale-[0.98]"}
      disabled={Boolean(pending)}
      form={formId}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Check className="h-4 w-4" aria-hidden />}
      {pending ? wizardCopy.submittingBtn : wizardCopy.submitBtn}
    </button>
  );
}

function InputWithIcon({ icon: Icon, label, error, ...props }: any) {
  return (
    <label className="block">
      <span className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">{label}</span>
      <div className="relative group">
        <div className={cn("absolute left-4 top-1/2 -translate-y-1/2 transition-colors", error ? "text-rose-400" : "text-slate-400 group-focus-within:text-ocean")}>
          <Icon className="h-4 w-4" aria-hidden />
        </div>
        <input 
          className={cn(
            "h-14 w-full rounded-2xl border pl-12 pr-4 text-base font-semibold text-ink placeholder-slate-400 shadow-sm outline-none transition-all md:h-auto md:rounded-xl md:py-3 md:pl-11 md:text-sm md:font-normal",
            error 
              ? "border-rose-200 bg-rose-50/30 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/10" 
              : "border-slate-200 bg-white focus:border-ocean focus:ring-4 focus:ring-ocean/10"
          )} 
          {...props} 
        />
      </div>
      {error && (
        <p className="mt-1.5 text-[10px] font-bold text-rose-500 flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      )}
    </label>
  );
}

// --- Main Wizard Component ---
export function BookingWizard() {
  const { locale } = useLocale();
  const d = getDictionary(locale);
  const wizardCopy = d.physiotherapy.bookingWizard;

  const [step, setStep] = useState(0);
  const [service, setService] = useState<ServiceCategory>(serviceCategories[0].id);
  const [medicalLegalReferralType, setMedicalLegalReferralType] = useState("");
  const [visitType, setVisitType] = useState<"clinic" | "home">("clinic");
  const [bookingDate, setBookingDate] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("en");
  const [countryCode, setCountryCode] = useState("+44");
  const [isBookingForSelf, setIsBookingForSelf] = useState(true);
  const [isContactPopoverOpen, setIsContactPopoverOpen] = useState(false);
  const [relationshipPreset, setRelationshipPreset] = useState("");
  const [isHomeVisitPopoverOpen, setIsHomeVisitPopoverOpen] = useState(false);
  const [patientData, setPatientData] = useState({
    patientName: "",
    customerName: "",
    relationshipToPatient: "",
    patientPhone: "",
    patientEmail: "",
    dob: ""
  });
  const [addressData, setAddressData] = useState({
    ukPostcode: "",
    addressDetails: ""
  });
  
  // Validation State
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [state, action] = useActionState(submitBooking, initialState);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const steps = [
    { label: wizardCopy.steps.service.label, icon: Activity, desc: wizardCopy.steps.service.desc },
    { label: wizardCopy.steps.details.label, icon: UserCheck, desc: wizardCopy.steps.details.desc },
    { label: wizardCopy.steps.schedule.label, icon: Clock, desc: wizardCopy.steps.schedule.desc },
    { label: wizardCopy.steps.confirm.label, icon: ShieldCheck, desc: wizardCopy.steps.confirm.desc }
  ];

  const progress = ((step + 1) / steps.length) * 100;
  const isSuccess = state.ok;
  const representativeSummary = [patientData.customerName, patientData.relationshipToPatient].filter(Boolean).join(" · ");
  const homeVisitSummary = [addressData.ukPostcode, addressData.addressDetails].filter(Boolean).join(" · ");
  
  const validateStep = (currentStep: number) => {
    const newErrors: Record<string, string> = {};
    
    if (currentStep === 0) {
      if (service === "medico_legal" && !medicalLegalReferralType) {
        newErrors.medicalLegalReferralType = wizardCopy.errors.referralReason;
      }
    }
    
    if (currentStep === 1) {
      if (!patientData.patientName.trim()) newErrors.patientName = wizardCopy.errors.patientName;
      
      if (!isBookingForSelf) {
        if (!patientData.customerName.trim()) newErrors.customerName = wizardCopy.errors.yourName;
        if (!patientData.relationshipToPatient.trim()) newErrors.relationshipToPatient = wizardCopy.errors.relationship;
        if (newErrors.customerName || newErrors.relationshipToPatient) {
          setIsContactPopoverOpen(true);
        }
      }

      if (!patientData.patientEmail.trim()) {
        newErrors.patientEmail = wizardCopy.errors.email;
      } else if (!validateEmail(patientData.patientEmail)) {
        newErrors.patientEmail = wizardCopy.errors.invalidEmail;
      }
      if (!patientData.patientPhone.trim()) {
        newErrors.patientPhone = wizardCopy.errors.phone;
      } else if (!validatePhone(patientData.patientPhone)) {
        newErrors.patientPhone = wizardCopy.errors.invalidPhone;
      }
      if (!patientData.dob) {
        newErrors.dob = wizardCopy.errors.dob;
      } else if (!validateAge(patientData.dob)) {
        newErrors.dob = wizardCopy.errors.invalidAge;
      }

      if (visitType === "home") {
        if (!addressData.ukPostcode.trim()) newErrors.ukPostcode = wizardCopy.errors.postcode;
        if (!addressData.addressDetails.trim()) newErrors.addressDetails = wizardCopy.errors.address;
        if (newErrors.ukPostcode || newErrors.addressDetails) {
          setIsHomeVisitPopoverOpen(true);
        }
      }
    }

    if (currentStep === 2) {
      if (!bookingDate || !bookingDate.includes('T')) {
        newErrors.bookingDate = wizardCopy.errors.date;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  if (!hasHydrated) return null;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 scroll-mt-6 lg:flex-row lg:gap-8 lg:scroll-mt-32">
      <div className="sticky top-0 z-50 -mx-4 flex w-[calc(100%+2rem)] items-center justify-between gap-3 border-b border-slate-100 bg-white/95 px-4 py-2 backdrop-blur md:hidden">
        <button
          type="button"
          onClick={() => {
            setStep((current) => Math.max(0, current - 1));
            setErrors({});
          }}
          className="inline-flex h-9 items-center justify-center gap-1.5 bg-transparent px-1 text-[13px] font-black text-slate-500 transition-colors hover:text-ocean disabled:pointer-events-none disabled:opacity-35"
          disabled={Boolean(step === 0)}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {wizardCopy.backBtn}
        </button>
        {step < 3 ? (
          <button
            type="button"
            onClick={handleContinue}
            className="inline-flex h-9 items-center justify-center gap-2 bg-transparent px-1 text-[13px] font-black text-ocean transition-colors hover:text-blue-700"
          >
            {wizardCopy.continueBtn} <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        ) : (
          <SubmitButton formId="physio-booking-form" compact />
        )}
      </div>
      {/* Sidebar Progress */}
      <aside className="w-full shrink-0 space-y-6 lg:sticky lg:top-32 lg:w-[280px]">
        <BentoCard className="overflow-visible rounded-none border-0 bg-transparent p-0 shadow-none md:rounded-[2rem] md:border-slate-200 md:bg-white md:p-8 md:shadow-sm">
          <div className="hidden lg:flex flex-col gap-10 relative">
            <div className="absolute left-[23px] top-6 bottom-6 w-0.5 bg-slate-200" />
            <div 
              className="absolute left-[23px] top-6 w-0.5 bg-ocean transition-all duration-500 origin-top" 
              style={{ height: `${isSuccess ? 100 : (step / (steps.length - 1)) * 100}%` }} 
            />

            {steps.map((s, i) => {
              const Icon = s.icon;
              const isCompleted = isSuccess || i < step;
              const isActive = !isSuccess && i === step;

              return (
                <div key={i} className="flex items-center gap-6 group relative">
                  <button
                    type="button"
                    onClick={() => i < step && setStep(i)}
                    disabled={Boolean(i > step)}
                    className={cn(
                      "w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300 shadow-sm z-10",
                      isCompleted ? "bg-ocean border-ocean text-white" : 
                      isActive ? "bg-white border-ocean text-ocean ring-4 ring-ocean/10" : 
                      "bg-white border-slate-200 text-slate-300"
                    )}
                  >
                    {isCompleted ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                  </button>
                  <div className="flex flex-col">
                    <span className={cn(
                      "text-[10px] font-black tracking-widest uppercase",
                      isActive ? "text-ocean" : isCompleted ? "text-ocean opacity-60" : "text-slate-400"
                    )}>
                      {s.label}
                    </span>
                    <span className={cn(
                      "text-xs font-bold mt-0.5",
                      isActive ? "text-ink" : "text-slate-400"
                    )}>
                      {s.desc}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile View Progress */}
          <div className="flex flex-col gap-3 bg-transparent px-1 py-2 lg:hidden">
             <div className="flex items-center justify-between gap-4">
                <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">
                  {isSuccess ? wizardCopy.complete : wizardCopy.stepIndicator.replace('{current}', String(step + 1)).replace('{total}', String(steps.length))}
                </span>
                <span className="text-sm font-black text-ink">{isSuccess ? 100 : Math.round(progress)}% {wizardCopy.complete}</span>
             </div>
             <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${isSuccess ? 100 : progress}%` }}
                  className="h-full bg-ocean"
                />
             </div>
          </div>
        </BentoCard>

        <BentoCard className="hidden lg:block p-6 bg-white border-slate-200 shadow-sm">
           <div className="flex items-center gap-3 text-ocean mb-3">
              <Info className="h-4 w-4" />
              <span className="text-[10px] font-black tracking-widest uppercase">{wizardCopy.needHelp}</span>
           </div>
           <p className="text-xs font-medium text-slate-500 leading-relaxed">
             {wizardCopy.helpDesc}
           </p>
           <a href="tel:+442012345678" className="inline-block mt-4 text-xs font-bold text-ink hover:text-ocean transition-colors">+44 (0) 20 1234 5678</a>
        </BentoCard>
      </aside>

      {/* Main Content Card */}
      <div className="flex-1 w-full space-y-6">
        <BentoCard className={cn("relative overflow-hidden border-0 bg-transparent p-0 shadow-none md:border-slate-200 md:bg-white md:shadow-soft-xl", isSuccess ? "flex min-h-[500px] items-center justify-center rounded-[2rem] bg-white shadow-soft-xl ring-1 ring-blue-100 md:ring-0" : "")}>
          <AnimatePresence mode="wait">
            {isSuccess ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-12 text-center flex flex-col items-center justify-center w-full"
              >
                <div className="relative flex items-center justify-center h-40 w-40 mb-6">
                  {/* Concentric rings */}
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="absolute inset-0 rounded-full bg-blue-50"
                  />
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 0.75, opacity: 1 }}
                    transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
                    className="absolute inset-0 rounded-full bg-blue-100"
                  />
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.3 }}
                    className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-ocean shadow-xl shadow-blue-500/30"
                  >
                    <Check className="h-10 w-10 text-white" strokeWidth={3} />
                  </motion.div>
                </div>
                
                <motion.h2 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
                  className="text-3xl md:text-4xl font-extrabold text-ink tracking-tight mb-4 display-heading"
                >
                  {wizardCopy.successTitle}
                </motion.h2>
                <motion.p 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
                  className="text-lg font-medium text-slate-500 max-w-md mx-auto leading-relaxed"
                >
                  {wizardCopy.successDesc}
                </motion.p>
              </motion.div>
            ) : (
              <motion.div key="form" exit={{ opacity: 0 }} className="flex flex-col h-full w-full">
                <div className="px-1 pb-5 pt-2 md:border-b md:border-slate-100 md:bg-slate-50/30 md:p-10">
                  <AnimatePresence mode="wait">
                      {step === 0 && (
                        <motion.div key="t0" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
                          <h2 className="text-[1.75rem] font-extrabold leading-tight tracking-tight text-ink md:text-3xl">{wizardCopy.chooseSupport}</h2>
                          <p className="mt-2 text-[15px] font-medium leading-7 text-slate-500 md:text-base">{wizardCopy.chooseSupportDesc}</p>
                        </motion.div>
                      )}
                      {step === 1 && (
                        <motion.div key="t1" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
                          <h2 className="text-[1.75rem] font-extrabold leading-tight tracking-tight text-ink md:text-3xl">{wizardCopy.patientDetails}</h2>
                          <p className="mt-2 text-[15px] font-medium leading-7 text-slate-500 md:text-base">{wizardCopy.patientDetailsDesc}</p>
                        </motion.div>
                      )}
                      {step === 2 && (
                        <motion.div key="t2" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
                          <h2 className="text-[1.75rem] font-extrabold leading-tight tracking-tight text-ink md:text-3xl">{wizardCopy.scheduleVisitTitle}</h2>
                          <p className="mt-2 text-[15px] font-medium leading-7 text-slate-500 md:text-base">{wizardCopy.scheduleVisitDesc}</p>
                        </motion.div>
                      )}
                      {step === 3 && (
                        <motion.div key="t3" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
                          <h2 className="text-[1.75rem] font-extrabold leading-tight tracking-tight text-ink md:text-3xl">{wizardCopy.confirmTitle}</h2>
                          <p className="mt-2 text-[15px] font-medium leading-7 text-slate-500 md:text-base">{wizardCopy.confirmDesc}</p>
                        </motion.div>
                      )}
                  </AnimatePresence>
                </div>

                <form id="physio-booking-form" action={action} className="px-1 pb-8 pt-0 md:p-10">
                  {/* Persisted Hidden Inputs */}
                  <input type="hidden" name="serviceCategory" value={service} />
                  <input type="hidden" name="medicalLegalReferralType" value={medicalLegalReferralType} />
                  <input type="hidden" name="visitType" value={visitType} />
                  <input type="hidden" name="bookingDate" value={bookingDate} />
                  <input type="hidden" name="patientName" value={patientData.patientName} />
                  <input type="hidden" name="customerName" value={patientData.customerName} />
                  <input type="hidden" name="relationshipToPatient" value={patientData.relationshipToPatient} />
                  <input type="hidden" name="countryCode" value={countryCode} />
                  <input type="hidden" name="patientPhone" value={patientData.patientPhone} />
                  <input type="hidden" name="patientEmail" value={patientData.patientEmail} />
                  <input type="hidden" name="dob" value={patientData.dob} />
                  <input type="hidden" name="preferredLanguage" value={preferredLanguage} />
                  <input type="hidden" name="ukPostcode" value={addressData.ukPostcode} />
                  <input type="hidden" name="addressDetails" value={addressData.addressDetails} />

                  <div className="min-h-[240px] md:min-h-[300px]">
                    <AnimatePresence mode="wait">
                      {step === 0 && (
                        <motion.div
                          key="step0"
                          initial={false}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-4 md:space-y-6"
                        >
                          <div className="grid grid-cols-2 gap-3 md:grid-cols-2 lg:grid-cols-3">
                            {serviceCategories.map((item) => {
                              const Icon = serviceIcons[item.id];
                              const isSelected = service === item.id;

                              return (
                                <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setService(item.id);
                              if (item.id !== "medico_legal") setMedicalLegalReferralType("");
                              setErrors({});
                            }}
                            className={cn(
                              "group relative min-h-[104px] overflow-hidden rounded-2xl p-3 text-left transition-colors md:min-h-0 md:border md:p-4",
                              isSelected
                                ? "bg-ocean text-white shadow-lg shadow-blue-500/20 md:border-ocean md:ring-1 md:ring-ocean/20"
                                : "bg-slate-50/70 hover:bg-blue-50 md:border-blue-100 md:bg-white md:hover:border-ocean/40"
                            )}
                          >
                            <div className="relative z-10 flex h-full flex-col justify-between gap-3 md:block">
                              <span className={cn(
                                "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors md:h-10 md:w-10 md:rounded-xl",
                                isSelected ? "bg-white/15 text-white shadow-sm" : "bg-blue-50 text-ocean group-hover:bg-ocean/10"
                              )}>
                                <Icon className="h-5 w-5" aria-hidden />
                              </span>
                              <span className={cn(
                                "block pr-3 text-sm font-black leading-tight md:mt-4 md:pr-0 md:text-xs md:font-bold",
                                isSelected ? "text-white" : "text-ink"
                              )}>{(wizardCopy.categories as any)[item.id] || item.title}</span>
                            </div>
                            {isSelected && (
                              <div className="absolute right-3 top-3 text-white md:right-2 md:top-2">
                                 <Check className="h-4 w-4" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {service === "medico_legal" && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="space-y-2 mt-4"
                      >
                        <label className="block">
                          <span className="block text-xs font-bold uppercase tracking-widest text-ocean mb-2">{wizardCopy.referralReason}</span>
                          <div className="relative group">
                            <select
                              className={cn(
                                "h-14 w-full appearance-none rounded-2xl border bg-white px-4 text-base font-semibold text-ink outline-none transition-all md:h-auto md:rounded-xl md:py-3 md:text-sm md:font-normal",
                                errors.medicalLegalReferralType ? "border-rose-200 bg-rose-50/30 ring-rose-500/10" : "border-blue-200 focus:border-ocean focus:ring-4 focus:ring-ocean/10"
                              )}
                              required
                              value={medicalLegalReferralType}
                              onChange={(event) => {
                                setMedicalLegalReferralType(event.target.value);
                                setErrors({});
                              }}
                            >
                              <option value="" disabled>{wizardCopy.selectReferralReason}</option>
                              {medicalLegalReferralTypes.map((type) => (
                                <option key={type.id} value={type.id}>{(wizardCopy.referralReasons as any)[type.id] || type.label}</option>
                              ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                               <ChevronDown className="h-4 w-4" />
                            </div>
                          </div>
                        </label>
                        {errors.medicalLegalReferralType && (
                          <p className="text-[10px] font-bold text-rose-500 flex items-center gap-1.5 ml-1">
                             <AlertCircle className="h-3 w-3" />
                             {errors.medicalLegalReferralType}
                          </p>
                        )}
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-8"
                  >
                    <div className="grid gap-5 md:grid-cols-2">
                      <InputWithIcon 
                        icon={User} 
                        label={wizardCopy.nameLabel}
                        placeholder="" 
                        required 
                        error={errors.patientName}
                        value={patientData.patientName} 
                        onChange={(e: any) => {
                          setPatientData({ ...patientData, patientName: e.target.value });
                          if (errors.patientName) setErrors({ ...errors, patientName: "" });
                        }} 
                      />
                      <InputWithIcon 
                        icon={Calendar} 
                        label={wizardCopy.dobLabel} 
                        type="date" 
                        required 
                        error={errors.dob}
                        value={patientData.dob} 
                        onChange={(e: any) => {
                          setPatientData({ ...patientData, dob: e.target.value });
                          if (errors.dob) setErrors({ ...errors, dob: "" });
                        }} 
                      />
                      
                      {/* Phone Input with Combined Country Code */}
                      <label className="block">
                        <span className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">{wizardCopy.phoneLabel}</span>
                        <div className={cn(
                          "group flex h-14 w-full overflow-hidden rounded-2xl border bg-white shadow-sm transition-all md:h-11 md:rounded-xl",
                          errors.patientPhone 
                            ? "border-rose-200 focus-within:border-rose-400 focus-within:ring-4 focus-within:ring-rose-500/10" 
                            : "border-slate-200 focus-within:border-ocean focus-within:ring-4 focus-within:ring-ocean/10"
                        )}>
                          <div className="relative flex items-center border-r border-slate-100 bg-slate-50/50 px-4 transition-colors hover:bg-slate-50 md:px-3">
                            <div className="flex items-center gap-1.5 cursor-pointer">
                               <span className="text-base">{COUNTRY_CODES.find(c => c.code === countryCode)?.flag}</span>
                               <ChevronDown className="h-3 w-3 text-slate-400 group-hover:text-ocean transition-colors" />
                            </div>
                            <select 
                              className="absolute inset-0 opacity-0 cursor-pointer w-full"
                              value={countryCode}
                              onChange={(e) => setCountryCode(e.target.value)}
                            >
                              {COUNTRY_CODES.map(c => (
                                <option key={c.code} value={c.code}>{c.flag} {c.label}</option>
                              ))}
                            </select>
                          </div>
                          
                          <div className="flex-1 relative flex items-center">
                             <div className={cn("absolute left-4 transition-colors", errors.patientPhone ? "text-rose-400" : "text-slate-400 group-focus-within:text-ocean")}>
                               <Phone className="h-4 w-4" aria-hidden />
                             </div>
                             <input 
                               className="w-full bg-transparent py-2 pl-11 pr-4 text-base font-semibold text-ink placeholder-slate-400 outline-none md:text-sm md:font-normal"
                               type="tel" 
                               placeholder="7000 000000" 
                               required 
                               value={patientData.patientPhone} 
                               onChange={(e: any) => {
                                 setPatientData({ ...patientData, patientPhone: e.target.value.replace(/\D/g, '') });
                                 if (errors.patientPhone) setErrors({ ...errors, patientPhone: "" });
                               }} 
                             />
                          </div>
                        </div>
                        {errors.patientPhone && (
                          <p className="mt-1.5 text-[10px] font-bold text-rose-500 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.patientPhone}
                          </p>
                        )}
                      </label>

                      <InputWithIcon 
                        icon={Mail} 
                        label={wizardCopy.emailLabel} 
                        type="email" 
                        placeholder="name@example.com" 
                        required 
                        error={errors.patientEmail}
                        value={patientData.patientEmail} 
                        onChange={(e: any) => {
                          setPatientData({ ...patientData, patientEmail: e.target.value });
                          if (errors.patientEmail) setErrors({ ...errors, patientEmail: "" });
                        }} 
                      />
                      <div className="relative group">
                        <span className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Preferred Language</span>
                        <div className="relative">
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-ocean transition-colors pointer-events-none">
                            <Languages className="h-4 w-4" />
                          </div>
                          <select 
                            className="h-14 w-full appearance-none rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-base font-bold text-ink shadow-sm transition-all focus:border-ocean focus:outline-none focus:ring-4 focus:ring-ocean/10 md:h-auto md:rounded-xl md:py-3 md:pl-11 md:text-sm"
                            value={preferredLanguage}
                            onChange={(e) => setPreferredLanguage(e.target.value)}
                          >
                            <option value="en">English</option>
                            <option value="zh-Hant">Traditional Chinese</option>
                            <option value="zh-Hans">Simplified Chinese</option>
                            <option value="vi">Vietnamese</option>
                          </select>
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                             <ChevronDown className="h-4 w-4" />
                          </div>
                        </div>
                      </div>
                      <div className="relative group">
                        <span className="mb-2 block text-[11px] font-bold uppercase tracking-widest text-slate-500">Reservation Contact</span>
                        <div className="relative">
                          <UserCheck className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-ocean" aria-hidden />
                          <select
                            aria-label="Reservation contact"
                            className="h-14 w-full appearance-none truncate rounded-2xl border border-slate-200 bg-white pl-12 pr-11 text-base font-bold text-ink shadow-sm outline-none transition-all focus:border-ocean focus:ring-4 focus:ring-ocean/10 md:h-auto md:rounded-xl md:py-3 md:pl-11 md:text-sm"
                            value={isBookingForSelf ? "self" : "representative"}
                            onClick={() => {
                              if (!isBookingForSelf) setIsContactPopoverOpen(true);
                            }}
                            onChange={(event) => {
                              const bookingForSelf = event.target.value === "self";
                              setIsBookingForSelf(bookingForSelf);
                              setIsContactPopoverOpen(!bookingForSelf);
                              setErrors({});
                            }}
                          >
                            <option value="self">Booking for myself</option>
                            <option value="representative">{representativeSummary || "Booking for someone else"}</option>
                          </select>
                          {representativeSummary && !isBookingForSelf ? (
                            <button
                              type="button"
                              aria-label="Clear representative details"
                              onClick={() => {
                                setPatientData((current) => ({ ...current, customerName: "", relationshipToPatient: "" }));
                                setRelationshipPreset("");
                                setIsContactPopoverOpen(true);
                              }}
                              className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center text-slate-400 transition-colors hover:text-ink"
                            >
                              <X className="h-4 w-4" aria-hidden />
                            </button>
                          ) : (
                            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
                          )}
                        </div>

                        <AnimatePresence>
                          {isContactPopoverOpen && !isBookingForSelf && (
                            <motion.div
                              initial={{ opacity: 0, y: -6, scale: 0.98 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -6, scale: 0.98 }}
                              transition={{ duration: 0.16 }}
                              className="absolute right-0 top-[calc(100%+0.5rem)] z-40 w-[min(34rem,calc(100vw-3rem))] rounded-2xl border border-blue-100 bg-white p-5 shadow-2xl shadow-blue-950/10"
                            >
                              <div className="mb-4 flex items-center justify-between gap-4">
                                <div>
                                  <p className="text-sm font-black text-ink">Representative details</p>
                                  <p className="mt-1 text-xs font-medium text-slate-500">Who should we contact about this booking?</p>
                                </div>
                                <button
                                  type="button"
                                  aria-label="Close reservation contact details"
                                  onClick={() => setIsContactPopoverOpen(false)}
                                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink"
                                >
                                  <X className="h-5 w-5" aria-hidden />
                                </button>
                              </div>
                              <div className="grid gap-4 sm:grid-cols-2">
                                <InputWithIcon
                                  icon={User}
                                  label={wizardCopy.yourNameLabel}
                                  placeholder="Contact person"
                                  error={errors.customerName}
                                  value={patientData.customerName}
                                  onChange={(e: any) => {
                                    setPatientData({ ...patientData, customerName: e.target.value });
                                    if (errors.customerName) setErrors({ ...errors, customerName: "" });
                                  }}
                                />
                                <div>
                                  <label className="block">
                                    <span className="mb-2 block text-[11px] font-bold uppercase tracking-widest text-slate-500">{wizardCopy.relationshipLabel}</span>
                                    <div className="relative">
                                      <Users className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
                                      <select
                                        className={cn("h-14 w-full appearance-none rounded-2xl border bg-white pl-12 pr-10 text-base font-semibold text-ink shadow-sm outline-none md:h-auto md:rounded-xl md:py-3 md:pl-11 md:text-sm md:font-normal", errors.relationshipToPatient ? "border-rose-200" : "border-slate-200 focus:border-ocean focus:ring-4 focus:ring-ocean/10")}
                                        value={relationshipPreset}
                                        onChange={(event) => {
                                          const value = event.target.value;
                                          setRelationshipPreset(value);
                                          setPatientData({ ...patientData, relationshipToPatient: value === "other" ? "" : value });
                                          if (errors.relationshipToPatient) setErrors({ ...errors, relationshipToPatient: "" });
                                        }}
                                      >
                                        <option value="">Select relationship</option>
                                        <option value="Parent">Parent</option>
                                        <option value="Carer">Carer</option>
                                        <option value="Spouse or partner">Spouse or partner</option>
                                        <option value="Case manager">Case manager</option>
                                        <option value="Legal representative">Legal representative</option>
                                        <option value="other">Other</option>
                                      </select>
                                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
                                    </div>
                                  </label>
                                  {relationshipPreset === "other" && (
                                    <InputWithIcon
                                      icon={Users}
                                      label="Other relationship"
                                      placeholder="Enter relationship"
                                      error={errors.relationshipToPatient}
                                      value={patientData.relationshipToPatient}
                                      onChange={(e: any) => {
                                        setPatientData({ ...patientData, relationshipToPatient: e.target.value });
                                        if (errors.relationshipToPatient) setErrors({ ...errors, relationshipToPatient: "" });
                                      }}
                                    />
                                  )}
                                  {errors.relationshipToPatient && relationshipPreset !== "other" && <p className="mt-1.5 text-[10px] font-bold text-rose-500">{errors.relationshipToPatient}</p>}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    <div className="relative border-t border-slate-100 pt-6">
                      <h4 className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-500">{wizardCopy.visitLabel}</h4>
                      <div className="grid gap-3 md:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => {
                            setVisitType("clinic");
                            setIsHomeVisitPopoverOpen(false);
                            setErrors({});
                          }}
                          className={cn(
                            "flex min-h-[88px] items-center gap-4 rounded-3xl border p-4 text-left shadow-sm transition-all md:min-h-0 md:rounded-2xl",
                            visitType === "clinic" ? "border-ocean bg-ocean text-white shadow-lg shadow-blue-500/20 ring-1 ring-ocean/20 md:bg-ocean/5 md:text-ink md:shadow-sm" : "border-blue-100 bg-white hover:border-ocean/40"
                          )}
                        >
                          <span className={cn(
                            "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl md:h-10 md:w-10 md:rounded-xl",
                            visitType === "clinic" ? "bg-white/15 text-white shadow-sm md:bg-ocean md:text-white" : "bg-blue-50 text-ocean"
                          )}>
                            <MapPin className="h-5 w-5" aria-hidden />
                          </span>
                          <div>
                            <span className={cn("block text-[15px] font-black md:text-sm md:font-bold", visitType === "clinic" ? "text-white md:text-ocean" : "text-ink")}>{locale === 'en' ? 'Clinic Visit' : locale === 'vi' ? 'Khám tại phòng khám' : '門診物理治療'}</span>
                            <span className={cn("block text-xs font-medium", visitType === "clinic" ? "text-white/75 md:text-slate-500" : "text-slate-500")}>{locale === 'en' ? 'In-person facilities' : locale === 'vi' ? 'Cơ sở vật chất tại chỗ' : '門診服務設施'}</span>
                          </div>
                        </button>
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => {
                              setVisitType("home");
                              setIsHomeVisitPopoverOpen(true);
                              setErrors({});
                            }}
                            className={cn(
                              "flex min-h-[88px] w-full items-center gap-4 rounded-3xl border p-4 pr-12 text-left shadow-sm transition-all md:min-h-0 md:rounded-2xl",
                              visitType === "home" ? "border-ocean bg-ocean text-white shadow-lg shadow-blue-500/20 ring-1 ring-ocean/20 md:bg-ocean/5 md:text-ink md:shadow-sm" : "border-blue-100 bg-white hover:border-ocean/40"
                            )}
                          >
                            <span className={cn(
                              "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl md:h-10 md:w-10 md:rounded-xl",
                              visitType === "home" ? "bg-white/15 text-white shadow-sm md:bg-ocean md:text-white" : "bg-blue-50 text-ocean"
                            )}>
                              <Home className="h-5 w-5" aria-hidden />
                            </span>
                            <span className="min-w-0">
                              <span className={cn("block text-[15px] font-black md:text-sm md:font-bold", visitType === "home" ? "text-white md:text-ocean" : "text-ink")}>{wizardCopy.homeVisit}</span>
                              <span className={cn("block truncate text-xs font-medium", visitType === "home" ? "text-white/75 md:text-slate-500" : "text-slate-500")}>{homeVisitSummary || wizardCopy.homeVisitDesc}</span>
                            </span>
                          </button>
                          {visitType === "home" && homeVisitSummary && (
                            <button
                              type="button"
                              aria-label="Clear home visit address"
                              onClick={() => {
                                setAddressData({ ukPostcode: "", addressDetails: "" });
                                setIsHomeVisitPopoverOpen(true);
                              }}
                              className="absolute right-1.5 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-slate-400 transition-colors hover:text-ink"
                            >
                              <X className="h-4 w-4" aria-hidden />
                            </button>
                          )}
                        </div>
                      </div>

                      <AnimatePresence>
                      {isHomeVisitPopoverOpen && visitType === "home" && (
                        <motion.div
                          initial={{ opacity: 0, y: -6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.98 }}
                          transition={{ duration: 0.16 }}
                          className="absolute bottom-[calc(100%+0.5rem)] right-0 z-40 w-[min(34rem,calc(100vw-3rem))] rounded-2xl border border-cyan-100 bg-white p-5 shadow-2xl shadow-blue-950/10"
                        >
                          <div className="mb-4 flex items-center justify-between gap-4">
                            <div>
                              <p className="text-sm font-black text-ink">Home visit address</p>
                              <p className="mt-1 text-xs font-medium text-slate-500">Where should the provider visit?</p>
                            </div>
                            <button type="button" aria-label="Close home visit details" onClick={() => setIsHomeVisitPopoverOpen(false)} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink">
                              <X className="h-5 w-5" aria-hidden />
                            </button>
                          </div>
                          <div className="space-y-4">
                            <InputWithIcon 
                              icon={MapPin} 
                              label="Postcode" 
                              placeholder="e.g. SW1A 1AA" 
                              required 
                              error={errors.ukPostcode}
                              value={addressData.ukPostcode}
                              onChange={(e: any) => {
                                setAddressData({ ...addressData, ukPostcode: e.target.value });
                                if (errors.ukPostcode) setErrors({ ...errors, ukPostcode: "" });
                              }}
                            />
                            <label className="block">
                              <span className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">Address details</span>
                              <textarea 
                                className={cn(
                                  "min-h-28 w-full resize-none rounded-2xl border px-4 py-4 text-base font-semibold text-ink placeholder-slate-400 shadow-sm outline-none transition-all md:min-h-[80px] md:rounded-xl md:py-3 md:text-sm md:font-normal",
                                  errors.addressDetails 
                                    ? "border-rose-200 bg-rose-50/30 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/10" 
                                    : "border-slate-200 bg-white focus:border-ocean focus:ring-4 focus:ring-ocean/10"
                                )} 
                                placeholder="House number, street, city..." 
                                required 
                                value={addressData.addressDetails}
                                onChange={(e) => {
                                  setAddressData({ ...addressData, addressDetails: e.target.value });
                                  if (errors.addressDetails) setErrors({ ...errors, addressDetails: "" });
                                }}
                              />
                              {errors.addressDetails && (
                                <p className="mt-1.5 text-[10px] font-bold text-rose-500 flex items-center gap-1">
                                  <AlertCircle className="h-3 w-3" />
                                  {errors.addressDetails}
                                </p>
                              )}
                            </label>
                          </div>
                        </motion.div>
                      )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="pt-2">
                      <SchedulePicker 
                        value={bookingDate} 
                        onChange={(val) => {
                          setBookingDate(val);
                          setErrors({});
                        }} 
                        error={errors.bookingDate}
                      />
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                     <div className="space-y-4 rounded-3xl border border-blue-100 bg-white p-5 shadow-sm md:rounded-[1.5rem] md:border-slate-100 md:bg-slate-50/50 md:p-6">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                          <div className="flex items-center gap-3">
                             <div className="h-2 w-2 rounded-full bg-ocean animate-pulse" />
                             <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Final Review</span>
                          </div>
                          <span className="rounded-full bg-blue-100 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-ocean">Ready to Submit</span>
                        </div>
                        
                        <div className="grid gap-3">
                           {[
                             { label: "Category", value: serviceCategories.find(c => c.id === service)?.title, icon: Activity },
                             { label: isBookingForSelf ? "Patient" : "Booking For", value: isBookingForSelf ? patientData.patientName : `${patientData.patientName} (${patientData.relationshipToPatient})`, icon: User },
                             { label: "Phone", value: `${countryCode} ${patientData.patientPhone}`, icon: Phone },
                             { label: "Visit", value: visitType === "home" ? "Home Visit" : "Clinic Visit", icon: MapPin },
                             { label: "Schedule", value: bookingDate ? new Date(bookingDate).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : "Not set", icon: Calendar }
                           ].map((item, idx) => (
                             <div key={idx} className="grid gap-1 rounded-2xl bg-slate-50/80 p-3 text-sm md:flex md:items-center md:justify-between md:bg-transparent md:p-0">
                                <div className="flex items-center gap-3 text-slate-500 font-medium">
                                   <item.icon className="h-4 w-4" />
                                   <span>{item.label}</span>
                                </div>
                                <span className="font-bold text-ink md:text-right">{item.value}</span>
                             </div>
                           ))}
                        </div>
                     </div>

                     <div className="flex items-start gap-4 rounded-3xl border border-blue-100 bg-blue-50/60 p-5 md:rounded-2xl md:border-blue-50 md:bg-blue-50/30">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm border border-blue-100 text-ocean">
                          <Info className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-ink">Almost there!</h4>
                          <p className="mt-1 text-xs font-medium leading-relaxed text-slate-500">
                            Your request details look great. Once you click &quot;Confirm & Submit&quot;, our coordination journey officially begins.
                          </p>
                        </div>
                     </div>

                    <div className="space-y-3">
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{wizardCopy.consentIntro}</div>
                      {[
                        ["acknowledgeCoordinatorOnly", wizardCopy.agreeCoordinator],
                        ["consentContact", wizardCopy.agreeContact],
                        ["acknowledgeEmergencyAdvice", wizardCopy.agreeEmergency]
                      ].map(([name, label]) => (
                        <label key={name} className="flex min-h-16 cursor-pointer gap-4 rounded-2xl border border-blue-100 bg-white p-4 text-[15px] font-semibold text-slate-600 shadow-sm transition hover:border-ocean/20 md:min-h-0 md:rounded-xl md:border-slate-200 md:text-sm">
                          <div className="pt-0.5">
                            <input name={name} type="checkbox" required className="h-5 w-5 rounded border-slate-300 text-ocean focus:ring-ocean" />
                          </div>
                          <span className="leading-tight">
                            {label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {state.message && !state.ok && (
              <div className="mt-6">
                <p className="rounded-xl p-4 text-sm font-semibold border border-rose-200 bg-rose-50 text-rose-700">
                  {state.message}
                </p>
              </div>
            )}

            <div className="mt-8 hidden flex-col-reverse gap-3 border-t border-slate-100 pt-5 md:mt-10 md:flex md:flex-row md:items-center md:justify-between md:pt-6">
              <button
                type="button"
                onClick={() => {
                  setStep((current) => Math.max(0, current - 1));
                  setErrors({});
                }}
                className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl border border-blue-100 bg-white px-8 text-base font-bold text-slate-600 shadow-sm transition-colors hover:bg-slate-50 hover:text-ink disabled:pointer-events-none disabled:opacity-50 md:h-12 md:w-auto md:rounded-xl md:border-slate-200 md:text-sm md:transition-all md:active:scale-[0.98]"
                disabled={Boolean(step === 0)}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                {wizardCopy.backBtn}
              </button>
              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleContinue}
                  className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-ocean px-8 text-base font-black text-white shadow-lg shadow-blue-500/20 transition-colors hover:bg-blue-600 disabled:pointer-events-none disabled:opacity-50 md:h-12 md:w-auto md:rounded-xl md:text-sm md:transition-all md:hover:scale-[1.02] md:active:scale-[0.98]"
                >
                  {wizardCopy.continueBtn} <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              ) : (
                <SubmitButton />
              )}
            </div>
          </form>
          </motion.div>
          )}
          </AnimatePresence>
        </BentoCard>
      </div>
    </div>
  );
}
