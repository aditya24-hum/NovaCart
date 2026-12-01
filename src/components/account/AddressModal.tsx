"use client";

import { useState } from "react";
import { Address } from "@/types";
import { X, MapPin, Phone, User, Check, AlertCircle } from "lucide-react";

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (addressData: Omit<Address, "id" | "user_id" | "created_at" | "updated_at">) => Promise<void>;
  initialData?: Address | null;
}

export default function AddressModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: AddressModalProps) {
  const [fullName, setFullName] = useState(initialData?.full_name || "");
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [addressLine1, setAddressLine1] = useState(initialData?.address_line1 || "");
  const [addressLine2, setAddressLine2] = useState(initialData?.address_line2 || "");
  const [city, setCity] = useState(initialData?.city || "");
  const [state, setState] = useState(initialData?.state || "");
  const [postalCode, setPostalCode] = useState(initialData?.postal_code || "");
  const [country, setCountry] = useState(initialData?.country || "India");
  const [isDefault, setIsDefault] = useState(initialData?.is_default || false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Form validations
    if (!fullName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }

    const cleanPhone = phone.replace(/[\s-]/g, "");
    if (!/^\+?[0-9]{10,14}$/.test(cleanPhone)) {
      setErrorMsg("Please enter a valid phone number (at least 10 digits).");
      return;
    }

    if (!addressLine1.trim()) {
      setErrorMsg("Please enter flat / house number, building, or street.");
      return;
    }

    if (!city.trim()) {
      setErrorMsg("Please enter city.");
      return;
    }

    if (!state.trim()) {
      setErrorMsg("Please enter state.");
      return;
    }

    const cleanPin = postalCode.replace(/\s/g, "");
    if (!/^[0-9]{4,8}$/.test(cleanPin)) {
      setErrorMsg("Please enter a valid PIN / postal code (4 to 8 digits).");
      return;
    }

    setIsLoading(true);
    try {
      await onSave({
        full_name: fullName.trim(),
        phone: cleanPhone,
        address_line1: addressLine1.trim(),
        address_line2: addressLine2.trim() || "",   // empty string, not null
        city: city.trim(),
        state: state.trim(),
        postal_code: cleanPin,
        country: country.trim() || "India",
        is_default: isDefault,
      });
      onClose();
    } catch (err: unknown) {
      // Supabase PostgrestError is a plain object (not instanceof Error).
      // Always extract .message from whatever was thrown.
      let message = "Failed to save address. Please try again.";
      if (err && typeof err === "object" && "message" in err) {
        message = String((err as { message: unknown }).message) || message;
      } else if (err instanceof Error) {
        message = err.message || message;
      }
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/50 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-neutral-100 overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-100 bg-neutral-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900">
                {initialData ? "Edit Saved Address" : "Add New Delivery Address"}
              </h3>
              <p className="text-[11px] text-neutral-400">
                Ensure accurate details for uninterrupted deliveries
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mx-6 mt-6 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">
                Contact Full Name *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Tanvir Singh"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-neutral-50 hover:bg-white focus:bg-white text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 pl-9 pr-3 py-2.5 rounded-xl border border-neutral-200 focus:border-neutral-900 focus:outline-none transition-all"
                />
                <User className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">
                Phone Number *
              </label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  placeholder="e.g. 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-neutral-50 hover:bg-white focus:bg-white text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 pl-9 pr-3 py-2.5 rounded-xl border border-neutral-200 focus:border-neutral-900 focus:outline-none transition-all"
                />
                <Phone className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Address Line 1 */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">
              Address Line 1 (Flat, House no., Building, Company) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Apartment 402, Skyline Towers"
              value={addressLine1}
              onChange={(e) => setAddressLine1(e.target.value)}
              className="w-full bg-neutral-50 hover:bg-white focus:bg-white text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 px-3 py-2.5 rounded-xl border border-neutral-200 focus:border-neutral-900 focus:outline-none transition-all"
            />
          </div>

          {/* Address Line 2 */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">
              Address Line 2 (Area, Street, Sector, Landmark)
            </label>
            <input
              type="text"
              placeholder="e.g. Near City Tech Park, MG Road"
              value={addressLine2}
              onChange={(e) => setAddressLine2(e.target.value)}
              className="w-full bg-neutral-50 hover:bg-white focus:bg-white text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 px-3 py-2.5 rounded-xl border border-neutral-200 focus:border-neutral-900 focus:outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {/* City */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">
                City *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Bengaluru"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-neutral-50 hover:bg-white focus:bg-white text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 px-3 py-2.5 rounded-xl border border-neutral-200 focus:border-neutral-900 focus:outline-none transition-all"
              />
            </div>

            {/* State */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">
                State *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Karnataka"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full bg-neutral-50 hover:bg-white focus:bg-white text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 px-3 py-2.5 rounded-xl border border-neutral-200 focus:border-neutral-900 focus:outline-none transition-all"
              />
            </div>

            {/* Postal Code */}
            <div className="space-y-1 col-span-2 sm:col-span-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">
                PIN Code *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 560001"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full bg-neutral-50 hover:bg-white focus:bg-white text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 px-3 py-2.5 rounded-xl border border-neutral-200 focus:border-neutral-900 focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Country */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">
              Country / Region
            </label>
            <input
              type="text"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full bg-neutral-100 text-xs sm:text-sm text-neutral-800 px-3 py-2.5 rounded-xl border border-neutral-200 focus:outline-none"
            />
          </div>

          {/* Set as default checkbox */}
          <label className="flex items-center gap-2.5 pt-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 rounded text-neutral-900 focus:ring-neutral-900 border-neutral-300 cursor-pointer"
            />
            <span className="text-xs text-neutral-700 font-medium">
              Make this my default delivery address
            </span>
          </label>

          {/* Actions */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-neutral-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 disabled:bg-neutral-300 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-transform active:scale-95"
            >
              {isLoading ? (
                <span>Saving...</span>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Address</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
