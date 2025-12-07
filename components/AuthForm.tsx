"use client";

import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { signInWithEmailPassword } from "@/lib/actions/user.actions";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { createAccount, signInUser } from "@/lib/actions/user.actions";
import OtpModal from "@/components/OTPModal";

// 表单模式类型：区分登录与注册
type FormType = "sign-in" | "sign-up";

// 模式与校验规则：根据表单模式与登录方式返回 Zod 校验
const authFormSchema = (formType: FormType, loginMethod?: "otp" | "password") => {
  if (formType === "sign-in" && loginMethod === "password") {
    return z.object({
      email: z.string().email(),
      password: z.string().min(6).max(128),
    });
  }
  if (formType === "sign-up") {
    return z.object({
      fullName: z.string().min(2).max(50),
      email: z.string().email(),
      password: z.string().min(6).max(128),
    });
  }
  return z.object({
    email: z.string().email(),
  });
};

// 表单字段类型：约束姓名、邮箱与密码的结构
type AuthFormValues = {
  fullName?: string;
  email: string;
  password?: string;
};

// 认证表单组件：支持邮箱验证码登录、邮箱密码登录与注册
const AuthForm = ({ type }: { type: FormType }) => {
  // 提交加载状态
  const [isLoading, setIsLoading] = useState(false);
  // 错误消息文案
  const [errorMessage, setErrorMessage] = useState("");
  // OTP 弹窗所需的账户标识（邮箱）
  const [accountId, setAccountId] = useState(null);
  const router = useRouter();
  // 登录方式：邮箱验证码（otp）或邮箱密码（password）
  const [loginMethod, setLoginMethod] = useState<"otp" | "password">("otp");
  

  // 当前模式对应的 Zod 校验规则
  const formSchema = authFormSchema(type, loginMethod);

  // 表单初始化：RHF 绑定校验与默认值
  const form = useForm<AuthFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
    },
  });

  // 提交处理：按模式与登录方式调用服务端动作
  const onSubmit = async (values: AuthFormValues) => {
    setIsLoading(true);
    setErrorMessage("");

    try {
  if (type === "sign-in") {
    if (loginMethod === "otp") {
      const user = await signInUser({ email: values.email as string });
      setAccountId(user.accountId);
    } else {
      const res = await signInWithEmailPassword({
        email: values.email as string,
        password: values.password as string,
      });
      if (res?.status === "success") {
        router.push("/");
      } else {
        setErrorMessage("账号或密码错误");
      }
    }
  } else {
    const user = await createAccount({
      fullName: values.fullName || "",
      email: values.email as string,
      password: values.password as string,
    });
    setAccountId(user.accountId);
  }
} catch {
  setErrorMessage("账号或密码错误");
} finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="auth-form">
          <h1 className="form-title">
            {type === "sign-in" ? "登录" : "注册"}
          </h1>
          {/* 登录方式切换按钮 */}
          {type === "sign-in" && (
            <div className="flex gap-2">
              <Button
                type="button"
                variant={loginMethod === "otp" ? "default" : "outline"}
                className="h-9 text-white"
                onClick={() => setLoginMethod("otp")}
              >
                邮箱验证码
              </Button>
              <Button
                type="button"
                variant={loginMethod === "password" ? "default" : "outline"}
                className="h-9 text-white"
                onClick={() => setLoginMethod("password")}
              >
                邮箱 + 密码
              </Button>
            </div>
          )}

          {/* 登录模式下的邮箱输入 */}
          {type === "sign-in" && (
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <div className="shad-form-item">
                    <FormLabel className="shad-form-label">邮箱</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="输入你的邮箱"
                        className="shad-input"
                        {...field}
                      />
                    </FormControl>
                  </div>
                  <FormMessage className="shad-form-message" />
                </FormItem>
              )}
            />
          )}
          {/* 注册模式下的姓名与密码 */}
          {type === "sign-up" && (
            <>
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <div className="shad-form-item">
                      <FormLabel className="shad-form-label">姓名</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="请输入姓名"
                          className="shad-input"
                          {...field}
                        />
                      </FormControl>
                    </div>
                    <FormMessage className="shad-form-message" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="shad-form-item">
                      <FormLabel className="shad-form-label">密码</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="请输入密码"
                          className="shad-input"
                          {...field}
                        />
                      </FormControl>
                    </div>
                    <FormMessage className="shad-form-message" />
                  </FormItem>
                )}
              />
            </>
          )}

          {/* 登录（密码方式）下的密码输入 */}
          {type === "sign-in" && loginMethod === "password" && (
            <>
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="shad-form-item">
                      <FormLabel className="shad-form-label">密码</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="请输入密码"
                          className="shad-input"
                          {...field}
                        />
                      </FormControl>
                    </div>
                    <FormMessage className="shad-form-message" />
                  </FormItem>
                )}
              />
            </>
          )}

          {/* 注册模式下的邮箱输入 */}
          {type === "sign-up" && (
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <div className="shad-form-item">
                    <FormLabel className="shad-form-label">邮箱</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="输入你的邮箱"
                        className="shad-input"
                        {...field}
                      />
                    </FormControl>
                  </div>
                  <FormMessage className="shad-form-message" />
                </FormItem>
              )}
            />
          )}

          {/* 错误提示与提交按钮 */}
          {errorMessage && <p className="error-message">*{errorMessage}</p>}
          <Button
            type="submit"
            className="form-submit-button"
            disabled={isLoading}
          >
            {type === "sign-in" ? "登录" : "注册"}

            {isLoading && (
              <Image
                src="/assets/icons/loader.svg"
                alt="loader"
                width={24}
                height={24}
                className="ml-2 animate-spin"
              />
            )}
          </Button>

          {/* 登录/注册跳转入口 */}
          <div className="body-2 flex justify-center">
            <p className="text-light-100">
              {type === "sign-in"
                ? "还没有账户?"
                : "已经有账户?"}
            </p>
            <Link
              href={type === "sign-in" ? "/sign-up" : "/sign-in"}
              className="ml-1 font-medium text-authAccent"
            >
              {" "}
              {type === "sign-in" ? "注册" : "登录"}
            </Link>
          </div>
        </form>
      </Form>

      {/* 成功后挂载 OTP 弹窗 */}
      {accountId && loginMethod === "otp" && (
        <OtpModal email={form.getValues("email")} accountId={accountId} />
      )}
    </>
  );
};

export default AuthForm;
