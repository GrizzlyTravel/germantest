import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage() {
  return (
    <div className="py-12">
      <AuthForm mode="login" />
    </div>
  );
}
