"use client"

import * as React from "react"
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react"
import { DayButton, DayPicker, getDefaultClassNames } from "react-day-picker"

import { cn } from "@/shared/lib/utils"
import { Button, buttonVariants } from "@/shared/ui/ui/button"

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "group/calendar w-full rounded-[15px] border border-border bg-white p-4 text-text-default shadow-xs [[data-slot=card-content]_&]:bg-white [[data-slot=popover-content]_&]:bg-white",
        "[--cell-size:2.75rem]",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString("default", { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-full", defaultClassNames.root),
        months: cn(
          "grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(18.75rem,1fr))]",
          defaultClassNames.months
        ),
        month: cn("flex w-full flex-col gap-3", defaultClassNames.month),
        nav: cn(
          "flex items-center justify-between pb-3 text-regular text-16 text-text-default",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-[2.5rem] rounded-[12px] border border-border bg-white text-text-default transition-colors hover:border-text-point hover:text-text-point aria-disabled:pointer-events-none aria-disabled:opacity-40",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-[2.5rem] rounded-[12px] border border-border bg-white text-text-default transition-colors hover:border-text-point hover:text-text-point aria-disabled:pointer-events-none aria-disabled:opacity-40",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "flex h-[--cell-size] w-full items-center justify-center",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "flex h-[--cell-size] w-full items-center justify-center gap-2 text-regular text-16",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "has-focus:border-ring border-input shadow-xs has-focus:ring-ring/50 has-focus:ring-[3px] relative rounded-md border",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn(
          "bg-popover absolute inset-0 opacity-0",
          defaultClassNames.dropdown
        ),
        caption_label: cn(
          "select-none text-semibold text-16 text-text-default",
          captionLayout === "label"
            ? ""
            : "[&>svg]:text-text-description flex h-[--cell-size] items-center gap-1 rounded-[12px] border border-border px-3 text-regular text-16 [&>svg]:size-4",
          defaultClassNames.caption_label
        ),
        table: "w-full table-fixed border-collapse",
        weekdays: cn(
          "flex items-center justify-between px-1",
          defaultClassNames.weekdays
        ),
        weekday: cn(
          "flex-1 select-none text-center text-regular text-12 text-text-description",
          defaultClassNames.weekday
        ),
        week: cn("mt-2 flex w-full justify-between gap-1 px-1", defaultClassNames.week),
        week_number_header: cn(
          "w-[--cell-size] select-none text-center text-text-description",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "select-none text-regular text-12 text-text-description",
          defaultClassNames.week_number
        ),
        day: cn(
          "group/day relative aspect-square h-full w-full select-none p-0 text-center [&:first-child[data-selected=true]_button]:rounded-l-[12px] [&:last-child[data-selected=true]_button]:rounded-r-[12px]",
          defaultClassNames.day
        ),
        range_start: cn("rounded-l-[12px]", defaultClassNames.range_start),
        range_middle: cn("rounded-none", defaultClassNames.range_middle),
        range_end: cn("rounded-r-[12px]", defaultClassNames.range_end),
        today: cn(
          "rounded-[12px] border border-text-point/50 text-text-point data-[selected=true]:border-transparent data-[selected=true]:text-white",
          defaultClassNames.today
        ),
        outside: cn(
          "text-text-description aria-selected:text-text-description",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-text-description opacity-50",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          )
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon className={cn("size-4", className)} {...props} />
            )
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon
                className={cn("size-4", className)}
                {...props}
              />
            )
          }

          return (
            <ChevronDownIcon className={cn("size-4", className)} {...props} />
          )
        },
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-[--cell-size] items-center justify-center text-center">
                {children}
              </div>
            </td>
          )
        },
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "data-[selected-single=true]:bg-text-point data-[selected-single=true]:text-white data-[range-middle=true]:bg-primary-400 data-[range-middle=true]:text-text-point data-[range-start=true]:bg-text-point data-[range-start=true]:text-white data-[range-end=true]:bg-text-point data-[range-end=true]:text-white group-data-[focused=true]/day:border-text-point group-data-[focused=true]/day:ring-text-point/20 flex aspect-square h-auto w-full min-w-[--cell-size] flex-col items-center justify-center gap-1 rounded-[12px] border border-transparent text-regular text-16 leading-none text-text-default group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-[3px] [&>span]:text-12 [&>span]:text-text-description",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
