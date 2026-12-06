"""Idempotent management command that seeds categories, instructors and courses.

Run with:  python manage.py seed_courses

Safe to run repeatedly (uses get_or_create). Generates local branded gradient
placeholder images so the site looks complete with no broken images and no
hotlinked external URLs.
"""
import os
from io import BytesIO

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils.text import slugify
from PIL import Image, ImageDraw

from courses.models import Category, Course, Instructor

MEDIA_ROOT = settings.MEDIA_ROOT

# Cool, blue-based gradient palettes (top, bottom) per category.
CATEGORY_PALETTES = {
    "ai": ("#1e3a8a", "#3b82f6"),
    "machine-learning": ("#0f766e", "#14b8a6"),
    "programming": ("#3730a3", "#6366f1"),
    "data-science": ("#1d4ed8", "#38bdf8"),
    "security": ("#1e40af", "#2563eb"),
    "ui-ux": ("#6d28d9", "#8b5cf6"),
}

AVATAR_PALETTES = [
    ("#1e3a8a", "#3b82f6"),
    ("#0f766e", "#14b8a6"),
    ("#3730a3", "#6366f1"),
    ("#1d4ed8", "#38bdf8"),
    ("#7c3aed", "#a855f7"),
    ("#0e7490", "#06b6d4"),
    ("#1e40af", "#3b82f6"),
    ("#4338ca", "#818cf8"),
]

CATEGORIES = [
    {"name": "هوش مصنوعی", "slug": "ai", "icon": "🤖",
     "description": "دوره‌های هوش مصنوعی از مبانی تا کاربردهای پیشرفته و مدل‌های زبانی."},
    {"name": "یادگیری ماشین", "slug": "machine-learning", "icon": "🧠",
     "description": "مبانی و تکنیک‌های یادگیری ماشین، یادگیری عمیق و MLOps."},
    {"name": "برنامه‌نویسی", "slug": "programming", "icon": "💻",
     "description": "آموزش زبان‌ها و فریم‌ورک‌های برنامه‌نویسی و توسعه نرم‌افزار."},
    {"name": "علم داده", "slug": "data-science", "icon": "📊",
     "description": "تحلیل داده، آمار، SQL و کلان‌داده برای تصمیم‌گیری هوشمند."},
    {"name": "امنیت", "slug": "security", "icon": "🛡️",
     "description": "امنیت سایبری، تست نفوذ، امنیت وب و رمزنگاری کاربردی."},
    {"name": "طراحی و تجربه کاربری", "slug": "ui-ux", "icon": "🎨",
     "description": "طراحی تجربه کاربری، رابط کاربری، Figma و سیستم‌های طراحی."},
]

INSTRUCTORS = [
    {"name": "دکتر علی محمدی", "title": "مهندس ارشد هوش مصنوعی",
     "bio": "بیش از ده سال تجربه در پروژه‌های هوش مصنوعی و پژوهش در مدل‌های زبانی."},
    {"name": "سارا احمدی", "title": "توسعه‌دهنده فول‌استک",
     "bio": "متخصص توسعه وب و زیرساخت با تمرکز بر فریم‌ورک‌های مدرن."},
    {"name": "محمد رضایی", "title": "دانشمند داده",
     "bio": "تحلیل‌گر ارشد داده با سابقه در پروژه‌های کلان‌داده و یادگیری ماشین."},
    {"name": "زهرا کریمی", "title": "متخصص امنیت سایبری",
     "bio": "مدرس و مشاور امنیت وب و ارزیابی آسیب‌پذیری سیستم‌ها."},
    {"name": "امیر حسینی", "title": "مهندس یادگیری ماشین",
     "bio": "پژوهشگر یادگیری عمیق و پیاده‌سازی مدل‌های تولیدی."},
    {"name": "نرگس صادقی", "title": "طراح تجربه کاربری",
     "bio": "طراح محصول با تمرکز بر رابط‌های فارسی و راست‌به‌چپ."},
    {"name": "حسن نوری", "title": "برنامه‌نویس ارشد پایتون",
     "bio": "مدرس برنامه‌نویسی پایتون و معماری نرم‌افزار."},
    {"name": "مینا قاسمی", "title": "مدرس علم داده و آمار",
     "bio": "متخصص آمار کاربردی و تجسم داده."},
]

