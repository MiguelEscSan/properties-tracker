"use server";

import { redirect } from "next/navigation";
import { services } from "@/services";
import { dataBackend } from "./supabase/config";
import { startSession } from "./session";

export async function signInAction(formData: FormData): Promise<void> {
  const login = String(formData.get("login") ?? "");
  const password = String(formData.get("password") ?? "");
  const owner = await services.auth.signIn(login, password);
  if (!owner) redirect("/login?error=invalid");
  // With Supabase the session cookies are already written by the auth service.
  if (dataBackend === "mock") await startSession(owner.id);
  redirect("/");
}
