import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AuthFrame } from "@/components/app/AuthFrame";
import { Loading } from "@/components/app/Loading";
import { PasswordForm } from "@/components/app/PasswordForm";
import { useAuth } from "@/hooks/useAuth";

const ResetPassword = () => {
  const { session, ready } = useAuth();
  const navigate = useNavigate();
  if (!ready) return <Loading />;
  if (!session) {
    return (
      <AuthFrame title="This link has expired" hint="Reset links work once, and only for a short time.">
        <Button asChild size="lg">
          <Link to="/forgot-password">Send a new link</Link>
        </Button>
      </AuthFrame>
    );
  }
  return (
    <AuthFrame title="Choose a new password" hint="At least 8 characters.">
      <PasswordForm
        action="Save password"
        onDone={() => {
          toast.success("Password changed");
          navigate("/app/dashboard", { replace: true });
        }}
      />
    </AuthFrame>
  );
};

export default ResetPassword;