# Per-category content templates (Persian).
CATEGORY_CONTENT = {
    "ai": {
        "desc": "در این دوره با مفاهیم پایه و پیشرفته هوش مصنوعی آشنا می‌شوید و گام‌به‌گام مدل‌های هوشمند می‌سازید.",
        "wyl": ["درک مفاهیم پایه هوش مصنوعی", "کار با ابزارهای یادگیری ماشین",
                "پیاده‌سازی مدل‌های کاربردی", "بهینه‌سازی و ارزیابی مدل‌ها"],
        "req": "آشنایی مقدماتی با برنامه‌نویسی و ریاضیات پایه.",
    },
    "machine-learning": {
        "desc": "مبانی و تکنیک‌های یادگیری ماشین را از صفر تا پیشرفته با مثال‌های عملی می‌آموزید.",
        "wyl": ["آموزش الگوریتم‌های نظارت‌شده و بدون ناظر", "ارزیابی و بهبود مدل‌ها",
                "کار با کتابخانه‌های یادگیری ماشین", "آماده‌سازی داده برای مدل‌سازی"],
        "req": "آشنایی با پایتون و جبر خطی پایه.",
    },
    "programming": {
        "desc": "مهارت‌های برنامه‌نویسی و توسعه نرم‌افزار را در مسیری عملی و گام‌به‌گام یاد می‌گیرید.",
        "wyl": ["تسلط بر ساختارهای زبان", "ساخت پروژه‌های واقعی",
                "درک مفاهیم شی‌گرا", "نوشتن کد تمیز و قابل نگهداری"],
        "req": "نیازی به پیش‌نیاز خاص ندارد؛ علاقه‌مندی کافی است.",
    },
    "data-science": {
        "desc": "تحلیل داده و استخراج بینش از داده‌های واقعی را با ابزارهای روز می‌آموزید.",
        "wyl": ["آماده‌سازی و پاکسازی داده", "تحلیل آماری", "رسم نمودارهای حرفه‌ای",
                "ساخت مدل‌های پیش‌بینی"],
        "req": "آشنایی مقدماتی با ریاضیات و یک زبان برنامه‌نویسی.",
    },
    "security": {
        "desc": "مفاهیم امنیت سایبری و روش‌های دفاعی و تهاجمی قانونی را فرا می‌گیرید.",
        "wyl": ["آشنایی با تهدیدهای رایج", "ارزیابی امنیت سیستم‌ها",
                "شناسایی آسیب‌پذیری‌ها", "پیاده‌سازی کنترل‌های امنیتی"],
        "req": "آشنایی مقدماتی با شبکه و سیستم‌عامل.",
    },
    "ui-ux": {
        "desc": "طراحی تجربه و رابط کاربری کاربرمحور را از ایده تا محصول نهایی می‌آموزید.",
        "wyl": ["فرآیند طراحی متمرکز بر کاربر", "ساخت نمونه‌های تعاملی",
                "اصول چیدمان و تایپوگرافی فارسی", "ساخت سیستم طراحی"],
        "req": "علاقه‌مندی به طراحی؛ نیازی به پیش‌نیاز فنی نیست.",
    },
}

