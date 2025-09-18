import React from 'react';
import A2ADashboardReadOnly from '@/pages/a2a-dashboard-read-only';

// Main A2A Dashboard Component - Switches between read-only and full access
export default function A2ADashboard() {
  // For now, we'll use read-only mode until mutations are tested
  // TODO: Implement feature detection for mutations vs read-only
  return <A2ADashboardReadOnly />;
}