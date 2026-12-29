import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Pendaftaran email & password sudah dinonaktifkan. Silakan masuk langsung menggunakan akun Google.",
    },
    { status: 410 }
  );
}
