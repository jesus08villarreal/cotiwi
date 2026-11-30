export const overlayBackdropClassName =
  "fixed inset-0 z-[200] bg-black/40 duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"

export const overlayLayerClassName =
  "fixed inset-0 z-[200] flex transform-none items-start justify-center overflow-y-auto overscroll-contain p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,calc(env(safe-area-inset-bottom)+var(--keyboard-inset,0px)))] outline-none [&[hidden]]:hidden duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"

export const overlayCardClassName =
  "relative pointer-events-auto my-auto flex h-fit w-full min-w-0 max-w-[calc(100vw-2rem)] flex-col gap-4 overflow-visible rounded-xl bg-popover p-4 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 sm:max-w-sm"

export const overlayViewportClassName = overlayLayerClassName
export const overlayPopupClassName = overlayCardClassName
