import type { TransaksiRow } from "./layanan-transaksi";

// Kertas 58 mm dengan font A ESC/POS muat 32 karakter per baris.
const LEBAR = 32;

const ESC = 0x1b;
const GS = 0x1d;
const LF = 0x0a;

// UUID layanan yang umum dipakai printer thermal Bluetooth murah (Xprinter, EPPOS, Panda, dll.).
const LAYANAN_BLUETOOTH = [
  "000018f0-0000-1000-8000-00805f9b34fb",
  "e7810a71-73ae-499d-8c15-faa9aef0c3f2",
  "49535343-fe7d-4ae5-8fa9-9fafd205e455",
  "0000ff00-0000-1000-8000-00805f9b34fb",
  "0000ffe0-0000-1000-8000-00805f9b34fb",
];

// Tipe minimal Web Bluetooth dan WebUSB karena keduanya belum ada di lib DOM TypeScript.
interface BtCharacteristic {
  properties: { write: boolean; writeWithoutResponse: boolean };
  writeValueWithResponse?: (data: Uint8Array) => Promise<void>;
  writeValueWithoutResponse?: (data: Uint8Array) => Promise<void>;
  writeValue: (data: Uint8Array) => Promise<void>;
}
interface BtService {
  getCharacteristics: () => Promise<BtCharacteristic[]>;
}
interface BtServer {
  connected: boolean;
  getPrimaryServices: () => Promise<BtService[]>;
  disconnect: () => void;
}
interface BtDevice {
  name?: string;
  gatt?: { connect: () => Promise<BtServer> };
}
interface BluetoothApi {
  requestDevice: (opsi: {
    acceptAllDevices: boolean;
    optionalServices: string[];
  }) => Promise<BtDevice>;
}

interface UsbEndpoint {
  endpointNumber: number;
  direction: "in" | "out";
  type: "bulk" | "interrupt" | "isochronous";
}
interface UsbAlternate {
  interfaceClass: number;
  endpoints: UsbEndpoint[];
}
interface UsbInterface {
  interfaceNumber: number;
  alternate: UsbAlternate | null;
  alternates: UsbAlternate[];
}
interface UsbConfiguration {
  configurationValue: number;
  interfaces: UsbInterface[];
}
interface UsbDevice {
  productName?: string;
  opened: boolean;
  configuration: UsbConfiguration | null;
  configurations: UsbConfiguration[];
  open: () => Promise<void>;
  close: () => Promise<void>;
  selectConfiguration: (value: number) => Promise<void>;
  claimInterface: (nomor: number) => Promise<void>;
  releaseInterface: (nomor: number) => Promise<void>;
  transferOut: (endpoint: number, data: Uint8Array) => Promise<{ status: string }>;
}
interface UsbApi {
  requestDevice: (opsi: { filters: Array<Record<string, number>> }) => Promise<UsbDevice>;
}

function navigatorPerangkat() {
  if (typeof navigator === "undefined") return {};
  return navigator as unknown as { bluetooth?: BluetoothApi; usb?: UsbApi };
}

export function dukungBluetooth() {
  return Boolean(navigatorPerangkat().bluetooth);
}

export function dukungUsb() {
  return Boolean(navigatorPerangkat().usb);
}

// Chooser yang ditutup pengguna memunculkan NotFoundError; error lain tetap dianggap gagal.
export function dibatalkanPengguna(err: unknown) {
  if (!(err instanceof Error)) return false;
  return err.name === "NotFoundError" && /cancel|no device selected/i.test(err.message);
}

export class ErrorPrinterUsbDipakaiDriver extends Error {
  constructor() {
    super(
      "Printer kabel ini sudah diatur lewat driver Windows. Gunakan pilihan \"Cetak lewat Menu Print / Simpan PDF\" lalu pilih printer tersebut."
    );
    this.name = "ErrorPrinterUsbDipakaiDriver";
  }
}

function keAscii(teks: string) {
  return teks
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7e]/g, "?");
}

function rupiah(nilai: number | string | null | undefined) {
  return `Rp ${Number(nilai || 0).toLocaleString("id-ID")}`;
}

