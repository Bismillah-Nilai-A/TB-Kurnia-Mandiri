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
        const dividerDouble = "==========================================";
        const dividerSingle = "------------------------------------------";
        return (
          <Card className="w-full print:border-none print:shadow-none">
            <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-[#E2E8F0] print:hidden">
              <CardTitle>
                Pratinjau Struk Pembelian ({strukTrx.no_nota})
              </CardTitle>
              <StatusBadge status={strukTrx.status_bayar} />
            </CardHeader>
            <CardContent className="p-6 print:p-0">
              <div className="mx-auto w-full max-w-[460px] rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-5 font-mono text-xs leading-relaxed text-[#1E293B] overflow-x-auto print:max-w-none print:w-[58mm] print:border-none print:bg-white print:p-2">
                <div className="flex flex-col gap-0.5 whitespace-pre-wrap break-words">
                  <div>{dividerDouble}</div>
                  <div className="text-center font-bold">CV KURNIA MANDIRI</div>
                  <div className="text-center">TOKO BAHAN &amp; MATERIAL BANGUNAN</div>
                  <div>{dividerDouble}</div>
                  <div>
                    No. Nota   : {strukTrx.no_nota}
                  </div>
                  <div>
                    Tanggal    : {formatTanggalStruk(strukTrx.tanggal)}
                  </div>
                  <div>
                    Kasir      : {strukTrx.pengguna?.nama || "Cynthia Bella"}
                  </div>
                  <div>
                    Pelanggan  : {strukTrx.pelanggan?.nama || "Pelanggan Umum (Tunai Toko)"}
                  </div>
                  <div>
                    Pembayaran : {String(strukTrx.jenis_pembayaran || "").toUpperCase()}
                  </div>
                  <div>{dividerSingle}</div>
                  {(strukTrx.detail_transaksi || []).map((d) => (
                    <div key={d.id} className="flex flex-col">
                      <div>{d.barang?.nama || "Item Barang"}</div>
                      <div>
                        {"  "}
                        {d.jumlah} {d.barang?.satuan || "pcs"} x Rp{" "}
                        {Number(d.harga_satuan).toLocaleString("id-ID")} = Rp{" "}
                        {Number(d.subtotal).toLocaleString("id-ID")}
                      </div>
                      {d.harga_nego &&
                        d.harga_asli &&
                        Number(d.harga_nego) !== Number(d.harga_asli) && (
                          <div className="text-[#64748B]">
                            {"  "}(Harga Nego dari Rp{" "}
                            {Number(d.harga_asli).toLocaleString("id-ID")})
                          </div>
                        )}
                    </div>
                  ))}
                  <div>{dividerSingle}</div>
                  <div className="font-bold">
                    TOTAL BELANJA : Rp {Number(strukTrx.total).toLocaleString("id-ID")}
                  </div>
                  <div>
                    DIBAYAR       : Rp {Number(strukTrx.jumlah_dibayar).toLocaleString("id-ID")}
                  </div>
                  <div>
                    SISA TAGIHAN  : Rp {Number(strukTrx.sisa_tagihan || 0).toLocaleString("id-ID")}
                  </div>
                  <div className="font-bold">
                    STATUS BAYAR  : {String(strukTrx.status_bayar || "").toUpperCase()}
                  </div>
                  <div>{dividerDouble}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })()}
    </>
  );
}
