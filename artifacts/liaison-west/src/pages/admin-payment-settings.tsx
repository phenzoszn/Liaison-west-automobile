import { AdminLayout } from "@/components/admin-layout";
import {
  useGetPaymentSettings, useUpdatePaymentSettings, getGetPaymentSettingsQueryKey
} from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  CreditCard, Landmark, Bitcoin, Percent,
  CheckCircle2, XCircle, Settings2, DollarSign, Calendar, Save, Wallet, Send
} from "lucide-react";

const ALL_PAYMENT_METHODS = [
  { id: "visa", label: "Visa", group: "card", description: "Credit & debit cards" },
  { id: "mastercard", label: "Mastercard", group: "card", description: "Credit & debit cards" },
  { id: "amex", label: "American Express", group: "card", description: "Credit & charge cards" },
  { id: "discover", label: "Discover", group: "card", description: "Credit cards" },
  { id: "wire", label: "Bank Wire Transfer", group: "bank", description: "ACH & domestic wires" },
  { id: "paypal", label: "PayPal", group: "digital", description: "Digital wallet" },
  { id: "cashapp", label: "Cash App", group: "digital", description: "Peer-to-peer payment" },
  { id: "zelle", label: "Zelle", group: "digital", description: "Bank-to-bank transfers" },
  { id: "chime", label: "Chime", group: "digital", description: "Online bank transfer" },
  { id: "venmo", label: "Venmo", group: "digital", description: "Digital wallet" },
  { id: "bitcoin", label: "Bitcoin (BTC)", group: "crypto", description: "Cryptocurrency" },
  { id: "ethereum", label: "Ethereum (ETH)", group: "crypto", description: "Cryptocurrency" },
  { id: "usdc", label: "USD Coin (USDC)", group: "crypto", description: "Stablecoin" },
  { id: "usdt", label: "Tether (USDT)", group: "crypto", description: "Stablecoin" },
];

const GROUP_META: Record<string, { label: string; icon: typeof CreditCard; color: string }> = {
  card: { label: "Credit & Debit Cards", icon: CreditCard, color: "text-blue-400" },
  bank: { label: "Bank Transfer", icon: Landmark, color: "text-emerald-400" },
  digital: { label: "Digital Wallets", icon: Wallet, color: "text-purple-400" },
  crypto: { label: "Cryptocurrency", icon: Bitcoin, color: "text-amber-400" },
};

const settingsSchema = z.object({
  defaultInterestRate: z.coerce.number().min(0).max(100),
  minDownPaymentPercent: z.coerce.number().min(0).max(100),
  maxLoanTermMonths: z.coerce.number().min(12).max(120),
  processingFeePercent: z.coerce.number().min(0).max(100),
  installmentEnabled: z.boolean(),
  fullPaymentEnabled: z.boolean(),
  btcAddress: z.string().optional(),
  ethAddress: z.string().optional(),
  usdcAddress: z.string().optional(),
  usdtAddress: z.string().optional(),
  paypalEmail: z.string().optional(),
  cashappHandle: z.string().optional(),
  zelleInfo: z.string().optional(),
  chimeHandle: z.string().optional(),
  venmoHandle: z.string().optional(),
  wireBankName: z.string().optional(),
  wireRoutingNumber: z.string().optional(),
  wireAccountNumber: z.string().optional(),
  wireSwiftCode: z.string().optional(),
  wireAccountName: z.string().optional(),
});

function SectionHeader({ icon: Icon, color, title, subtitle }: { icon: typeof CreditCard; color: string; title: string; subtitle: string }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="w-8 h-8 bg-white/8 rounded-lg flex items-center justify-center">
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div>
        <h2 className="text-white font-bold">{title}</h2>
        <p className="text-white/30 text-xs">{subtitle}</p>
      </div>
    </div>
  );
}

function FieldRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-white/50 text-xs tracking-wider uppercase font-semibold mb-2 block">{label}</Label>
      {children}
      {hint && <p className="text-white/25 text-xs mt-1">{hint}</p>}
    </div>
  );
}

