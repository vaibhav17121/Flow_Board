import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { AuthLayout } from "@/layouts/AuthLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { FieldError } from "@/components/ui/FieldError";
import { authService } from "@/services/authService";
import { apiErrorMessage } from "@/services/api";

const schema = z.object({ new_password: z.string().min(8, "At least 8 characters") });
type FormValues = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const navigate = useNavigate();
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      await authService.resetPassword(token, values.new_password);
      setDone(true);
      toast.success("Password updated — you can sign in now.");
      setTimeout(() => navigate("/login"), 1500);
    } catch (error) {
      toast.error(apiErrorMessage(error, "That reset link is invalid or has expired"));
    }
  };

  if (!token) {
    return (
      <AuthLayout title="Invalid link" subtitle="This password reset link is missing its token.">
        <Link to="/forgot-password" className="text-[14px] font-medium text-primary hover:underline">
          Request a new link
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Set a new password" subtitle="Choose something you haven't used before.">
      {done ? (
        <p className="text-[14px] text-muted-foreground">Redirecting you to sign in…</p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <Label htmlFor="new_password">New password</Label>
            <Input
              id="new_password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className="mt-1.5"
              invalid={!!errors.new_password}
              {...register("new_password")}
            />
            <FieldError message={errors.new_password?.message} />
          </div>
          <Button type="submit" size="lg" className="mt-2 w-full" loading={isSubmitting}>
            Update password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
