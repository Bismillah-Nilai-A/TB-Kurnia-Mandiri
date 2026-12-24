"use client";

import { Button, Card, CardHeader, CardTitle, CardContent } from "@/components/ui";
import { StatusBadge } from "@/components/ui/status-badge";
import { X, QrCode, CheckCircle2 } from "lucide-react";
import type { StatusBayar } from "@/lib/types";
import type { TransaksiRow, SnapModalState } from "../layanan-transaksi";

interface ModalStrukTransaksiProps {
  snapModal: SnapModalState | null;
  setSnapModal: (val: SnapModalState | null) => void;
  onOpenSnapPopup?: () => void;
  submitting: boolean;
  setSubmitting: (val: boolean) => void;
  finalizeTransactionToDB: (params: {
    noNota: string;
    statusBayar: StatusBayar;
    jumlahDibayar: number;
    sisaTagihan: number;
    refGateway?: string;
  }) => Promise<void>;
  strukTrx: TransaksiRow | null;
  setStrukTrx: (val: TransaksiRow | null) => void;
}

export function ModalStrukTransaksi({
  snapModal,
  setSnapModal,
  onOpenSnapPopup,
  submitting,
  setSubmitting,
  finalizeTransactionToDB,
  strukTrx,
  setStrukTrx,
}: ModalStrukTransaksiProps) {
  return (
    <>
      {/* MODAL PEMBAYARAN MIDTRANS SNAP (QRIS / VIRTUAL ACCOUNT) */}
      {snapModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-midtrans-snap-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <h3
                  id="modal-midtrans-snap-title"
                  className="font-bold text-[#1E293B]"
                >
                  Pembayaran Non-Tunai Midtrans (
                  {snapModal.metode.toUpperCase()})
                </h3>
                <p className="text-xs text-[#64748B]">
                  Order ID: {snapModal.orderId}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog pembayaran"
                onClick={() => setSnapModal(null)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-4 text-center flex flex-col items-center gap-2">
              <QrCode className="w-12 h-12 text-[#2563EB]" />
              <p className="text-xs text-[#475569]">Total Pembayaran</p>
              <p className="text-2xl font-bold text-[#1E293B]">
                Rp {snapModal.total.toLocaleString("id-ID")}
              </p>
              <span className="text-xs font-mono bg-white px-2.5 py-1 rounded border border-[#BFDBFE] text-[#1D4ED8] break-all">
                Order ID: {snapModal.orderId}
              </span>
              <p className="text-xs text-[#64748B] mt-1">
                Menunggu penyelesaian pembayaran melalui Virtual Account atau QRIS.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              {onOpenSnapPopup && (
                <Button
                  type="button"
                  disabled={submitting}
                  onClick={onOpenSnapPopup}
                  className="w-full"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Buka Popup Pembayaran Midtrans (VA / QRIS)</span>
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                className="w-full border-emerald-600 text-emerald-700 hover:bg-emerald-50"
                disabled={submitting}
                onClick={async () => {
                  setSubmitting(true);
                  try {
                    await finalizeTransactionToDB({
                      noNota: snapModal.orderId,
                      statusBayar: "lunas",
                      jumlahDibayar: snapModal.total,
                      sisaTagihan: 0,
                      refGateway: snapModal.token,
                    });
                    setSnapModal(null);
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Konfirmasi Pembayaran Berhasil &amp; Cetak Struk</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-HALAMAN STRUK THERMAL 58MM (TRX-10 - @media print) */}
      {strukTrx && (() => {
        const formatTanggalStruk = (iso: string) => {
          const d = new Date(iso);
          if (Number.isNaN(d.getTime())) return iso;
          const pad = (n: number) => String(n).padStart(2, "0");
          return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
        };
        const rupiah = (nilai: number | string | null | undefined) =>
          `Rp ${Number(nilai || 0).toLocaleString("id-ID")}`;
        // 32 karakter = lebar cetak kertas 58 mm; garis pemisah dibuat pas selebar isi struk.
        const dividerDouble = "=".repeat(32);
        const dividerSingle = "-".repeat(32);
        const infoNota: Array<[string, string]> = [
          ["No. Nota", strukTrx.no_nota],
          ["Tanggal", formatTanggalStruk(strukTrx.tanggal)],
          ["Kasir", strukTrx.pengguna?.nama ?? ""],
          ["Pelanggan", strukTrx.pelanggan?.nama ?? ""],
          ["Pembayaran", String(strukTrx.jenis_pembayaran || "").toUpperCase()],
        ];
        const ringkasan: Array<[string, string, boolean]> = [
          ["TOTAL BELANJA", rupiah(strukTrx.total), true],
          ["DIBAYAR", rupiah(strukTrx.jumlah_dibayar), false],
          ["SISA TAGIHAN", rupiah(strukTrx.sisa_tagihan), false],
          ["STATUS BAYAR", String(strukTrx.status_bayar || "").toUpperCase(), true],
        ];
        return (
          <Card className="w-full print:border-none print:shadow-none">
            <style>{"@media print { @page { size: 58mm auto; margin: 0; } }"}</style>
            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-[#E2E8F0] print:hidden">
              <CardTitle>
                Pratinjau Struk Pembelian ({strukTrx.no_nota})
              </CardTitle>
              <StatusBadge status={strukTrx.status_bayar} />
            </CardHeader>
            <CardContent className="p-6 print:p-0">
              <div className="mx-auto w-fit max-w-full overflow-x-auto rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-5 py-6 print:w-full print:overflow-visible print:rounded-none print:border-none print:bg-white print:px-0 print:py-2">
                <div className="mx-auto w-[32ch] font-mono text-[13px] leading-relaxed text-[#1E293B] print:text-[2.4mm] print:leading-snug print:text-black">
                  <div className="overflow-hidden whitespace-nowrap">{dividerDouble}</div>
                  <div className="text-center font-bold">CV KURNIA MANDIRI</div>
                  <div className="text-center">TOKO BAHAN &amp; MATERIAL BANGUNAN</div>
                  <div className="overflow-hidden whitespace-nowrap">{dividerDouble}</div>

                  {infoNota.map(([label, nilai]) => (
                    <div key={label} className="grid grid-cols-[11ch_2ch_minmax(0,1fr)]">
                      <span>{label}</span>
                      <span>:</span>
                      <span className="break-words">{nilai}</span>
                    </div>
                  ))}

                  <div className="overflow-hidden whitespace-nowrap">{dividerSingle}</div>
                  {(strukTrx.detail_transaksi || []).map((d) => {
                    const hargaAsli = d.harga_asli ?? d.harga_awal;
                    const adaNego =
                      d.harga_nego && hargaAsli && Number(d.harga_nego) !== Number(hargaAsli);
                    return (
                      <div key={d.id} className="py-0.5">
                        <div className="font-semibold break-words">
                          {d.barang?.nama || d.satuan_barang?.barang?.nama}
                        </div>
                        <div className="flex justify-between gap-2 pl-[2ch]">
                          <span className="min-w-0 break-words">
                            {d.jumlah} {d.satuan_barang?.nama_satuan || d.barang?.satuan} x{" "}
                            {rupiah(d.harga_satuan)}
                          </span>
                          <span className="shrink-0 text-right">{rupiah(d.subtotal)}</span>
                        </div>
                        {adaNego && (
                          <div className="pl-[2ch] text-[#64748B] print:text-black">
                            (Nego dari {rupiah(hargaAsli)})
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div className="overflow-hidden whitespace-nowrap">{dividerSingle}</div>

                  {ringkasan.map(([label, nilai, tebal]) => (
                    <div
                      key={label}
                      className={`grid grid-cols-[14ch_2ch_minmax(0,1fr)] ${tebal ? "font-bold" : ""}`}
                    >
                      <span>{label}</span>
                      <span>:</span>
                      <span className="text-right break-words">{nilai}</span>
                    </div>
                  ))}
                  <div className="overflow-hidden whitespace-nowrap">{dividerDouble}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })()}
    </>
  );
}
