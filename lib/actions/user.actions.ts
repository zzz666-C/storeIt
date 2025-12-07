"use server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { parseStringify } from "@/lib/utils";
import { avatarPlaceholderUrl } from "@/constants";
import { redirect } from "next/navigation";
// 按姓名查邮箱：根据用户姓名定位其邮箱
const getUserByFullName = async (fullName: string) => {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("email")
    .eq("full_name", fullName)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data || null;
};

// 按邮箱查找用户完整信息
const getUserByEmail = async (email: string) => {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("email", email)
        .limit(1)
        .maybeSingle();
    if (error)
        throw error;
    return data || null;
};
// 统一错误记录与上抛
const handleError = (error: unknown, message: string) => {
    console.log(error, message);
    throw error;
};

// 发送邮箱一次性验证码（如无账号则允许创建）
export const sendEmailOTP = async ({ email }: {
    email: string;
}) => {
    const supabase = await createSupabaseServerClient();
    try {
        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: { shouldCreateUser: true },
        });
        if (error)
            throw error;
        return email;
    }
    catch (error) {
        handleError(error, "Failed to send email OTP");
    }
};
// 注册用户：创建 Auth 账户并在 users 表插入基础资料
export const createAccount = async ({ fullName, email, password, }: {
    fullName: string;
    email: string;
    password: string;
}) => {
    try {
        const existingUser = await getUserByEmail(email);
        const supabase = await createSupabaseServerClient();
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
        });
        if (error) throw error;
        const admin = createSupabaseAdminClient();
        if (!existingUser) {
            const { error: insErr } = await admin.from("users").insert({
                full_name: fullName,
                email,
                avatar: avatarPlaceholderUrl,
                account_id: null,
            });
            if (insErr) throw insErr;
        }
        await sendEmailOTP({ email });
        return parseStringify({ accountId: email });
    } catch (error) {
        handleError(error, "Failed to create account with password");
    }
};
// 验证邮箱验证码并绑定 account_id 到 users 表
export const verifySecret = async ({ accountId, password, }: {
    accountId: string;
    password: string;
}) => {
    try {
        const supabase = await createSupabaseServerClient();
        const { error } = await supabase.auth.verifyOtp({
            type: "email",
            email: accountId,
            token: password,
        });
        if (error)
            throw error;
        const { data: { user }, } = await supabase.auth.getUser();
        if (!user)
            throw new Error("No user after OTP verification");
        const admin = createSupabaseAdminClient();
        await admin.from("users").update({ account_id: user.id }).eq("email", accountId);
        return parseStringify({ sessionId: user.id });
    }
    catch (error) {
        handleError(error, "Failed to verify OTP");
    }
};
// 获取当前登录用户的完整资料（合并 Auth 与 users 表）
export const getCurrentUser = async () => {
    try {
        const supabase = await createSupabaseServerClient();
        const { data: { user }, } = await supabase.auth.getUser();
        if (!user)
            return null;
        const admin = createSupabaseAdminClient();
        const { data, error } = await admin
            .from("users")
            .select("id, full_name, email, avatar, account_id")
            .eq("account_id", user.id)
            .limit(1)
            .maybeSingle();
        if (error)
            throw error;
        if (!data)
            return null;
        return parseStringify({ ...data, $id: data.id, accountId: data.account_id, fullName: data.full_name });
    }
    catch (error) {
        console.log(error);
    }
};
// 退出登录并重定向至登录页
export const signOutUser = async () => {
    const supabase = await createSupabaseServerClient();
    try {
        await supabase.auth.signOut();
    }
    catch (error) {
        handleError(error, "Failed to sign out user");
    }
    finally {
        redirect("/sign-in");
    }
};
// 登录（OTP）：存在用户则发送验证码，否则返回未找到
export const signInUser = async ({ email }: {
    email: string;
}) => {
    try {
        const existingUser = await getUserByEmail(email);
        if (existingUser) {
            await sendEmailOTP({ email });
            return parseStringify({ accountId: email });
        }
        return parseStringify({ accountId: null, error: "User not found" });
    }
    catch (error) {
        handleError(error, "Failed to sign in user");
    }
};

// 姓名 + 密码登录：通过姓名定位邮箱并执行密码登录
export const signInWithNamePassword = async ({
  fullName,
  password,
}: {
  fullName: string;
  password: string;
}) => {
    try {
      const found = await getUserByFullName(fullName);
      if (!found?.email) {
        return parseStringify({ status: "error", error: "not_found" });
      }
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: found.email,
        password,
      });
      if (error) {
        return parseStringify({ status: "error", error: "invalid_credentials" });
      }
      return parseStringify({ status: "success" });
    } catch (error) {
      return parseStringify({ status: "error", error: "unknown" });
    }
};

// 邮箱 + 密码登录：直接使用 Supabase Auth 执行密码登录
export const signInWithEmailPassword = async ({ email, password, }: {
    email: string;
    password: string;
}) => {
    try {
        const supabase = await createSupabaseServerClient();
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            return parseStringify({ status: "error", error: "invalid_credentials" });
        }
        return parseStringify({ status: "success" });
    } catch (error) {
        return parseStringify({ status: "error", error: "unknown" });
    }
};
