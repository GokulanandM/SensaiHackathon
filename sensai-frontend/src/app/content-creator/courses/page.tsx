"use client";

import { useCourseStore } from "@/context/CourseContext";
import { BookOpen, Plus, TrendingUp } from "lucide-react";
import Link from "next/link";

export default function ContentCreatorCoursesPage() {
  const { courses, lessons, feedback, enrollments } = useCourseStore();
  const activeCourses = courses.filter(c => c.status === "active");

  return (
    <div className="m-animate-fade-in">
      <div className="m-page-header">
        <div>
          <h1>All Courses</h1>
          <p>Add lessons to active courses created by the Operator</p>
        </div>
      </div>

      {activeCourses.length === 0 && (
        <div className="m-empty">
          <div className="m-empty-icon"><BookOpen size={24} /></div>
          <div className="m-empty-title">No active courses</div>
          <div className="m-empty-desc">Ask the Operator to publish a course, then come back here to add lessons.</div>
        </div>
      )}

      <div className="m-room-grid">
        {activeCourses.map(course => {
          const courseLessons  = lessons.filter(l => l.courseId === course.id).length;
          const enrolled       = enrollments.filter(e => e.courseId === course.id).length;
          const courseFb       = feedback.filter(f => f.courseId === course.id);
          const avgRating      = courseFb.length
            ? (courseFb.reduce((s, f) => s + f.rating, 0) / courseFb.length).toFixed(1)
            : null;

          return (
            <div key={course.id} className="m-room-card replay">
              <div className="m-room-chapter">{course.tags.join(" · ")}</div>
              <div className="m-room-title">{course.title}</div>
              <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", margin: 0, lineHeight: 1.5 }}>
                {course.description}
              </p>
              <div className="m-room-footer">
                <div className="m-room-meta">
                  {courseLessons} lesson{courseLessons !== 1 ? "s" : ""} · {enrolled} enrolled
                  {avgRating && <> · ★ {avgRating}</>}
                </div>
                <Link
                  href={`/content-creator/courses/${course.id}`}
                  className="m-btn primary sm"
                  style={{ background: "var(--violet-400)", borderColor: "var(--violet-400)", textDecoration: "none" }}
                >
                  {courseLessons === 0 ? <><Plus size={11} /> Add Lessons</> : <><TrendingUp size={11} /> Manage</>}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
