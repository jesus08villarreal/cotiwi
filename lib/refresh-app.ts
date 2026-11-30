"use client"

import { revalidateApp } from "@/app/app/revalidate"

export const APP_REFRESH_EVENT = "cotiwi:refresh"

export async function refreshApp(refresh: () => void): Promise<void> {
  await revalidateApp()
  refresh()
  window.dispatchEvent(new Event(APP_REFRESH_EVENT))
}
