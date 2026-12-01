"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { Address } from "@/types";
import AddressModal from "./AddressModal";
import {
  MapPin,
  Plus,
  Trash2,
  Edit2,
  Check,
  Star,
  Phone,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

/** Extract a human-readable message from any Supabase / unknown error. */
function extractErrorMessage(err: unknown): string {
  if (err && typeof err === "object") {
    // Supabase PostgrestError has .message, .code, .details, .hint
    const e = err as Record<string, unknown>;
    if (typeof e.message === "string" && e.message) {
      // Surface the hint or details if present for better debuggability
      const extra =
        typeof e.hint === "string" && e.hint
          ? ` (Hint: ${e.hint})`
          : typeof e.details === "string" && e.details
          ? ` (${e.details})`
          : "";
      return e.message + extra;
    }
  }
  if (err instanceof Error) return err.message;
  return "An unexpected error occurred. Please try again.";
}

export default function AddressesManager() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  // Stable client instance — created once per component mount, not every render.
  // createBrowserClient reads cookies at call-time; useMemo ensures the same
  // instance (and its cookie context) is reused across all operations.
  const supabase = useMemo(() => createClient(), []);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Auto-dismiss status banner after 4 seconds
  useEffect(() => {
    if (statusMsg) {
      const timer = setTimeout(() => setStatusMsg(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [statusMsg]);

  // Redirect if user not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/account/addresses");
    }
  }, [user, authLoading, router]);

  // Fetch saved addresses from Supabase
  const fetchAddresses = async () => {
    if (!user) return;
    setIsFetching(true);
    try {
      const { data, error } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      setAddresses(data || []);
    } catch (err: unknown) {
      setStatusMsg({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAddresses();
    }
  }, [user]);

  // Save address (Create or Update)
  const handleSaveAddress = async (
    addressData: Omit<Address, "id" | "user_id" | "created_at" | "updated_at">
  ) => {
    if (!user) throw new Error("You must be signed in to save an address.");

    // Verify session is still valid before writing
    const { data: sessionCheck } = await supabase.auth.getSession();
    if (!sessionCheck?.session) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    // Normalise address_line2: send empty string rather than null so we
    // don't violate a potential NOT NULL constraint on that column.
    const payload = {
      ...addressData,
      address_line2: addressData.address_line2 ?? "",
    };

    // If marked as default, clear other default addresses for this user first
    if (payload.is_default) {
      const { error: clearErr } = await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);
      if (clearErr) {
        throw new Error(clearErr.message || "Failed to clear previous default address.");
      }
    }

    // If this is the user's very first address, automatically make it default
    const shouldBeDefault =
      payload.is_default || (addresses.length === 0 && !editingAddress);

    if (editingAddress) {
      // Update existing
      const { error } = await supabase
        .from("addresses")
        .update({
          ...payload,
          is_default: shouldBeDefault,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingAddress.id)
        .eq("user_id", user.id);

      if (error) {
        const hint = error.hint ? ` Hint: ${error.hint}` : "";
        throw new Error((error.message || "Failed to update address.") + hint);
      }
      setStatusMsg({ type: "success", text: "Address updated successfully." });
    } else {
      // Insert new address
      const { error } = await supabase.from("addresses").insert({
        user_id: user.id,
        ...payload,
        is_default: shouldBeDefault,
      });

      if (error) {
        // Surface the full Supabase error so the user (and developer) can see
        // exactly what went wrong — e.g. RLS violation, constraint error, etc.
        const hint = error.hint ? ` Hint: ${error.hint}` : "";
        const detail = error.details ? ` Detail: ${error.details}` : "";
        throw new Error(
          (error.message || "Failed to insert address.") + hint + detail
        );
      }
      setStatusMsg({
        type: "success",
        text: "New address added to your address book.",
      });
    }

    await fetchAddresses();
  };

  // Set an address as default
  const handleSetDefault = async (addressId: string) => {
    if (!user) return;
    setIsActionLoading(true);
    try {
      // 1. Clear previous default
      await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);

      // 2. Set new default
      const { error } = await supabase
        .from("addresses")
        .update({ is_default: true, updated_at: new Date().toISOString() })
        .eq("id", addressId)
        .eq("user_id", user.id);

      if (error) throw error;
      setStatusMsg({ type: "success", text: "Default delivery address updated." });
      await fetchAddresses();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update default address.";
      setStatusMsg({ type: "error", text: msg });    } finally {
      setIsActionLoading(false);
    }
  };

  // Delete address
  const handleDeleteAddress = async (addressId: string) => {
    if (!user) return;
    setIsActionLoading(true);
    try {
      const target = addresses.find((a) => a.id === addressId);

      const { error } = await supabase
        .from("addresses")
        .delete()
        .eq("id", addressId)
        .eq("user_id", user.id);

      if (error) throw new Error(error.message || "Failed to delete address.");

      // If deleted address was default and other addresses exist, promote the first one to default
      if (target?.is_default) {
        const remaining = addresses.filter((a) => a.id !== addressId);
        if (remaining.length > 0) {
          await supabase
            .from("addresses")
            .update({ is_default: true })
            .eq("id", remaining[0].id)
            .eq("user_id", user.id);
        }
      }

      setDeleteConfirmId(null);
      setStatusMsg({ type: "success", text: "Address removed from your account." });
      await fetchAddresses();
    } catch (err: unknown) {
      setStatusMsg({ type: "error", text: extractErrorMessage(err) });
    } finally {
      setIsActionLoading(false);
    }
  };

  if (authLoading || (!user && isFetching)) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-neutral-400">
        Loading saved addresses...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb / Back link */}
      <div className="mb-6">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Account Dashboard</span>
        </Link>
      </div>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-8 border-b border-neutral-100 gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-neutral-400">
            Delivery Preferences
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1">
            Saved Addresses
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Manage your personal delivery destinations for fast, seamless checkout.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingAddress(null);
            setModalOpen(true);
          }}
          className="px-5 py-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-transform active:scale-95 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Address</span>
        </button>
      </div>

      {/* Status Messages */}
      {statusMsg && (
        <div
          className={`mt-6 p-4 rounded-2xl border text-xs flex items-start gap-2.5 ${
            statusMsg.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Address Grid or Empty State */}
      <div className="pt-8">
        {isFetching ? (
          <div className="py-16 text-center text-xs text-neutral-400">
            Syncing addresses from database...
          </div>
        ) : addresses.length === 0 ? (
          /* Empty State */
          <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-neutral-200 p-8 space-y-4 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto text-neutral-400">
              <MapPin className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-neutral-900">No saved addresses yet</h3>
              <p className="text-xs sm:text-sm text-neutral-500 max-w-sm mx-auto">
                Add your home, office, or studio address so you can place orders with instant 1-click checkout.
              </p>
            </div>
            <div className="pt-2">
              <button
                onClick={() => {
                  setEditingAddress(null);
                  setModalOpen(true);
                }}
                className="px-6 py-3 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Your First Address</span>
              </button>
            </div>
          </div>
        ) : (
          /* Addresses List */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`relative flex flex-col justify-between p-6 rounded-3xl bg-white border transition-all ${
                  addr.is_default
                    ? "border-neutral-900 shadow-md ring-1 ring-neutral-900/10"
                    : "border-neutral-200/80 shadow-sm hover:border-neutral-300"
                }`}
              >
                {/* Default badge or set default option */}
                <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                  {addr.is_default ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-900 text-white text-[10px] font-bold uppercase tracking-wider">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>Default Address</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSetDefault(addr.id)}
                      disabled={isActionLoading}
                      className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors"
                    >
                      Set as default
                    </button>
                  )}

                  {/* Actions: Edit & Delete */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingAddress(addr);
                        setModalOpen(true);
                      }}
                      className="p-1.5 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
                      title="Edit address"
                      aria-label="Edit address"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(addr.id)}
                      className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete address"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Address Details */}
                <div className="py-4 space-y-1.5 text-xs sm:text-sm">
                  <p className="font-bold text-neutral-950 text-base">{addr.full_name}</p>
                  <p className="text-neutral-600 leading-relaxed">{addr.address_line1}</p>
                  {addr.address_line2 && (
                    <p className="text-neutral-500">{addr.address_line2}</p>
                  )}
                  <p className="text-neutral-600 font-medium">
                    {addr.city}, {addr.state} — {addr.postal_code}
                  </p>
                  <p className="text-neutral-400 text-xs">{addr.country}</p>
                </div>

                {/* Phone tag */}
                <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Phone className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{addr.phone}</span>
                  </span>
                </div>

                {/* Inline Delete Confirmation Dialog */}
                {deleteConfirmId === addr.id && (
                  <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-3 z-10 animate-fade-in">
                    <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                      <Trash2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-neutral-900">Delete this address?</h4>
                      <p className="text-[11px] text-neutral-500">
                        This action cannot be undone.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 hover:bg-neutral-100 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleDeleteAddress(addr.id)}
                        disabled={isActionLoading}
                        className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
                      >
                        {isActionLoading ? "Deleting..." : "Confirm Delete"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit / Create Address Modal */}
      <AddressModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingAddress(null);
        }}
        onSave={handleSaveAddress}
        initialData={editingAddress}
      />
    </div>
  );
}
