"use client";

import { useEffect, useRef, useState } from "react";
import { Bluetooth, Cable, Printer, X } from "lucide-react";
import { Button } from "@/components/ui";
import type { TransaksiRow } from "../layanan-transaksi";
import {
  cetakLewatBluetooth,
  cetakLewatUsb,
  dibatalkanPengguna,
  dukungBluetooth,
  dukungUsb,
} from "../cetak-thermal";

type Jalur = "bluetooth" | "usb";

interface TombolCetakThermalProps {
  trx: TransaksiRow;
}

export function TombolCetakThermal({ trx }: TombolCetakThermalProps) {
  const [proses, setProses] = useState<Jalur | null>(null);
  const [dialogTerbuka, setDialogTerbuka] = useState(false);
  const [pesanDialog, setPesanDialog] = useState("");
  const [pesanBerhasil, setPesanBerhasil] = useState("");
  const tombolPertamaRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!dialogTerbuka) return;
    tombolPertamaRef.current?.focus();
    const tutupDenganEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDialogTerbuka(false);
    };
    window.addEventListener("keydown", tutupDenganEsc);
    return () => window.removeEventListener("keydown", tutupDenganEsc);
  }, [dialogTerbuka]);

  useEffect(() => {
    setPesanBerhasil("");
  }, [trx.id]);

  const bukaPilihanLain = (pesan: string) => {
    setPesanDialog(pesan);
    setDialogTerbuka(true);
  };

  const cetak = async (jalur: Jalur) => {
    setProses(jalur);
    setPesanBerhasil("");
    try {
      const nama =
        jalur === "bluetooth" ? await cetakLewatBluetooth(trx) : await cetakLewatUsb(trx);
      setDialogTerbuka(false);
      setPesanBerhasil(`Struk ${trx.no_nota} terkirim ke ${nama}.`);
    } catch (err) {
      if (dibatalkanPengguna(err)) {
        bukaPilihanLain(
          jalur === "bluetooth"
            ? "Pencarian Bluetooth ditutup. Pilih printer kabel jika printer tersambung lewat USB."
            : "Pencarian printer kabel ditutup. Pilih cara cetak lain."
        );
      } else {
        bukaPilihanLain(err instanceof Error ? err.message : "Struk gagal dikirim ke printer.");
      }
    } finally {
      setProses(null);
    }
  };

  const klikCetak = () => {
    setPesanDialog("");
    setDialogTerbuka(true);
  };

  const cetakLewatBrowser = () => {
    setDialogTerbuka(false);
    // Tunggu dialog tertutup agar tidak ikut tercetak.
    setTimeout(() => window.print(), 50);
  };

  return (
    <>
      <Button onClick={klikCetak} disabled={proses !== null}>
        <Printer className="w-4 h-4" />
        <span>
          {proses === "bluetooth" ? "Menyambungkan Printer..." : "Cetak Ulang Struk (Thermal)"}
        </span>
      </Button>

      {pesanBerhasil && (
        <p role="status" className="basis-full text-xs text-emerald-700 sm:basis-auto">
          {pesanBerhasil}
        </p>
      )}

      {dialogTerbuka && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="judul-pilih-printer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDialogTerbuka(false);
          }}
        >
          <div className="bg-white rounded-xl border border-[#E2E8F0] max-w-md w-full p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div>
                <h3 id="judul-pilih-printer" className="font-bold text-[#1E293B]">
                  Pilih Printer Struk
                </h3>
                <p className="text-xs text-[#64748B]">No. Nota: {trx.no_nota}</p>
              </div>
              <button
                type="button"
                aria-label="Tutup pilihan printer"
                onClick={() => setDialogTerbuka(false)}
                className="h-9 w-9 shrink-0 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {pesanDialog && (
              <p className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-3 py-2 text-xs text-[#92400E]">
                {pesanDialog}
              </p>
            )}

            <div className="flex flex-col gap-2">
              <Button
                ref={tombolPertamaRef}
                type="button"
                variant="outline"
                className="w-full justify-start font-medium"
                disabled={proses !== null || !dukungBluetooth()}
                onClick={() => void cetak("bluetooth")}
              >
                <Bluetooth className="w-4 h-4 text-[#475569]" />
                <span>
                  {proses === "bluetooth"
                    ? "Menyambungkan Bluetooth..."
                    : "Cetak via Printer Bluetooth"}
                </span>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-start font-medium"
                disabled={proses !== null || !dukungUsb()}
                onClick={() => void cetak("usb")}
              >
                <Cable className="w-4 h-4 text-[#475569]" />
                <span>
                  {proses === "usb"
                    ? "Menyambungkan USB..."
                    : "Cetak via Printer Kabel (USB)"}
                </span>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-start font-medium"
                disabled={proses !== null}
                onClick={cetakLewatBrowser}
              >
                <Printer className="w-4 h-4 text-[#475569]" />
                <span>Cetak lewat Menu Print / Simpan PDF</span>
              </Button>
            </div>

            {(!dukungUsb() || !dukungBluetooth()) && (
              <p className="text-xs text-[#64748B]">
                Cetak langsung lewat Bluetooth dan kabel USB hanya tersedia di browser Chrome atau
                Edge.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
