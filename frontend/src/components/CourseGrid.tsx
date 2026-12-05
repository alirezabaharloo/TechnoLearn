import { motion, useReducedMotion } from "motion/react";
import type { CourseCard as CourseCardType } from "../types";
import { CourseCard } from "./CourseCard";
import { fadeUp, staggerContainer } from "./motion";

export function CourseGrid({ courses }: { courses: CourseCardType[] }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : "hidden"}
      animate="visible"
      variants={staggerContainer}
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {courses.map((c) => (
        <motion.div key={c.id} variants={fadeUp}>
          <CourseCard course={c} />
        </motion.div>
      ))}
    </motion.div>
  );
}
