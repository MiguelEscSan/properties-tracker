"use server";

import { redirect } from "next/navigation";
import { services } from "@/services";
import { startSession } from "./session";

export async function signInAction(formData: FormData): Promise<void> {
  const userId = String(formData.get("userId") ?? "");
  const password = String(formData.get("password") ?? "");
  const owner = await services.auth.signIn(userId, password);
  if (!owner) redirect("/login?error=invalid");
  await startSession(owner.id);
  redirect("/");
}