export default function AdminPaymentSettings() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useGetPaymentSettings();
  const [enabledMethods, setEnabledMethods] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const updateMutation = useUpdatePaymentSettings({
    mutation: {
      onSuccess: () => {
        toast.success("Payment settings saved successfully");
        queryClient.invalidateQueries({ queryKey: getGetPaymentSettingsQueryKey() });
        setSaving(false);
      },
      onError: (err: any) => {
        toast.error(err.response?.data?.error || "Failed to save settings");
        setSaving(false);
      },
    },
  });

  const form = useForm<z.infer<typeof settingsSchema>>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      defaultInterestRate: 6.9,
      minDownPaymentPercent: 10,
      maxLoanTermMonths: 84,
      processingFeePercent: 1.5,
      installmentEnabled: true,
      fullPaymentEnabled: true,
      btcAddress: "", ethAddress: "", usdcAddress: "", usdtAddress: "",
      paypalEmail: "", cashappHandle: "", zelleInfo: "", chimeHandle: "", venmoHandle: "",
      wireBankName: "", wireRoutingNumber: "", wireAccountNumber: "", wireSwiftCode: "", wireAccountName: "",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        defaultInterestRate: settings.defaultInterestRate,
        minDownPaymentPercent: settings.minDownPaymentPercent,
        maxLoanTermMonths: settings.maxLoanTermMonths,
        processingFeePercent: settings.processingFeePercent,
        installmentEnabled: settings.installmentEnabled,
        fullPaymentEnabled: settings.fullPaymentEnabled,
        btcAddress: settings.btcAddress ?? "",
        ethAddress: settings.ethAddress ?? "",
        usdcAddress: settings.usdcAddress ?? "",
        usdtAddress: settings.usdtAddress ?? "",
        paypalEmail: settings.paypalEmail ?? "",
        cashappHandle: settings.cashappHandle ?? "",
        zelleInfo: settings.zelleInfo ?? "",
        chimeHandle: settings.chimeHandle ?? "",
        venmoHandle: settings.venmoHandle ?? "",
        wireBankName: settings.wireBankName ?? "",
        wireRoutingNumber: settings.wireRoutingNumber ?? "",
        wireAccountNumber: settings.wireAccountNumber ?? "",
        wireSwiftCode: settings.wireSwiftCode ?? "",
        wireAccountName: settings.wireAccountName ?? "",
      });
      setEnabledMethods(settings.acceptedPaymentMethods ?? []);
    }
  }, [settings]);

  const toggleMethod = (id: string) => {
    setEnabledMethods((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const onSubmit = (values: z.infer<typeof settingsSchema>) => {
    setSaving(true);
    updateMutation.mutate({
      data: {
        ...values,
        acceptedPaymentMethods: enabledMethods,
      },
    });
  };

  if (isLoading) {
    return (
      <AdminLayout title="Payment Settings">
        <div className="space-y-4 max-w-4xl">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full bg-white/5 rounded-2xl" />
          ))}
        </div>
      </AdminLayout>
    );
  }

  const groups = ["card", "bank", "digital", "crypto"];

  return (
    <AdminLayout title="Payment Settings">
      <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-4xl space-y-6">

        {/* ── FINANCING RULES ── */}
        <div className="bg-white/[0.025] border border-white/8 rounded-2xl p-6">
          <SectionHeader icon={Settings2} color="text-white/60" title="Financing Rules" subtitle="Global rates applied to all loan applications and the checkout calculator" />
          <div className="grid grid-cols-2 gap-5">
            <FieldRow label="Default Interest Rate (APR %)" hint="Applied when no credit score is provided">
              <div className="relative">
                <Input type="number" step="0.1" min="0" max="100" className="h-11 bg-white/5 border-white/10 text-white pr-10 rounded-xl" {...form.register("defaultInterestRate")} />
                <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
              </div>
            </FieldRow>
            <FieldRow label="Min Down Payment (%)" hint="Minimum percentage of vehicle price required upfront">
              <div className="relative">
                <Input type="number" step="1" min="0" max="100" className="h-11 bg-white/5 border-white/10 text-white pr-10 rounded-xl" {...form.register("minDownPaymentPercent")} />
                <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
              </div>
            </FieldRow>
            <FieldRow label="Max Loan Term (Months)" hint="Maximum allowed repayment duration">
              <div className="relative">
                <Input type="number" step="12" min="12" max="120" className="h-11 bg-white/5 border-white/10 text-white pr-10 rounded-xl" {...form.register("maxLoanTermMonths")} />
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
              </div>
            </FieldRow>
            <FieldRow label="Processing Fee (%)" hint="Platform transaction fee added to each purchase">
              <div className="relative">
                <Input type="number" step="0.1" min="0" max="100" className="h-11 bg-white/5 border-white/10 text-white pr-10 rounded-xl" {...form.register("processingFeePercent")} />
                <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
              </div>
            </FieldRow>
          </div>
        </div>

        {/* ── CHECKOUT MODES ── */}
        <div className="bg-white/[0.025] border border-white/8 rounded-2xl p-6">
          <SectionHeader icon={DollarSign} color="text-white/60" title="Checkout Payment Modes" subtitle="Control which payment modes are available to buyers at checkout" />
          <div className="space-y-3">
            {[
              { field: "fullPaymentEnabled" as const, title: "Pay in Full", desc: "Customers can pay the complete vehicle price in one transaction." },
              { field: "installmentEnabled" as const, title: "Financing / Installments", desc: "Customers can apply for financing and pay via monthly installments. Requires credit check." },
            ].map(({ field, title, desc }) => (
              <div key={field} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/8 rounded-xl">
                <div>
                  <p className="text-white font-medium text-sm">{title}</p>
                  <p className="text-white/35 text-xs mt-0.5">{desc}</p>
                </div>
                <Switch checked={form.watch(field)} onCheckedChange={(v) => form.setValue(field, v)} />
              </div>
            ))}
          </div>
        </div>

        {/* ── PAYMENT METHODS ── */}
        <div className="bg-white/[0.025] border border-white/8 rounded-2xl p-6">
          <SectionHeader icon={CreditCard} color="text-white/60" title="Accepted Payment Methods" subtitle="Toggle which methods appear in the checkout flow" />
          <div className="flex items-center gap-2 mb-6">
            <span className="text-white/40 text-sm">{enabledMethods.length} of {ALL_PAYMENT_METHODS.length} methods enabled</span>
            <div className="flex gap-2 ml-auto">
              <button type="button" onClick={() => setEnabledMethods(ALL_PAYMENT_METHODS.map((m) => m.id))} className="text-xs text-white/50 hover:text-white/80 underline underline-offset-2 transition-colors">Enable all</button>
              <span className="text-white/20">·</span>
              <button type="button" onClick={() => setEnabledMethods([])} className="text-xs text-white/50 hover:text-white/80 underline underline-offset-2 transition-colors">Disable all</button>
            </div>
          </div>
          <div className="space-y-6">
            {groups.map((group) => {
              const meta = GROUP_META[group];
              const Icon = meta.icon;
              const methods = ALL_PAYMENT_METHODS.filter((m) => m.group === group);
              return (
                <div key={group}>
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className={`w-4 h-4 ${meta.color}`} />
                    <span className="text-white/60 text-xs font-semibold uppercase tracking-wider">{meta.label}</span>
                    <div className="flex-1 h-px bg-white/6 ml-2" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {methods.map((method) => {
                      const enabled = enabledMethods.includes(method.id);
                      return (
                        <button key={method.id} type="button" onClick={() => toggleMethod(method.id)}
                          className={`flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${enabled ? "bg-white/5 border-white/20" : "bg-white/[0.015] border-white/6 opacity-60 hover:opacity-80"}`}>
                          <div>
                            <p className={`font-medium text-sm ${enabled ? "text-white" : "text-white/40"}`}>{method.label}</p>
                            <p className="text-white/25 text-xs">{method.description}</p>
                          </div>
                          {enabled ? <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" /> : <XCircle className="w-5 h-5 text-white/20 flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── CRYPTO ADDRESSES ── */}
        <div className="bg-white/[0.025] border border-white/8 rounded-2xl p-6">
          <SectionHeader icon={Bitcoin} color="text-amber-400" title="Crypto Wallet Addresses" subtitle="Wallet addresses shown to customers who choose crypto at checkout" />
          <div className="grid grid-cols-1 gap-4">
            <FieldRow label="Bitcoin (BTC) Address">
              <Input placeholder="bc1q..." className="h-11 bg-white/5 border-white/10 text-white font-mono text-sm rounded-xl placeholder:text-white/20" {...form.register("btcAddress")} />
            </FieldRow>
            <FieldRow label="Ethereum (ETH) Address">
              <Input placeholder="0x..." className="h-11 bg-white/5 border-white/10 text-white font-mono text-sm rounded-xl placeholder:text-white/20" {...form.register("ethAddress")} />
            </FieldRow>
            <FieldRow label="USD Coin (USDC) Address">
              <Input placeholder="0x..." className="h-11 bg-white/5 border-white/10 text-white font-mono text-sm rounded-xl placeholder:text-white/20" {...form.register("usdcAddress")} />
            </FieldRow>
            <FieldRow label="Tether (USDT) Address">
              <Input placeholder="0x..." className="h-11 bg-white/5 border-white/10 text-white font-mono text-sm rounded-xl placeholder:text-white/20" {...form.register("usdtAddress")} />
            </FieldRow>
          </div>
        </div>

        {/* ── DIGITAL WALLETS ── */}
        <div className="bg-white/[0.025] border border-white/8 rounded-2xl p-6">
          <SectionHeader icon={Wallet} color="text-purple-400" title="Digital Wallet Details" subtitle="Payment handles and emails shown to customers at checkout" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldRow label="PayPal Email" hint="Customers will send Friends & Family payments here">
              <Input placeholder="payments@liaisonwest.com" className="h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder:text-white/20" {...form.register("paypalEmail")} />
            </FieldRow>
            <FieldRow label="Cash App Handle" hint="Include the $ prefix (e.g. $LiaisonWest)">
              <Input placeholder="$LiaisonWestAuto" className="h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder:text-white/20" {...form.register("cashappHandle")} />
            </FieldRow>
            <FieldRow label="Zelle Email or Phone" hint="Email or phone number registered with Zelle">
              <Input placeholder="zelle@liaisonwest.com" className="h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder:text-white/20" {...form.register("zelleInfo")} />
            </FieldRow>
            <FieldRow label="Chime Handle or Email">
              <Input placeholder="chime@liaisonwest.com" className="h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder:text-white/20" {...form.register("chimeHandle")} />
            </FieldRow>
            <FieldRow label="Venmo Handle" hint="Include the @ prefix (e.g. @LiaisonWest)">
              <Input placeholder="@LiaisonWest" className="h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder:text-white/20" {...form.register("venmoHandle")} />
            </FieldRow>
          </div>
        </div>

        {/* ── WIRE TRANSFER ── */}
        <div className="bg-white/[0.025] border border-white/8 rounded-2xl p-6">
          <SectionHeader icon={Send} color="text-emerald-400" title="Wire Transfer Details" subtitle="Banking information shown to customers who choose bank wire at checkout" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldRow label="Account Name / Beneficiary">
              <Input placeholder="Liaison West Automobiles LLC" className="h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder:text-white/20" {...form.register("wireAccountName")} />
            </FieldRow>
            <FieldRow label="Bank Name">
              <Input placeholder="Chase Bank" className="h-11 bg-white/5 border-white/10 text-white rounded-xl placeholder:text-white/20" {...form.register("wireBankName")} />
            </FieldRow>
            <FieldRow label="Routing Number (ABA)">
              <Input placeholder="021000021" className="h-11 bg-white/5 border-white/10 text-white font-mono rounded-xl placeholder:text-white/20" {...form.register("wireRoutingNumber")} />
            </FieldRow>
            <FieldRow label="Account Number">
              <Input placeholder="000123456789" className="h-11 bg-white/5 border-white/10 text-white font-mono rounded-xl placeholder:text-white/20" {...form.register("wireAccountNumber")} />
            </FieldRow>
            <FieldRow label="SWIFT / BIC Code" hint="Required for international wires">
              <Input placeholder="CHASUS33" className="h-11 bg-white/5 border-white/10 text-white font-mono rounded-xl placeholder:text-white/20" {...form.register("wireSwiftCode")} />
            </FieldRow>
          </div>
        </div>

        {/* ── SAVE ── */}
        <div className="flex items-center justify-between py-4 border-t border-white/8">
          <p className="text-white/30 text-sm">Changes take effect immediately across all checkout flows.</p>
          <Button type="submit" disabled={saving} className="bg-white text-black font-bold hover:bg-white/90 rounded-xl px-6 h-11 flex items-center gap-2">
            {saving ? (
              <><div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />Saving...</>
            ) : (
              <><Save className="w-4 h-4" />Save Settings</>
            )}
          </Button>
        </div>
      </form>
    </AdminLayout>
  );
}
