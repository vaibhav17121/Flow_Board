import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { KeyRound, Mail } from "lucide-react";
import { AuthLayout } from "@/layouts/AuthLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { FieldError } from "@/components/ui/FieldError";
import { authService } from "@/services/authService";
import { apiErrorMessage } from "@/services/api";
import { toast } from "sonner";

const schema = z.object({ email: z.string().min(1, "Email is required").email("Enter a valid email") });
type FormValues = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const [devUrl, setDevUrl] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await authService.forgotPassword(values.email);
      setSent(true);
      setDevUrl(res.dev_reset_url ?? null);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };

  return (
    <AuthLayout title="Reset your password" subtitle="We'll help you get back into your account.">
      {sent ? (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface-secondary p-5">
          <div className="flex items-center gap-2.5 text-foreground">
            <Mail className="size-5 text-primary" />
            <p className="text-[14px] font-medium">If that email exists, a reset link has been created.</p>
          </div>
          {devUrl && (
            <div className="mt-4 rounded-[var(--radius-md)] border border-dashed border-border-strong bg-background p-3">
              <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                <KeyRound className="size-3.5" /> Dev mode — no email was sent
              </p>
              <Link to={devUrl.replace(window.location.origin, "")} className="text-[13px] text-primary hover:underline break-all">
                {devUrl}
              </Link>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              className="mt-1.5"
              invalid={!!errors.email}
              {...register("email")}
            />
            <FieldError message={errors.email?.message} />
          </div>
          <Button type="submit" size="lg" className="mt-2 w-full" loading={isSubmitting}>
            Send reset link
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-[14px] text-muted-foreground">
        <Link to="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