# (title, category_slug, instructor_name, level, price, discount, duration_min,
#  lessons, rating, rating_count, students, featured, popular, short)
COURSES = [
    ("دوره جامع Python برای هوش مصنوعی", "ai", "حسن نوری", "beginner", 0, 0, 720, 42,
     4.8, 1320, 6120, True, True, "یادگیری پایه‌های پایتون و کاربرد آن در هوش مصنوعی از صفر تا صد."),
    ("آشنایی با Large Language Models و ChatGPT", "ai", "دکتر علی محمدی", "intermediate", 450000, 20, 540, 30,
     4.7, 980, 4020, True, True, "درک مدل‌های زبانی بزرگ و نحوه بهره‌برداری از آن‌ها."),
    ("ساخت ایجنت‌های هوشمند با LangChain", "ai", "دکتر علی محمدی", "advanced", 690000, 0, 600, 34,
     4.6, 540, 2100, False, True, "طراحی و پیاده‌سازی ایجنت‌های چندمرحله‌ای هوشمند."),
    ("پردازش زبان طبیعی با Transformer", "ai", "امیر حسینی", "advanced", 750000, 15, 660, 36,
     4.5, 410, 1650, False, False, "معماری Transformer و کاربردهای NLP مدرن."),
    ("هوش مصنوعی مولد (Generative AI) کاربردی", "ai", "دکتر علی محمدی", "intermediate", 520000, 10, 480, 28,
     4.9, 720, 3380, True, True, "ساخت اپلیکیشن‌های مولد متن، تصویر و صوت."),

    ("یادگیری ماشین از صفر", "machine-learning", "امیر حسینی", "beginner", 0, 0, 780, 46,
     4.8, 1500, 7200, True, True, "مبانی یادگیری ماشین با مثال‌های عملی و پایتون."),
    ("یادگیری عمیق با PyTorch", "machine-learning", "امیر حسینی", "advanced", 820000, 0, 720, 40,
     4.7, 620, 2480, False, True, "شبکه‌های عصبی عمیق و تمرین عملی با PyTorch."),
    ("یادگیری ماشین کاربردی با Scikit-learn", "machine-learning", "حسن نوری", "intermediate", 380000, 25, 420, 26,
     4.6, 880, 3050, False, False, "مدل‌سازی و ارزیابی با کتابخانه Scikit-learn."),
    ("تقویت یادگیری (Reinforcement Learning)", "machine-learning", "دکتر علی محمدی", "advanced", 700000, 0, 540, 30,
     4.4, 300, 1120, False, False, "مبانی RL و پیاده‌سازی عامل‌های یادگیرنده."),
    ("MLOps و استقرار مدل‌ها", "machine-learning", "حسن نوری", "intermediate", 560000, 15, 480, 28,
     4.5, 460, 1780, True, False, "فرآیندهای تولید، نظارت و استقرار مدل‌های ML."),

    ("آموزش کامل Python", "programming", "حسن نوری", "beginner", 0, 0, 600, 38,
     4.9, 2100, 9800, True, True, "برنامه‌نویسی پایتون از مبتدی تا پیشرفته."),
    ("توسعه وب با Django", "programming", "سارا احمدی", "intermediate", 490000, 20, 560, 32,
     4.7, 1020, 4360, False, True, "ساخت وب‌اپلیکیشن‌های کامل با فریم‌ورک Django."),
    ("جاوااسکریپت مدرن (ES2023)", "programming", "سارا احمدی", "beginner", 320000, 0, 480, 30,
     4.6, 1300, 5200, False, True, "مفاهیم جاوااسکریپت مدرن و برنامه‌نویسی وب."),
    ("React و ساخت رابط کاربری", "programming", "سارا احمدی", "intermediate", 450000, 10, 520, 34,
     4.8, 940, 4120, True, True, "توسعه رابط‌های کاربری با React و ابزارهای مدرن."),
    ("معماری نرم‌افزار و Clean Code", "programming", "حسن نوری", "advanced", 600000, 0, 420, 24,
     4.5, 380, 1450, False, False, "اصول کدتمیز و معماری نرم‌افزار حرفه‌ای."),

    ("علم داده با Python", "data-science", "محمد رضایی", "beginner", 0, 0, 660, 40,
     4.8, 1180, 5640, True, True, "تحلیل داده و بینش‌گیری با پایتون و کتابخانه‌های مرتبط."),
    ("تجسم داده با Matplotlib و Seaborn", "data-science", "مینا قاسمی", "intermediate", 280000, 30, 360, 22,
     4.6, 540, 2310, False, False, "رسم نمودارهای حرفه‌ای و گزارش‌های بصری."),
    ("آمار و احتمالات برای داده‌کاوان", "data-science", "مینا قاسمی", "beginner", 240000, 0, 420, 26,
     4.4, 410, 1820, False, False, "مبانی آماری لازم برای تحلیل داده."),
    ("SQL و پایگاه‌داده‌های رابطه‌ای", "data-science", "محمد رضایی", "beginner", 0, 0, 360, 24,
     4.7, 760, 3980, False, True, "کار با پایگاه‌داده و نوشتن پرس‌وجوهای کارآمد."),
    ("یادگیری ماشین برای علم داده", "data-science", "محمد رضایی", "advanced", 680000, 15, 600, 36,
     4.6, 470, 1990, False, False, "ترکیب علم داده و یادگیری ماشین در پروژه‌های واقعی."),

    ("امنیت سایبری مقدماتی", "security", "زهرا کریمی", "beginner", 0, 0, 420, 28,
     4.7, 620, 3120, True, True, "آشنایی با مفاهیم پایه امنیت فضای مجازی."),
    ("تست نفوذ و Ethical Hacking", "security", "زهرا کریمی", "advanced", 720000, 10, 600, 34,
     4.8, 540, 2240, False, True, "روش‌های قانونی ارزیابی امنیت سیستم‌ها."),
    ("امنیت وب‌اپلیکیشن‌ها", "security", "زهرا کریمی", "intermediate", 460000, 20, 480, 28,
     4.5, 360, 1530, False, False, "شناسایی و رفع آسیب‌پذیری‌های وب."),
    ("رمزنگاری کاربردی", "security", "زهرا کریمی", "intermediate", 380000, 0, 360, 22,
     4.3, 280, 1180, False, False, "مبانی رمزنگاری و کاربردهای آن."),

    ("مبانی طراحی تجربه کاربری (UX)", "ui-ux", "نرگس صادقی", "beginner", 0, 0, 420, 26,
     4.8, 880, 4670, True, True, "فرآیند طراحی experience کاربرمحور از ایده تا محصول."),
    ("طراحی رابط کاربری با Figma", "ui-ux", "نرگس صادقی", "beginner", 300000, 25, 380, 24,
     4.7, 720, 3540, False, True, "ساخت رابط‌های حرفه‌ای در Figma."),
    ("اصول چیدمان و تایپوگرافی فارسی", "ui-ux", "نرگس صادقی", "intermediate", 260000, 0, 300, 18,
     4.6, 330, 1410, False, False, "طراحی راست‌به‌چپ و خوانایی متن فارسی."),
    ("طراحی سیستم‌های طراحی (Design System)", "ui-ux", "نرگس صادقی", "advanced", 520000, 15, 420, 24,
     4.5, 290, 990, False, False, "ساخت کتابخانه‌ی قابل‌استفاده‌ی مجدد برای تیم‌ها."),

    ("DevOps و خطوط لوله CI/CD", "programming", "سارا احمدی", "intermediate", 540000, 10, 450, 26,
     4.6, 410, 1720, False, False, "خودکارسازی استقرار با Docker و GitHub Actions."),
    ("کلان‌داده (Big Data) با Spark", "data-science", "محمد رضایی", "advanced", 700000, 0, 540, 30,
     4.4, 260, 980, False, False, "پردازش توزیع‌شده داده با Apache Spark."),
]