function formatTanggal(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function pecahBaris(teks: string, lebar = LEBAR) {
  const hasil: string[] = [];
  let sisa = keAscii(teks);
  while (sisa.length > lebar) {
    const potong = sisa.lastIndexOf(" ", lebar);
    const titik = potong > 0 ? potong : lebar;
    hasil.push(sisa.slice(0, titik));
    sisa = sisa.slice(titik).trimStart();
  }
  hasil.push(sisa);
  return hasil;
}

// Kiri-kanan dalam satu baris; jika tidak muat, nilai kanan turun ke baris berikutnya rata kanan.
function kiriKanan(kiri: string, kanan: string) {
  const l = keAscii(kiri);
  const r = keAscii(kanan);
  if (l.length + r.length + 1 <= LEBAR) {
    return [l + " ".repeat(LEBAR - l.length - r.length) + r];
  }
  return [...pecahBaris(l), r.padStart(LEBAR)];
}

// Format "Label : nilai" seperti pratinjau; nilai panjang turun ke baris berikut sejajar setelah titik dua.
function labelNilai(
  label: string,
  nilai: string | null | undefined,
  lebarLabel: number,
  rataKanan = false
) {
  const awalan = keAscii(label).padEnd(lebarLabel) + ": ";
  const sisaLebar = LEBAR - awalan.length;
  const isi = keAscii(String(nilai ?? ""));
  if (rataKanan && isi.length <= sisaLebar) {
    return [awalan + isi.padStart(sisaLebar)];
  }
  const potongan = pecahBaris(isi, sisaLebar);
  return potongan.map((p, i) => (i === 0 ? awalan : " ".repeat(awalan.length)) + p);
}

class PenulisEscPos {
  private bytes: number[] = [ESC, 0x40];

  perintah(...kode: number[]) {
    this.bytes.push(...kode);
    return this;
  }

  tengah() {
    return this.perintah(ESC, 0x61, 0x01);
  }

  kiri() {
    return this.perintah(ESC, 0x61, 0x00);
  }

  tebal(aktif: boolean) {
    return this.perintah(ESC, 0x45, aktif ? 0x01 : 0x00);
  }

  baris(teks = "") {
    for (const ch of keAscii(teks)) this.bytes.push(ch.charCodeAt(0));
    this.bytes.push(LF);
    return this;
  }

  semua(daftar: string[]) {
    daftar.forEach((b) => this.baris(b));
    return this;
  }

  potongKertas() {
    return this.perintah(LF, LF, LF, GS, 0x56, 0x42, 0x00);
  }

  hasil() {
    return new Uint8Array(this.bytes);
  }
}

export function susunStrukEscPos(trx: TransaksiRow) {
  const garisGanda = "=".repeat(LEBAR);
  const garisTunggal = "-".repeat(LEBAR);
  const w = new PenulisEscPos();

  w.baris(garisGanda);
  w.tengah().tebal(true).baris("CV KURNIA MANDIRI").tebal(false);
  w.baris("TOKO BAHAN & MATERIAL BANGUNAN");
  w.kiri().baris(garisGanda);
  w.semua(labelNilai("No. Nota", trx.no_nota, 11));
  w.semua(labelNilai("Tanggal", formatTanggal(trx.tanggal), 11));
  w.semua(labelNilai("Kasir", trx.pengguna?.nama, 11));
  w.semua(labelNilai("Pelanggan", trx.pelanggan?.nama, 11));
  w.semua(labelNilai("Pembayaran", String(trx.jenis_pembayaran || "").toUpperCase(), 11));
  w.baris(garisTunggal);

  (trx.detail_transaksi || []).forEach((d) => {
    const nama = d.barang?.nama || d.satuan_barang?.barang?.nama || "";
    const satuan = d.satuan_barang?.nama_satuan || d.barang?.satuan || "";
    w.tebal(true).semua(pecahBaris(nama)).tebal(false);
    w.semua(kiriKanan(`  ${d.jumlah} ${satuan} x ${rupiah(d.harga_satuan)}`, rupiah(d.subtotal)));
    const hargaAsli = d.harga_asli ?? d.harga_awal;
    if (d.harga_nego && hargaAsli && Number(d.harga_nego) !== Number(hargaAsli)) {
      w.baris(`  (Nego dari ${rupiah(hargaAsli)})`);
    }
  });

  w.baris(garisTunggal);
  w.tebal(true).semua(labelNilai("TOTAL BELANJA", rupiah(trx.total), 14, true)).tebal(false);
  w.semua(labelNilai("DIBAYAR", rupiah(trx.jumlah_dibayar), 14, true));
  w.semua(labelNilai("SISA TAGIHAN", rupiah(trx.sisa_tagihan), 14, true));
  w.tebal(true)
    .semua(labelNilai("STATUS BAYAR", String(trx.status_bayar || "").toUpperCase(), 14, true))
    .tebal(false);
  w.baris(garisGanda);
  w.potongKertas();

  return w.hasil();
}

const jeda = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function cetakLewatBluetooth(trx: TransaksiRow) {
  const bluetooth = navigatorPerangkat().bluetooth;
  if (!bluetooth) {
    throw new Error("Peramban ini belum mendukung Bluetooth. Gunakan Chrome atau Edge.");
  }

  const perangkat = await bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: LAYANAN_BLUETOOTH,
  });
  if (!perangkat.gatt) throw new Error("Perangkat Bluetooth ini tidak bisa disambungkan.");

  const server = await perangkat.gatt.connect();
  try {
    let target: BtCharacteristic | null = null;
    const layanan = await server.getPrimaryServices().catch(() => [] as BtService[]);
    for (const s of layanan) {
      const daftar = await s.getCharacteristics();
      target = daftar.find((c) => c.properties.write || c.properties.writeWithoutResponse) || null;
      if (target) break;
    }
    if (!target) {
      throw new Error(
        `Perangkat "${perangkat.name || "tanpa nama"}" bukan printer thermal yang dikenali. Pilih printer lain.`
      );
    }

    const kirim = target.properties.write
      ? target.writeValueWithResponse?.bind(target) || target.writeValue.bind(target)
      : target.writeValueWithoutResponse?.bind(target) || target.writeValue.bind(target);

    // Paket BLE kecil agar tidak terpotong pada printer dengan MTU rendah.
    const data = susunStrukEscPos(trx);
    for (let i = 0; i < data.length; i += 100) {
      await kirim(data.slice(i, i + 100));
      await jeda(20);
    }
    return perangkat.name || "Printer Bluetooth";
  } finally {
    if (server.connected) server.disconnect();
  }
}

