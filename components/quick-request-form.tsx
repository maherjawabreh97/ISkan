"use client"

import { useState } from "react"
import { Send } from "lucide-react"

export function QuickRequestForm({ locale }: { locale: string }) {
  const isAr = locale === "ar"
  const [budget, setBudget] = useState("")
  const [district, setDistrict] = useState("")
  const [moveIn, setMoveIn] = useState("")
  const [phone, setPhone] = useState("")

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const msg = isAr
      ? `مرحباً إسكان، أرغب بالاستفسار عبر نموذج الطلب السريع:\nالميزانية: ${budget}\nالحي: ${district}\nتاريخ الدخول: ${moveIn}\nالهاتف: ${phone}`
      : `Hello Iskan, I'd like to ask through the quick request form:\nBudget: ${budget}\nDistrict: ${district}\nMove-in: ${moveIn}\nPhone: ${phone}`
    window.open(
      `https://wa.me/905432466309?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer",
    )
  }

  const inputCls =
    "w-full rounded-xl border-0 bg-sand-100 px-3.5 py-2.5 text-sm font-semibold text-ink-900 outline-none ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:ring-2 focus:ring-brand-600"

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70"
    >
      <h3 className="font-heading text-base font-bold text-ink-900">
        {isAr ? "طلب سريع" : "Quick request"}
      </h3>
      <p className="mt-1 text-xs leading-5 text-slate-500">
        {isAr
          ? "أرسل متطلباتك وسنتواصل معك فوراً."
          : "Send your requirements and we will contact you immediately."}
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          placeholder={isAr ? "الميزانية" : "Budget"}
          className={inputCls}
        />
        <input
          type="text"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          placeholder={isAr ? "الحي" : "District"}
          className={inputCls}
        />
        <input
          type="date"
          value={moveIn}
          onChange={(e) => setMoveIn(e.target.value)}
          className={inputCls}
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={isAr ? "رقم الهاتف" : "Phone"}
          className={inputCls}
        />
      </div>
      <button
        type="submit"
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
      >
        <Send className="size-4" />
        {isAr ? "إرسال عبر WhatsApp" : "Send via WhatsApp"}
      </button>
    </form>
  )
}
