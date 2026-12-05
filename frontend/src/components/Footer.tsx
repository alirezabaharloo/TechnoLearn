import { Link } from "react-router-dom";
import { Instagram, Linkedin, Mail, Send, Youtube } from "lucide-react";
import { Logo } from "./Logo";

const socials = [
  { icon: TelegramIcon, label: "تلگرام", href: "#" },
  { icon: Instagram, label: "اینستاگرام", href: "#" },
  { icon: Linkedin, label: "لینکدین", href: "#" },
  { icon: Youtube, label: "یوتیوب", href: "#" },
];

function TelegramIcon(props: React.ComponentProps<typeof Send>) {
  return <Send {...props} />;
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
              TechnoLearn خانه‌ی یادگیری هوش مصنوعی، برنامه‌نویسی و تکنولوژی به
              زبان فارسی است. با مدرسان مجرب، از هر کجا و با هر دستگاهی بیاموزید.
            </p>
            <div className="mt-4 flex gap-3">
              {socials.map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    aria-label={s.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-primary-50 hover:text-primary-600"
                  >
                    <Icon size={18} />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800">دسترسی سریع</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link to="/" className="transition hover:text-primary-700">
                  خانه
                </Link>
              </li>
              <li>
                <Link to="/courses" className="transition hover:text-primary-700">
                  دوره‌ها
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800">تماس با ما</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li className="flex items-center gap-2">
                <Mail size={16} /> info@technolearn.ir
              </li>
              <li className="flex items-center gap-2">
                <Send size={16} /> @technolearn
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} TechnoLearn. تمامی حقوق محفوظ است.
        </div>
      </div>
    </footer>
  );
}
