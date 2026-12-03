import { ViewTransition, type ReactNode } from "react"

const directionalClasses = {
  "campaign-forward": "xtn27-route-forward",
  "campaign-back": "xtn27-route-back",
  default: "none",
}

export default function CampaignRouteTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition default="none" enter={directionalClasses} exit={directionalClasses}>
      {children}
    </ViewTransition>
  )
}