def vertical_gradient(width, height, c1, c2):
    """Build a vertical gradient image cheaply by stretching a 1px column."""
    col = Image.new("RGB", (1, height))
    px = col.load()
    r1, g1, b1 = c1
    r2, g2, b2 = c2
    for y in range(height):
        t = y / max(height - 1, 1)
        px[0, y] = (
            int(r1 + (r2 - r1) * t),
            int(g1 + (g2 - g1) * t),
            int(b1 + (b2 - b1) * t),
        )
    return col.resize((width, height))


def make_cover(title, palette):
    width, height = 640, 360
    img = vertical_gradient(width, height, palette[0], palette[1])
    draw = ImageDraw.Draw(img, "RGBA")
    # Decorative translucent circles for a modern, branded look.
    draw.ellipse([width * 0.55, -height * 0.25, width * 1.25, height * 0.75],
                 fill=(255, 255, 255, 26))
    draw.ellipse([width * 0.05, height * 0.40, width * 0.5, height * 0.95],
                 fill=(255, 255, 255, 16))
    draw.line([(0, height - 36), (width, height - 92)], fill=(255, 255, 255, 40), width=3)
    buffer = BytesIO()
    img.save(buffer, format="PNG")
    return buffer.getvalue()


def make_avatar(size, palette):
    img = vertical_gradient(size, size, palette[0], palette[1])
    draw = ImageDraw.Draw(img, "RGBA")
    draw.ellipse([size * 0.18, size * 0.18, size * 0.82, size * 0.82],
                 fill=(255, 255, 255, 45))
    buffer = BytesIO()
    img.save(buffer, format="PNG")
    return buffer.getvalue()


