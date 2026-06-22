import type { AuditResult } from "@/types/audit";
import type {
  LeadInfo,
  MediaInfo,
  TrackingInfo,
  TrafficInfo
} from "@/types/lead";
import type { Scores } from "@/types/scoring";

export interface DiagnosticData {
  leadInfo: LeadInfo;
  mediaInfo: MediaInfo;
  trafficInfo: TrafficInfo;
  trackingInfo: TrackingInfo;
  auditResult: AuditResult;
  scores: Scores;
}
