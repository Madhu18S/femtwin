import { useAuth } from "@workspace/replit-auth-web";
import { motion } from "framer-motion";
import { Activity, Shield, Zap, Heart } from "lucide-react";

export function LoginPage() {
  const { login } = useAuth();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 30%, rgba(0,188,212,0.08) 0%, transparent 70%)" }} />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 80% 80%, rgba(156,39,176,0.06) 0%, transparent 60%)" }} />
        {/* Grid */}
        <svg className="absolute inset-0 w-full h-full opacity-5" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#4fc3f7" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-10 px-6 max-w-lg w-full">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-4"
        >
          <motion.div
            animate={{ boxShadow: ["0 0 20px rgba(0,188,212,0.3)", "0 0 40px rgba(0,188,212,0.6)", "0 0 20px rgba(0,188,212,0.3)"] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center"
          >
            <Activity className="w-10 h-10 text-white" />
          </motion.div>
          <div className="text-center">
            <h1 className="text-5xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
              FEMTWIN
            </h1>
            <p className="text-muted-foreground text-sm mt-1 tracking-widest">AI WOMEN'S HEALTH DIGITAL TWIN</p>
          </div>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-3 gap-4 w-full"
        >
          {[
            { icon: Zap, label: "Digital Twin", desc: "3D organ visualization" },
            { icon: Shield, label: "AI Analysis", desc: "Symptom intelligence" },
            { icon: Heart, label: "Your Health", desc: "Personalized insights" },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex flex-col items-center gap-2 p-4 rounded-xl border border-white/10 bg-white/5 text-center">
              <Icon className="w-5 h-5 text-cyan-400" />
              <p className="text-white text-xs font-semibold">{label}</p>
              <p className="text-white/50 text-xs">{desc}</p>
            </div>
          ))}
        </motion.div>

        {/* Login card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="w-full p-8 rounded-2xl border border-white/10 bg-card/60 backdrop-blur-2xl flex flex-col items-center gap-6"
          style={{ boxShadow: "0 0 60px rgba(0,188,212,0.1)" }}
        >
          <div className="text-center">
            <h2 className="text-white text-xl font-bold">Your health data, securely yours</h2>
            <p className="text-white/60 text-sm mt-2">
              Sign in to access your personalized digital twin, track symptoms, and view AI-powered health insights across sessions.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(0,188,212,0.4)" }}
            whileTap={{ scale: 0.98 }}
            onClick={login}
            className="w-full py-4 px-8 rounded-xl font-bold text-black text-lg tracking-wider transition-all"
            style={{ background: "linear-gradient(135deg, #00bcd4, #0288d1)" }}
          >
            Sign In / Create Account
          </motion.button>

          <p className="text-white/30 text-xs text-center">
            Your health data is stored securely and linked to your account only.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
