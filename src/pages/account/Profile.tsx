import AccountLayout from "./AccountLayout";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
const Profile = () => {
  useDocumentMeta({ title: "Profile & settings | Party Planet" });
  return (
    <AccountLayout title="Profile & settings" description="Update your details and preferences.">
      <form className="max-w-lg space-y-3" onSubmit={(e) => e.preventDefault()}>
        <input placeholder="Full name" className="w-full h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
        <input type="email" placeholder="Email" className="w-full h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
        <input type="tel" placeholder="Phone" className="w-full h-11 rounded-md border border-border bg-card px-3 text-[14px]" />
      </form>
    </AccountLayout>
  );
};
export default Profile;
