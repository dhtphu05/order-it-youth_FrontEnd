"use client"

import { ArrowDownToLine, ArrowLeft, ArrowRight, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { API_ROOT } from "@/lib/api/donations"
import { useDonationLedger } from "@/hooks/useDonationLedger"
import "@/components/recap/ledger.css"

export default function DonationLedger() {
  const {
    ledgerItems, ledgerLoading, ledgerError, mssvQuery, setMssvQuery,
    currentPage, totalPages, totalItems, pageLimit, handleLedgerSearch,
    retry, previousPage, nextPage,
  } = useDonationLedger()

  return (
    <section id="donation-ledger" className="recap-ledger" aria-labelledby="ledger-title">
      <div className="recap-ledger__inner">
        <div className="recap-ledger__heading">
          <div>
            <p className="recap-ledger__eyebrow">05 / Những người đồng hành</p>
            <h2 id="ledger-title">Một chút tấm lòng.<br /><em>Một mùa xuân trọn vẹn.</em></h2>
          </div>
          <p>
            Cảm ơn bạn đã đồng hành cùng chiến dịch Xuân tình nguyện 2026 — Gùi Xuân Gieo Bản Nhỏ,
            do LCĐ Khoa Công nghệ Thông tin tổ chức. Mỗi sự ủng hộ góp thêm một mùa Tết ấm áp cho các em.
          </p>
        </div>

        <div className="recap-ledger__toolbar">
          <div>
            <h3>Tra cứu chứng nhận</h3>
            <p>Danh sách tình nguyện viên online được cập nhật từ hệ thống chiến dịch.</p>
          </div>
          <form onSubmit={handleLedgerSearch} className="recap-ledger__search" role="search" aria-label="Tra cứu chứng nhận theo MSSV">
            <Label htmlFor="ledger-mssv" className="sr-only">Mã số sinh viên</Label>
            <Input
              id="ledger-mssv"
              placeholder="Nhập mã số sinh viên"
              value={mssvQuery}
              onChange={(event) => setMssvQuery(event.target.value)}
              autoComplete="off"
              className="recap-ledger__input"
            />
            <Button type="submit" className="recap-ledger__search-button">
              <Search className="size-4" aria-hidden="true" /><span>Tìm</span>
            </Button>
          </form>
        </div>

        {ledgerError && (
          <div role="alert" className="recap-ledger__error">
            <p>{ledgerError}</p>
            <Button type="button" variant="outline" onClick={retry}>Thử lại</Button>
          </div>
        )}

        <div className="recap-ledger__table" aria-busy={ledgerLoading}>
          <Table>
            <TableCaption className="sr-only">Danh sách tình nguyện viên online chiến dịch Xuân tình nguyện 2026</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16" scope="col">STT</TableHead>
                <TableHead scope="col">Họ và tên</TableHead>
                <TableHead scope="col">MSSV</TableHead>
                <TableHead scope="col">Lớp</TableHead>
                <TableHead className="text-right" scope="col">Chứng nhận</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ledgerLoading ? (
                <TableRow><TableCell colSpan={5} className="recap-ledger__empty">
                  <span role="status" className="inline-flex items-center gap-2"><Spinner aria-hidden="true" />Đang tải danh sách…</span>
                </TableCell></TableRow>
              ) : ledgerItems.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="recap-ledger__empty">
                  {ledgerError ? "Danh sách tạm thời chưa hiển thị." : "Không tìm thấy dữ liệu phù hợp. Hãy kiểm tra lại mã số sinh viên."}
                </TableCell></TableRow>
              ) : ledgerItems.map((item, index) => (
                <TableRow key={item.id}>
                  <TableCell className="recap-ledger__number">{(currentPage - 1) * pageLimit + index + 1}</TableCell>
                  <TableCell className="font-medium">{item.student_name}</TableCell>
                  <TableCell className="recap-ledger__number">{item.mssv || "—"}</TableCell>
                  <TableCell>{item.student_class || "—"}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="recap-ledger__download" asChild>
                      <a href={`${API_ROOT}/donations/${item.id}/certificate`} download aria-label={`Tải chứng nhận của ${item.student_name}`}>
                        <ArrowDownToLine className="size-4" aria-hidden="true" />
                        <span className="hidden sm:inline">Tải về</span>
                      </a>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="recap-ledger__pagination">
          <p role="status" aria-live="polite">
            {ledgerLoading ? "Đang cập nhật kết quả…" : `Hiển thị ${ledgerItems.length ? (currentPage - 1) * pageLimit + 1 : 0}–${ledgerItems.length ? (currentPage - 1) * pageLimit + ledgerItems.length : 0} / ${totalItems} kết quả`}
          </p>
          <nav aria-label="Phân trang danh sách tình nguyện viên">
            <Button type="button" variant="ghost" size="sm" disabled={currentPage <= 1 || ledgerLoading}
              onClick={previousPage}>
              <ArrowLeft className="size-4" aria-hidden="true" />Trước
            </Button>
            <span>Trang {currentPage} / {totalPages}</span>
            <Button type="button" variant="ghost" size="sm" disabled={currentPage >= totalPages || ledgerLoading || Boolean(ledgerError)}
              onClick={nextPage}>
              Sau<ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </nav>
        </div>
      </div>
    </section>
  )
}
