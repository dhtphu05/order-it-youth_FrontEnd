"use client"

import { useCallback, useEffect, useState } from "react"
import { adminOrdersControllerGet } from "@/lib/api/generated/endpoints/orderITYouthAdminAPI"
import type { OrderResponseDto } from "@/lib/api/generated/models"

export function useOrderDetail(orderCode: string | undefined) {
  const [order, setOrder] = useState<OrderResponseDto | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchOrder = useCallback(async () => {
    if (!orderCode) {
      return
    }
    setIsLoading(true)
    setError(null)
    try {
      const response = await adminOrdersControllerGet(orderCode)
      // This admin endpoint omits its response schema from the OpenAPI document.
      const data = response.data as unknown as OrderResponseDto | undefined
      if (data) {
        setOrder(data)
      } else {
        setOrder(null)
        setError("Không tìm thấy đơn hàng này.")
      }
    } catch (err) {
      console.error("[useOrderDetail] Failed to fetch order detail", err)
      const apiError = err as { response?: { data?: { message?: string } } } | null
      const msg =
        apiError?.response?.data?.message ?? "Không tải được chi tiết đơn hàng. Vui lòng thử lại."
      setError(msg)
      setOrder(null)
    } finally {
      setIsLoading(false)
    }
  }, [orderCode])

  useEffect(() => {
    // Begin the external order request when its code changes, including its loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOrder()
  }, [fetchOrder])

  return {
    order,
    isLoading,
    error,
    reload: fetchOrder,
  }
}
