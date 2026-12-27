/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
    useActionState,
    useEffect,
    useState,
    useTransition,
} from "react";
import { googleLoginAction, loginAction } from "../_actions/authActions";
import { toast } from "sonner";
import { useSearchParams, useRouter } from "next/navigation";
import {
    Shield,
    Wrench,
    Users,
    Eye,
    EyeOff,
    Mail,
    Lock,
    Sparkles
} from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import { UserRoleByGoogle } from "@/lib/type";

type GoogleRole = UserRoleByGoogle["role"];

const LoginForm = () => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const redirectTo = searchParams.get("redirectTo") ?? "";

    const [state, action, pending] = useActionState(
        loginAction.bind(null, redirectTo),
        null
    );

    const [isQuickLogin, setIsQuickLogin] = useState(false);
    const [isGoogleLogin, setIsGoogleLogin] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [showPassword, setShowPassword] = useState(false);
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const [rememberEmail, setRememberEmail] = useState("");
    const [rememberPassword, setRememberPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);

    // Google login role
    const [googleRole, setGoogleRole] =
        useState<GoogleRole>("CUSTOMER");

    // Track which quick login role is being used
    const [activeQuickRole, setActiveQuickRole] = useState<string | null>(null);

    // Demo credentials
    const demoCredentials = {
        customer: {
            email: process.env.NEXT_PUBLIC_CUSTOMER_EMAIL,
            password: process.env.NEXT_PUBLIC_CUSTOMER_PASSWORD,
            label: "Customer",
            icon: Users,
        },
        technician: {
            email: process.env.NEXT_PUBLIC_TECHNICIAN_EMAIL,
            password: process.env.NEXT_PUBLIC_TECHNICIAN_PASSWORD,
            label: "Technician",
            icon: Wrench,
        },
        admin: {
            email: process.env.NEXT_PUBLIC_ADMIN_EMAIL,
            password: process.env.NEXT_PUBLIC_ADMIN_PASSWORD,
            label: "Admin",
            icon: Shield,
        },
    };

    // Reset local states when component mounts
    useEffect(() => {
        setIsQuickLogin(false);
        setIsGoogleLogin(false);
        setShowPassword(false);
        setActiveQuickRole(null);

        try {
            const saved = localStorage.getItem("fixitnow_remembered_credentials");
            if (!saved) return;

            const parsed = JSON.parse(saved) as { email?: string; password?: string; rememberMe?: boolean };
            if (parsed.rememberMe && typeof parsed.email === "string" && typeof parsed.password === "string") {
                setRememberEmail(parsed.email);
                setRememberPassword(parsed.password);
                setRememberMe(true);
            }
        } catch {
            localStorage.removeItem("fixitnow_remembered_credentials");
        }
    }, []);

    // Handle normal login state
    useEffect(() => {
        if (!state) return;

        if (!state.success) {
            toast.error(state.message || "Login Failed");
        } else {
            toast.success(
                state.message || "Login Successful"
            );
        }
    }, [state]);

    // Google Login Handler
    const handleGoogleLoginSuccess = async (
        credential: string
    ) => {
        if (isGoogleLogin || isQuickLogin || isPending || pending) {
            return;
        }

        setIsGoogleLogin(true);

        try {
            startTransition(async () => {
                const result = await googleLoginAction(
                    credential,
                    googleRole,
                    redirectTo
                );

                setIsGoogleLogin(false);

                if (!result?.success) {
                    toast.error(
                        result?.message ||
                        "Google login failed"
                    );
                    return;
                }

                toast.success(
                    result.message || "Google login successful"
                );

                if (redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")) {
                    router.push(redirectTo);
                    return;
                }

                const role = result.role || googleRole;
                if (role === "CUSTOMER") {
                    router.push("/dashboard/customer");
                } else if (role === "TECHNICIAN") {
                    router.push("/dashboard/technician");
                } else if (role === "ADMIN") {
                    router.push("/dashboard/admin");
                } else {
                    router.push("/dashboard");
                }

                router.refresh();
            });
        } catch {
            toast.error("Google login failed. Please try again.");
            setIsGoogleLogin(false);
        }
    };

    // Quick Login
    const persistRememberedCredentials = (email: string, password: string, shouldRemember: boolean) => {
        try {
            if (shouldRemember && email) {
                localStorage.setItem(
                    "fixitnow_remembered_credentials",
                    JSON.stringify({ email, password, rememberMe: true })
                );
            } else {
                localStorage.removeItem("fixitnow_remembered_credentials");
            }
        } catch {
            localStorage.removeItem("fixitnow_remembered_credentials");
        }
    };

    const handleQuickLogin = async (
        role: keyof typeof demoCredentials
    ) => {
        if (isQuickLogin || isGoogleLogin || isPending || pending) {
            return;
        }

        setIsQuickLogin(true);
        setActiveQuickRole(role);

        const credentials = demoCredentials[role];

        const formData = new FormData();
        formData.append("email", credentials.email || "");
        formData.append("password", credentials.password || "");

        try {
            startTransition(async () => {
                const result = await loginAction(
                    redirectTo,
                    null,
                    formData
                );

                setIsQuickLogin(false);
                setActiveQuickRole(null);

                if (result?.success) {
                    toast.success(`Logged in as ${credentials.label}`);
                } else {
                    toast.error(result?.message || "Quick login failed");
                }
            });
        } catch {
            setIsQuickLogin(false);
            setActiveQuickRole(null);
            toast.error("Login failed. Please try again.");
        }
    };

    const isLoggingIn = isPending || pending;

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return (
        <div className="space-y-10">
            {/* Quick Login Section */}
            <div className="mx-auto max-w-lg space-y-4">
                <div className="flex items-center gap-2 justify-center">
                    <Sparkles className="size-4 text-yellow-500" />
                    <p className="text-base font-medium">
                        Quick Access
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {Object.entries(demoCredentials).map(([role, creds]) => {
                        const Icon = creds.icon;
                        const isThisRoleLoading = isQuickLogin && activeQuickRole === role;

                        const isActive = role === activeQuickRole;

                        return (
                            <Button
                                key={role}
                                type="button"
                                onClick={() =>
                                    handleQuickLogin(
                                        role as keyof typeof demoCredentials
                                    )
                                }
                                disabled={isGoogleLogin || isLoggingIn || (isQuickLogin && activeQuickRole !== role)}
                                className={`w-full flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-300 transform ${isActive
                                    ? "bg-primary hover:bg-primary/90 text-white border-0"
                                    : "bg-background border border-primary text-primary dark:text-white hover:bg-primary hover:text-white dark:hover:bg-primary/40"
                                    }`}
                            >
                                {isThisRoleLoading ? (
                                    <>
                                        <div className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                        <span>Logging in...</span>
                                    </>
                                ) : (
                                    <>
                                        <Icon className="size-4" />
                                        <span>{creds.label}</span>
                                    </>
                                )}
                            </Button>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-10">
                {/* Divider */}
                <div className="block lg:hidden relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-foreground/10" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-4 text-foreground/70">
                            Or continue with
                        </span>
                    </div>
                </div>

                {/* Google Login */}
                <Card className="w-full h-full p-6 border-2 border-foreground/5 bg-linear-to-br from-background to-foreground/5">
                    <div className="flex h-full flex-col justify-center space-y-8">
                        <div className="text-center space-y-1">
                            <p className="text-base font-medium">
                                Google Authentication
                            </p>
                            <p className="text-sm text-foreground/80">
                                Select your account type and sign in with Google. If you don&apos;t have a Google account, you can create one for free.
                            </p>
                        </div>

                        {/* Role Selection */}
                        <div className="grid grid-cols-2 gap-5">
                            {[
                                { role: "CUSTOMER", label: "Customer", icon: Users },
                                { role: "TECHNICIAN", label: "Technician", icon: Wrench },
                            ].map(({ role, label, icon: Icon }) => (
                                <Button
                                    key={role}
                                    type="button"
                                    size="lg"
                                    variant={googleRole === role ? "default" : "outline"}
                                    className={`transition-all duration-300 ${googleRole === role
                                        ? "bg-primary hover:bg-primary/90 text-white shadow-md"
                                        : "hover:border-primary hover:bg-primary/10 dark:hover:bg-primary/20 dark:hover:border-primary"
                                        }`}
                                    disabled={isGoogleLogin || isQuickLogin || isLoggingIn}
                                    onClick={() => setGoogleRole(role as GoogleRole)}
                                >
                                    <Icon className="size-4 mr-1" />
                                    {label}
                                </Button>
                            ))}
                        </div>

                        {/* Google Login Button */}
                        <div className="flex justify-center w-full">
                            {isGoogleLogin || isQuickLogin || isLoggingIn ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled
                                    className="w-full h-11 gap-2"
                                >
                                    <div className="size-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                    {isGoogleLogin
                                        ? "Google login in progress..."
                                        : isQuickLogin
                                            ? "Quick login in progress..."
                                            : "Please wait..."}
                                </Button>
                            ) : (
                                <div className="relative w-full">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full h-11 gap-2 text-sm font-semibold"
                                    >
                                        <svg
                                            aria-hidden="true"
                                            className="size-4"
                                            viewBox="0 0 24 24"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <path
                                                fill="#4285F4"
                                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.05 5.05 0 0 1-2.2 3.31v2.77h3.57c2.08-1.92 3.27-4.75 3.27-8.09z"
                                            />
                                            <path
                                                fill="#34A853"
                                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.85 0-5.27-1.92-6.13-4.51H2.18v2.84A11 11 0 0 0 12 23z"
                                            />
                                            <path
                                                fill="#FBBC05"
                                                d="M5.87 14.12a6.6 6.6 0 0 1-.34-2.12c0-.74.13-1.45.34-2.12V7.04H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.96l3.69-2.84z"
                                            />
                                            <path
                                                fill="#EA4335"
                                                d="M12 5.25c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.53 10.53 0 0 0 12 1 11 11 0 0 0 2.18 7.04l3.69 2.84C6.73 7.17 9.15 5.25 12 5.25z"
                                            />
                                        </svg>
                                        Continue with Google
                                    </Button>
                                    <div className="absolute inset-0 z-10 overflow-hidden rounded-md opacity-0 [&>div]:h-full [&>div]:w-full">
                                        <GoogleLogin
                                            onSuccess={(credentialResponse) => {
                                                if (!credentialResponse.credential) {
                                                    toast.error("Google ID token not received");
                                                    return;
                                                }
                                                handleGoogleLoginSuccess(credentialResponse.credential);
                                            }}
                                            onError={() => {
                                                setIsGoogleLogin(false);
                                                toast.error("Google login failed. Please try again.");
                                            }}
                                            useOneTap={false}
                                            theme="outline"
                                            size="large"
                                            width="100%"
                                            text="continue_with"
                                            shape="pill"
                                            logo_alignment="center"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </Card>

                {/* Divider */}
                <div className="block lg:hidden relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-foreground/10" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-4 text-foreground/70">
                            Or use email
                        </span>
                    </div>
                </div>

                {/* Email / Password Login */}
                <form
                    action={action}
                    className="w-full min-w-0 space-y-4"
                    onSubmit={(event) => {
                        const formData = new FormData(event.currentTarget);
                        const email = String(formData.get("email") || "");
                        const password = String(formData.get("password") || "");
                        persistRememberedCredentials(email, password, rememberMe);
                    }}
                >
                    <Card className="flex h-full w-full p-6 border-2 border-foreground/5 bg-linear-to-br from-background to-foreground/5">
                        <div className="flex w-full flex-col justify-center space-y-4">
                            <div className="text-center space-y-1">
                                <p className="text-base font-medium">
                                    Email / Password Authentication
                                </p>
                                <p className="text-sm text-foreground/80">
                                    Enter your credentials to sign in
                                </p>
                            </div>

                            <div className="space-y-6">
                                {/* Email */}
                                <div className="relative">
                                    <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 size-4 transition-colors duration-300 ${focusedField === "email"
                                        ? "text-primary dark:text-blue-500"
                                        : "text-foreground/40"
                                        }`} />
                                    <Input
                                        name="email"
                                        type="email"
                                        placeholder="Enter your email"
                                        required
                                        disabled={isLoggingIn || isQuickLogin || isGoogleLogin}
                                        value={rememberEmail}
                                        onChange={(event) => setRememberEmail(event.target.value)}
                                        onFocus={() => setFocusedField("email")}
                                        onBlur={() => setFocusedField(null)}
                                        className="pl-10 transition-all duration-300 focus:shadow-md"
                                        autoComplete="email"
                                    />
                                </div>

                                {/* Password */}
                                <div className="relative">
                                    <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 size-4 transition-colors duration-300 ${focusedField === "password"
                                        ? "text-primary dark:text-blue-500"
                                        : "text-foreground/40"
                                        }`} />
                                    <Input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        required
                                        disabled={isLoggingIn || isQuickLogin || isGoogleLogin}
                                        value={rememberPassword}
                                        onChange={(event) => setRememberPassword(event.target.value)}
                                        onFocus={() => setFocusedField("password")}
                                        onBlur={() => setFocusedField(null)}
                                        className="pl-10 pr-10 transition-all duration-300 focus:shadow-md"
                                        autoComplete="current-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={togglePasswordVisibility}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground/80 transition-colors duration-300"
                                        tabIndex={-1}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                    </button>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground/80 select-none">
                                        <Checkbox
                                            checked={rememberMe}
                                            onCheckedChange={(checked) => {
                                                const next = checked === true;
                                                setRememberMe(next);
                                                if (!next) {
                                                    persistRememberedCredentials("", "", false);
                                                }
                                            }}
                                            disabled={isLoggingIn || isQuickLogin || isGoogleLogin}
                                            aria-label="Remember me"
                                        />
                                        <span>Remember me</span>
                                    </label>
                                    {rememberMe && (
                                        <span className="text-xs text-muted-foreground dark:text-slate-300/85">Saved on this device</span>
                                    )}
                                </div>

                                {/* Login Button */}
                                <Button
                                    type="submit"
                                    disabled={isLoggingIn || isQuickLogin || isGoogleLogin}
                                    size="lg"
                                    className="w-full bg-linear-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                                >
                                    {isLoggingIn ? (
                                        <>
                                            <div className="size-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                            Logging in...
                                        </>
                                    ) : (
                                        "Sign In"
                                    )}
                                </Button>
                            </div>
                        </div>
                    </Card>
                </form>
            </div>
        </div>
    );
};

export default LoginForm;