export async function cetakLewatUsb(trx: TransaksiRow) {
  const usb = navigatorPerangkat().usb;
  if (!usb) {
    throw new Error("Peramban ini belum mendukung printer kabel USB. Gunakan Chrome atau Edge.");
  }

  const perangkat = await usb.requestDevice({ filters: [] });
  try {
    await perangkat.open();
    if (!perangkat.configuration) {
      await perangkat.selectConfiguration(perangkat.configurations[0]?.configurationValue ?? 1);
    }

    const antarmuka = perangkat.configuration?.interfaces || [];
    const kandidat = antarmuka
      .map((iface) => {
        const alt = iface.alternate || iface.alternates[0];
        const keluar = alt?.endpoints.find((e) => e.direction === "out" && e.type === "bulk");
        return keluar ? { iface, alt, keluar } : null;
      })
      .filter((k): k is NonNullable<typeof k> => k !== null)
      // Kelas 7 = printer; diutamakan bila perangkat punya beberapa antarmuka.
      .sort((a, b) => Number(b.alt.interfaceClass === 7) - Number(a.alt.interfaceClass === 7));

    const pilihan = kandidat[0];
    if (!pilihan) {
      throw new Error(
        `Perangkat "${perangkat.productName || "USB"}" tidak punya jalur kirim data printer. Pilih printer thermal.`
      );
    }

    try {
      await perangkat.claimInterface(pilihan.iface.interfaceNumber);
    } catch {
      throw new ErrorPrinterUsbDipakaiDriver();
    }

    const data = susunStrukEscPos(trx);
    for (let i = 0; i < data.length; i += 4096) {
      await perangkat.transferOut(pilihan.keluar.endpointNumber, data.slice(i, i + 4096));
    }
    await perangkat.releaseInterface(pilihan.iface.interfaceNumber).catch(() => {});
    return perangkat.productName || "Printer USB";
  } finally {
    if (perangkat.opened) await perangkat.close().catch(() => {});
  }
}
