import * as React from "react"
import { cn } from "../../lib/utils"
import { motion, HTMLMotionProps } from "motion/react"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "destructive" | "secondary" | "glass";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.95 }}
        ref={ref}
        className={cn(
          "relative inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 overflow-hidden before:absolute before:inset-0 before:-z-10 before:rounded-full before:transition-transform before:duration-500 before:ease-out hover:before:scale-110",
          {
            "bg-teal-600/90 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_8px_20px_rgba(13,148,136,0.3)] backdrop-blur-xl border border-teal-400/30 hover:bg-teal-500/90": variant === "default",
            "bg-slate-900/80 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_8px_20px_rgba(0,0,0,0.2)] backdrop-blur-xl border border-slate-700 hover:bg-slate-800/90": variant === "secondary",
            "bg-white/40 text-teal-900 border border-white/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),0_4px_12px_rgba(0,0,0,0.05)] backdrop-blur-2xl hover:bg-white/60": variant === "glass",
            "border border-white/60 bg-white/20 hover:bg-white/40 text-slate-800 backdrop-blur-xl shadow-sm": variant === "outline",
            "hover:bg-white/30 text-slate-700 backdrop-blur-sm": variant === "ghost",
            "bg-red-500/80 text-white hover:bg-red-500 border border-red-400/50 backdrop-blur-xl shadow-[0_8px_20px_rgba(239,68,68,0.2)]": variant === "destructive",
            "h-10 px-5 py-2": size === "default",
            "h-9 px-4": size === "sm",
            "h-14 px-8 text-lg font-semibold": size === "lg",
            "h-10 w-10": size === "icon",
          },
          className
        )}
        {...(props as any)}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }

