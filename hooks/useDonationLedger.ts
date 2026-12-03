"use client"

import { useEffect, useState, type FormEvent } from "react"

import { searchPublicDonations } from "@/lib/api/donations"
import type { DonationSearchParams, DonationSearchResponse } from "@/types/donation"

export function useDonationLedger() {
  const [ledgerParams, setLedgerParams] = useState<DonationSearchParams>({ page: 1, limit: 20, has_class: true })
  const [ledgerResult, setLedgerResult] = useState<DonationSearchResponse | null>(null)
  const [ledgerLoading, setLedgerLoading] = useState(true)
  const [ledgerError, setLedgerError] = useState<string | null>(null)
  const [mssvQuery, setMssvQuery] = useState("")

  useEffect(() => {
    let active = true
    searchPublicDonations(ledgerParams)
      .then((response) => { if (active) setLedgerResult(response) })
      .catch(() => {
        if (!active) return
        setLedgerError("Chưa thể tải danh sách. Vui lòng thử lại sau ít phút.")
        setLedgerResult(null)
      })
      .finally(() => { if (active) setLedgerLoading(false) })
    return () => { active = false }
  }, [ledgerParams])

  const requestLedger = (params: DonationSearchParams) => {
    setLedgerLoading(true)
    setLedgerError(null)
    setLedgerParams(params)
  }

  const handleLedgerSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const mssv = mssvQuery.trim()
    requestLedger({ ...ledgerParams, page: 1, mssv: mssv || undefined })
  }

  const ledgerItems = ledgerResult?.data ?? []
  const currentPage = ledgerResult?.meta.page ?? ledgerParams.page ?? 1
  const totalPages = Math.max(1, ledgerResult?.meta.pages ?? 1)
  const totalItems = ledgerResult?.meta.total ?? 0
  const pageLimit = ledgerResult?.meta.limit ?? ledgerParams.limit ?? 20

  return {
    ledgerItems, ledgerLoading, ledgerError, mssvQuery, setMssvQuery,
    currentPage, totalPages, totalItems, pageLimit, handleLedgerSearch,
    retry: () => requestLedger({ ...ledgerParams }),
    previousPage: () => requestLedger({ ...ledgerParams, page: Math.max(1, currentPage - 1) }),
    nextPage: () => requestLedger({ ...ledgerParams, page: Math.min(totalPages, currentPage + 1) }),
  }
}