def unique_slug(model, title):
    base = slugify(title, allow_unicode=True) or "course"
    slug = base
    i = 1
    while model.objects.filter(slug=slug).exists():
        slug = f"{base}-{i}"
        i += 1
    return slug


class Command(BaseCommand):
    help = "Seed categories, instructors and courses (idempotent)."

    def handle(self, *args, **options):
        created_categories = 0
        for data in CATEGORIES:
            _, created = Category.objects.get_or_create(
                slug=data["slug"],
                defaults={
                    "name": data["name"],
                    "description": data["description"],
                    "icon": data["icon"],
                },
            )
            created_categories += int(created)

        created_instructors = 0
        instructor_map = {}
        for idx, data in enumerate(INSTRUCTORS):
            slug = slugify(data["name"], allow_unicode=True)
            obj, created = Instructor.objects.get_or_create(
                slug=slug,
                defaults={
                    "name": data["name"],
                    "title": data["title"],
                    "bio": data["bio"],
                },
            )
            if created:
                palette = AVATAR_PALETTES[idx % len(AVATAR_PALETTES)]
                obj.avatar.save(
                    f"avatar-{obj.id}.png",
                    ContentFile(make_avatar(240, palette)),
                    save=True,
                )
                created_instructors += 1
            instructor_map[data["name"]] = obj

        created_courses = 0
        for row in COURSES:
            (title, cat_slug, inst_name, level, price, discount, duration,
             lessons, rating, rating_count, students, featured, popular, short) = row

            category = Category.objects.get(slug=cat_slug)
            instructor = instructor_map[inst_name]
            slug = unique_slug(Course, title)

            course, created = Course.objects.get_or_create(
                slug=slug,
                defaults={
                    "title": title,
                    "category": category,
                    "instructor": instructor,
                    "short_description": short,
                    "description": f"دوره‌ی «{title}» بخشی از مسیر آموزشی {category.name} در TechnoLearn است. "
                                    f"{CATEGORY_CONTENT[cat_slug]['desc']}",
                    "price": price,
                    "discount_percent": discount,
                    "level": level,
                    "duration_minutes": duration,
                    "lessons_count": lessons,
                    "rating": rating,
                    "rating_count": rating_count,
                    "students_count": students,
                    "is_featured": featured,
                    "is_popular": popular,
                    "what_you_learn": CATEGORY_CONTENT[cat_slug]["wyl"],
                    "requirements": CATEGORY_CONTENT[cat_slug]["req"],
                },
            )
            if created:
                palette = CATEGORY_PALETTES[cat_slug]
                course.cover_image.save(
                    f"cover-{course.id}.png",
                    ContentFile(make_cover(title, palette)),
                    save=True,
                )
                created_courses += 1

        total_courses = Course.objects.count()
        total_published = Course.objects.filter(is_published=True).count()
        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete. Categories created: {created_categories}, "
                f"Instructors created: {created_instructors}, "
                f"Courses created: {created_courses} "
                f"(total {total_courses}, published {total_published})."
            )
        )
