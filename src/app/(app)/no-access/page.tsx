import { requireSession } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";

export const metadata = { title: "No pages" };

/** Shown to a supervisor whose page access has no pages switched on. */
export default async function NoAccessPage() {
  await requireSession();
  return (
    <div>
      <PageHeader title="No pages available" />
      <Alert variant="warning">No pages are switched on for your account. Please ask the administrator to give you access.</Alert>
    </div>
  );
}
