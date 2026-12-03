"use client"

import { useMemo, useState } from "react"
import { Calculator } from "lucide-react"

export function CostCalculator({ locale }: { locale: string }) {
  const isAr = locale === "ar"
  const [rent, setRent] = useState("")
  const [depositMonths, setDepositMonths] = useState("2")
  const [commission, setCommission] = useState("0")
  const [bills, setBills] = useState("")

  const r = Number(rent) || 0
  const dMonths = Number(depositMonths) || 0
  const c = Number(commission) || 0
  const b = Number(bills) || 0

  const deposit = r * dMonths
  const firstMonth = r + deposit + c + b
  const annual = r * 12 + deposit + c + b * 12

  const inputCls =
    "w-full rounded-xl border-0 bg-sand-100 px-3.5 py-2.5 text-sm font-semibold text-ink-900 outline-none ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:ring-2 focus:ring-brand-600"

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
      <div className="flex items-center gap-2">
        <Calculator className="size-5 text-brand-600" />
        <h3 className="font-heading text-base font-bold text-ink-900">
          {isAr ? "حاسبة التكلفة الإجمالية" : "Total cost calculator"}
        </h3>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input type="number" value={rent} onChange={(e) => setRent(e.target.value)} placeholder={isAr ? "الإيجار الشهري" : "Monthly rent"} className={inputCls} />
        <input type="number" value={depositMonths} onChange={(e) => setDepositMonths(e.target.value)} placeholder={isAr ? "أشهر الوديعة" : "Deposit months"} className={inputCls} />
        <input type="number" value={commission} onChange={(e) => setCommission(e.target.value)} placeholder={isAr ? "العمولة" : "Commission"} className={inputCls} />
        <input type="number" value={bills} onChange={(e) => setBills(e.target.value)} placeholder={isAr ? "فواتير شهرية" : "Monthly bills"} className={inputCls} />
      </div>
      <div className="mt-4 rounded-xl bg-sand-50 p-4 text-sm">
        <div className="flex justify-between">
          <span>{isAr ? "الوديعة" : "Deposit"}</span>
          <span className="font-bold">{deposit.toLocaleString()}</span>
        </div>
        <div className="mt-2 flex justify-between">
          <span>{isAr ? "الكلفة الأولى" : "First month total"}</span>
          <span className="font-bold">{firstMonth.toLocaleString()}</span>
        </div>
        <div className="mt-2 flex justify-between">
          <span>{isAr ? "الكلفة السنوية" : "Annual total"}</span>
          <span className="font-bold">{annual.toLocaleString()}</span>
        </div>
      </div>
    </div>
  )
}
