"use client"

import * as React from "react"
import { useMotionValue, useSpring, type SpringOptions } from "motion/react"

import {
  useIsInView,
  type UseIsInViewOptions,
} from "~/hooks/use-is-in-view"

type CountingNumberProps = Omit<
  React.ComponentProps<"span">,
  "children"
> & {
  number: number
  fromNumber?: number
  padStart?: boolean
  decimalSeparator?: string
  decimalPlaces?: number
  transition?: SpringOptions
  delay?: number
  initiallyStable?: boolean
} & UseIsInViewOptions

function CountingNumber({
  ref,
  number,
  fromNumber = 0,
  padStart = false,
  inView = false,
  inViewMargin = "0px",
  inViewOnce = true,
  decimalSeparator = ".",
  transition = { stiffness: 100, damping: 30 },
  decimalPlaces = 0,
  delay = 0,
  initiallyStable = false,
  ...props
}: CountingNumberProps) {
  const { ref: localRef, isInView } = useIsInView(
    ref as React.Ref<HTMLElement>,
    {
      inView,
      inViewOnce,
      inViewMargin,
    },
  )

  const numberStr = number.toString()
  const decimals =
    typeof decimalPlaces === "number"
      ? decimalPlaces
      : numberStr.includes(".")
        ? numberStr.split(".")[1]?.length ?? 0
        : 0

  const motionVal = useMotionValue(
    initiallyStable ? number : fromNumber,
  )
  const springVal = useSpring(motionVal, transition)

  const formatter = React.useMemo(() => {
    return new Intl.NumberFormat(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }, [decimals])

  React.useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      if (isInView) motionVal.set(number)
    }, delay)

    return () => window.clearTimeout(timeoutId)
  }, [isInView, number, motionVal, delay])

  React.useEffect(() => {
    const unsubscribe = springVal.on("change", (latest) => {
      if (!localRef.current) return

      let formatted = formatter.format(latest)

      if (decimalSeparator !== ".") {
        formatted = formatted.replace(".", decimalSeparator)
      }

      if (padStart) {
        const finalIntLength = Math.floor(
          Math.abs(number),
        )
          .toString()
          .length

        const [intPart, fracPart] =
          formatted.split(decimalSeparator)

        const paddedInt = (intPart ?? "").padStart(
          finalIntLength,
          "0",
        )

        formatted = fracPart
          ? `${paddedInt}${decimalSeparator}${fracPart}`
          : paddedInt
      }

      localRef.current.textContent = formatted
    })

    return () => unsubscribe()
  }, [
    springVal,
    formatter,
    padStart,
    number,
    decimalSeparator,
    localRef,
  ])

  const finalIntLength = Math.floor(
    Math.abs(number),
  )
    .toString()
    .length

  const formatValue = (val: number) => {
    let out = formatter.format(val)

    if (decimalSeparator !== ".") {
      out = out.replace(".", decimalSeparator)
    }

    if (padStart) {
      const [intPart, fracPart] =
        out.split(decimalSeparator)

      const paddedInt = (intPart ?? "").padStart(
        finalIntLength,
        "0",
      )

      out = fracPart
        ? `${paddedInt}${decimalSeparator}${fracPart}`
        : paddedInt
    }

    return out
  }

  const zeroText = padStart
    ? "0".padStart(finalIntLength, "0") +
      (decimals > 0
        ? decimalSeparator + "0".repeat(decimals)
        : "")
    : "0" +
      (decimals > 0
        ? decimalSeparator + "0".repeat(decimals)
        : "")

  const initialText = initiallyStable
    ? formatValue(number)
    : zeroText

  return (
    <span
      ref={localRef}
      data-slot="counting-number"
      {...props}
    >
      {initialText}
    </span>
  )
}

export { CountingNumber, type CountingNumberProps }
