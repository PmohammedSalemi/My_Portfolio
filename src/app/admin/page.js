import { isAuthenticatedRequest } from "@/lib/adminAuth";
import AdminClient from "@/components/admin/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAuthenticatedRequest();
  return <AdminClient initialAuthenticated={authenticated} />;
}
